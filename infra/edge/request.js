// Runs before CloudFront looks for a file. The app's own files are under the site's folder of the bucket, the data at the
// bucket's root; any address that is neither is one of the app's pages, which index.html draws.
function handler(event) {
  var request = event.request;
  var uri = request.uri;
  var host = request.headers.host ? request.headers.host.value : '';
  if (host.indexOf('www.') === 0) {
    return { statusCode: 301, statusDescription: 'Moved Permanently', headers: { location: { value: 'https://' + host.slice(4) + uri } } };
  }
  if (uri === '/data/current.json') request.uri = '/POINTER';
  else if (uri.indexOf('..') < 0 && /^\/data\/(media|releases)\/[A-Za-z0-9._\/-]+$/.test(uri)) request.uri = uri.slice(5);
  else if (uri.indexOf('/data/') === 0) return { statusCode: 404, statusDescription: 'Not Found' };
  else if (uri.indexOf('/assets/') !== 0) request.uri = '/index.html';
  return request;
}
