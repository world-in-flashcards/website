// Runs before CloudFront looks for a file. The app's own files are under the site's folder of the bucket, the data at the
// bucket's root; any address that is neither is one of the app's pages, which index.html draws. An address of the data that no
// release can have is answered here, so it never reaches the bucket. What is answered here does not pass response.js.
var MEDIA = /^\/data\/media\/[0-9a-f]{64}\.(svg|png|webp|mp3)$/;
var PAGE = /^\/data\/releases\/[0-9a-f-]+\/((index|maps|media)\.json|entities\/[A-Za-z0-9_-]+\.json|thumbs\/[A-Za-z0-9_-]+\.webp)$/;

function handler(event) {
  var request = event.request;
  var uri = request.uri;
  var host = request.headers.host ? request.headers.host.value : '';
  var headers = {
    'strict-transport-security': { value: 'max-age=31536000' },
    'x-content-type-options': { value: 'nosniff' },
    'content-security-policy': { value: "default-src 'none'; frame-ancestors 'none'" },
  };
  if (host.indexOf('www.') === 0) {
    headers.location = { value: 'https://' + host.slice(4) + uri };
    return { statusCode: 301, statusDescription: 'Moved Permanently', headers: headers };
  }
  if (uri === '/data/current.json') request.uri = '/POINTER';
  else if (MEDIA.test(uri) || PAGE.test(uri)) request.uri = uri.slice(5);
  else if (uri.indexOf('/data/') === 0) return { statusCode: 404, statusDescription: 'Not Found', headers: headers };
  else if (uri.indexOf('/assets/') !== 0) request.uri = '/index.html';
  return request;
}
