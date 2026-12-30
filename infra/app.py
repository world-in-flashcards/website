"""The website's AWS resources, written out as two CloudFormation templates.

    uv run app.py              # the test site
    uv run app.py --live       # the test site and the live one

It writes ``templates/`` and contacts nothing: the templates are uploaded in the CloudFormation console, or deployed with
``aws cloudformation deploy``. They carry no files, so the account needs no CDK bootstrap.

``world-in-flashcards-website`` goes to us-east-1, where CloudFront takes its certificates from, and
``world-in-flashcards-website-bucket`` to the bucket's region.
"""

import argparse
import json
from pathlib import Path

import aws_cdk as cdk
from aws_cdk import aws_certificatemanager as acm
from aws_cdk import aws_cloudfront as cloudfront
from aws_cdk import aws_cloudfront_origins as origins
from aws_cdk import aws_iam as iam
from aws_cdk import aws_route53 as route53
from aws_cdk import aws_route53_targets as targets
from aws_cdk import aws_s3 as s3

HERE = Path(__file__).parent
DOMAIN = "worldinflashcards.com"
BUCKET, BUCKET_REGION = "world-in-flashcards", "eu-north-1"
#: What CloudFront may read. The bucket holds more, and none of it is served.
SERVED = ["site/*", "media/*", "releases/*", "current.json", "current-test.json"]
#: Site -> its addresses, the file that names its release, and the GitHub job that may write it.
SITES = {
    "test": {"names": [f"test.{DOMAIN}"], "pointer": "current-test.json", "job": "ref:refs/heads/main"},
    "live": {"names": [DOMAIN, f"www.{DOMAIN}"], "pointer": "current.json", "job": "environment:live"},
}
#: GitHub's name for this repository in its sign-in tokens, its ids included.
REPOSITORY = "repo:world-in-flashcards@356420835/website@1457157459"
GITHUB = "token.actions.githubusercontent.com"


def edge(name: str, **values: str) -> cloudfront.FunctionCode:
    """A function's code, with this site's own values in place of the capitals."""
    code = (HERE / "edge" / f"{name}.js").read_text(encoding="utf-8")
    for word, value in values.items():
        code = code.replace(word, value)
    return cloudfront.FunctionCode.from_inline(code)


class Website(cdk.Stack):
    def __init__(self, scope: cdk.App, sites: list[str], **kwargs):
        super().__init__(scope, "world-in-flashcards-website", **kwargs)
        zone_id = cdk.CfnParameter(self, "HostedZoneId", type="AWS::Route53::HostedZone::Id",
                                   description=f"The Route 53 hosted zone of {DOMAIN}")
        zone = route53.HostedZone.from_hosted_zone_attributes(self, "Zone", hosted_zone_id=zone_id.value_as_string,
                                                              zone_name=DOMAIN)
        bucket = s3.Bucket.from_bucket_attributes(self, "Bucket", bucket_name=BUCKET, region=BUCKET_REGION)
        # The account's own identity provider for GitHub, not one of this stack's: an account can hold only one for an address.
        provider = f"arn:{self.partition}:iam::{self.account}:oidc-provider/{GITHUB}"
        access = cloudfront.S3OriginAccessControl(self, "Access", origin_access_control_name=f"{BUCKET}-website")
        for name in sites:
            self.site(name, zone, bucket, access)
            self.deployer(name, bucket, provider)

    def site(self, name: str, zone: route53.IHostedZone, bucket: s3.IBucket, access: cloudfront.S3OriginAccessControl):
        site, names = name.title(), SITES[name]["names"]
        certificate = acm.Certificate(self, f"{site}Certificate", domain_name=names[0], subject_alternative_names=names[1:],
                                      validation=acm.CertificateValidation.from_dns(zone))
        associations = [
            cloudfront.FunctionAssociation(
                event_type=getattr(cloudfront.FunctionEventType, f"VIEWER_{kind.upper()}"),
                function=cloudfront.Function(self, f"{site}{kind.title()}", function_name=f"{BUCKET}-{name}-{kind}",
                                             runtime=cloudfront.FunctionRuntime.JS_2_0, code=code))
            for kind, code in (("request", edge("request", POINTER=SITES[name]["pointer"])),
                               ("response", edge("response", TEST_SITE=str(name == "test").lower())))]

        def behaviour(folder: str | None) -> dict:
            return dict(
                origin=origins.S3BucketOrigin.with_origin_access_control(bucket, origin_access_control=access, origin_path=folder),
                viewer_protocol_policy=cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
                cache_policy=cloudfront.CachePolicy.CACHING_OPTIMIZED, compress=True, function_associations=associations)

        distribution = cloudfront.Distribution(
            self, f"{site}Distribution", comment=f"World in Flashcards, {name}", domain_names=names, certificate=certificate,
            http_version=cloudfront.HttpVersion.HTTP2_AND_3,
            minimum_protocol_version=cloudfront.SecurityPolicyProtocol.TLS_V1_2_2021,
            default_behavior=cloudfront.BehaviorOptions(**behaviour(f"/site/{name}")),
            additional_behaviors={"/data/*": cloudfront.BehaviorOptions(**behaviour(None))})
        # A distribution on a pricing plan carries a web ACL that the plan made, and CloudFront refuses every update that does not
        # name it: a change to a distribution needs its web ACL here first. The test site's has no name tag for that reason.
        if name != "test":
            cdk.Tags.of(distribution).add("Name", f"{BUCKET}-{name}")      # what the console lists it as
        target = route53.RecordTarget.from_alias(targets.CloudFrontTarget(distribution))
        for address in names:
            label = site + ("Www" if address.startswith("www.") else "")
            route53.ARecord(self, f"{label}A", zone=zone, record_name=f"{address}.", target=target)
            route53.AaaaRecord(self, f"{label}Aaaa", zone=zone, record_name=f"{address}.", target=target)
        cdk.CfnOutput(self, f"{site}Address", value=f"https://{names[0]}")
        cdk.CfnOutput(self, f"{site}DistributionId", value=distribution.distribution_id)

    def deployer(self, name: str, bucket: s3.IBucket, provider: str):
        """The role a GitHub job takes on to write one site's files, and nothing else. It can delete nothing."""
        role = iam.Role(self, f"{name.title()}Deployer", max_session_duration=cdk.Duration.hours(1),
                        assumed_by=iam.WebIdentityPrincipal(provider, {"StringEquals": {
                            f"{GITHUB}:aud": "sts.amazonaws.com", f"{GITHUB}:sub": f"{REPOSITORY}:{SITES[name]['job']}"}}))
        role.add_to_principal_policy(iam.PolicyStatement(actions=["s3:ListBucket"], resources=[bucket.bucket_arn],
                                               conditions={"StringLike": {"s3:prefix": ["site/*"]}}))
        role.add_to_principal_policy(iam.PolicyStatement(actions=["s3:GetObject", "s3:PutObject"],
                                               resources=[bucket.arn_for_objects(f"site/{name}/*")]))
        if name == "live":
            role.add_to_principal_policy(iam.PolicyStatement(actions=["s3:GetObject"], resources=[bucket.arn_for_objects("site/test/*")]))
        cdk.CfnOutput(self, f"{name.title()}DeployerArn", value=role.role_arn)


class WebsiteBucket(cdk.Stack):
    """Lets this account's CloudFront distributions read what the sites serve, and nothing else in the bucket."""

    def __init__(self, scope: cdk.App, **kwargs):
        super().__init__(scope, "world-in-flashcards-website-bucket", **kwargs)
        s3.CfnBucketPolicy(self, "Policy", bucket=BUCKET, policy_document=iam.PolicyDocument(statements=[iam.PolicyStatement(
            sid="WebsiteReads", principals=[iam.ServicePrincipal("cloudfront.amazonaws.com")], actions=["s3:GetObject"],
            resources=[f"arn:aws:s3:::{BUCKET}/{path}" for path in SERVED],
            conditions={"StringEquals": {"AWS:SourceAccount": self.account},
                        "ArnLike": {"AWS:SourceArn": f"arn:aws:cloudfront::{self.account}:distribution/*"}})]))


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--live", action="store_true", help="the live site too")
    sites = ["test", "live"] if ap.parse_args().live else ["test"]
    app = cdk.App(analytics_reporting=False, default_stack_synthesizer=cdk.DefaultStackSynthesizer(generate_bootstrap_version_rule=False))
    Website(app, sites, env=cdk.Environment(region="us-east-1"), termination_protection=True)
    WebsiteBucket(app, env=cdk.Environment(region=BUCKET_REGION), termination_protection=True)
    out = HERE / "templates"
    out.mkdir(exist_ok=True)
    for stack in app.synth().stacks:
        (out / f"{stack.stack_name}.json").write_text(json.dumps(stack.template, indent=1) + "\n", encoding="utf-8", newline="\n")
        print(out / f"{stack.stack_name}.json")


if __name__ == "__main__":
    main()
