// Adds the security headers to every answer.
function handler(event) {
  var headers = event.response.headers;
  headers['strict-transport-security'] = { value: 'max-age=31536000' };
  headers['x-content-type-options'] = { value: 'nosniff' };
  headers['permissions-policy'] = { value: 'camera=(), geolocation=(), microphone=()' };
  headers['cross-origin-opener-policy'] = { value: 'same-origin' };
  headers['referrer-policy'] = { value: 'strict-origin-when-cross-origin' };
  headers['content-security-policy'] = {
    value: "default-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  };
  if (TEST_SITE) headers['x-robots-tag'] = { value: 'noindex' };
  return event.response;
}
