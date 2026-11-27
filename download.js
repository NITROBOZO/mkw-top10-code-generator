const https = require('https');

const MAX_BYTES = 5_000_000;
const MAX_REDIRECTS = 5;
const REQUEST_TIMEOUT_MS = 25_000;
const PAGE_HOSTS = new Set([
  'mkwleaderboards.com',
  'chadsoft.co.uk',
  'www.chadsoft.co.uk'
]);

function checkedUrl(rawUrl, ghost) {
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    throw Error('Invalid download URL');
  }
  if (url.protocol !== 'https:' || url.username || url.password ||
      (!ghost && !PAGE_HOSTS.has(url.hostname.toLowerCase()))) {
    throw Error('Unsupported download URL');
  }
  return url;
}

function request(url, ghost, redirectsLeft) {
  return new Promise((resolve, reject) => {
    const headers = {
      'Accept': ghost ? 'application/octet-stream,*/*;q=0.8' : 'text/html,*/*;q=0.8',
      'User-Agent': 'MKW-Top-10-Studio/1.0'
    };
    if (!ghost) headers['X-Partial'] = 'true';

    const req = https.get(url, {headers}, response => {
      const status = response.statusCode || 0;
      const location = response.headers.location;
      if (status >= 300 && status < 400 && location) {
        response.resume();
        if (redirectsLeft === 0) return reject(Error('Too many download redirects'));
        let next;
        try {
          next = new URL(location, url);
        } catch {
          return reject(Error('Invalid download redirect'));
        }
        if (next.protocol !== 'https:' || next.username || next.password) {
          return reject(Error('Download redirected to an unsupported URL'));
        }
        request(next, ghost, redirectsLeft - 1).then(resolve, reject);
        return;
      }
      if (status < 200 || status >= 300) {
        response.resume();
        reject(Error(`Download failed with HTTP ${status}`));
        return;
      }

      const declaredLength = Number(response.headers['content-length']);
      if (Number.isFinite(declaredLength) && declaredLength > MAX_BYTES) {
        response.destroy();
        reject(Error('Download is larger than 5 MB'));
        return;
      }

      const chunks = [];
      let length = 0;
      response.on('data', chunk => {
        length += chunk.length;
        if (length > MAX_BYTES) {
          response.destroy(Error('Download is larger than 5 MB'));
          return;
        }
        chunks.push(chunk);
      });
      response.on('end', () => resolve(Buffer.concat(chunks, length)));
      response.on('error', reject);
    });
    req.setTimeout(REQUEST_TIMEOUT_MS, () => req.destroy(Error('Download timed out')));
    req.on('error', reject);
  });
}

async function download(rawUrl, {ghost = false} = {}) {
  const url = checkedUrl(rawUrl, ghost);
  const data = await request(url, ghost, MAX_REDIRECTS);
  if (ghost && (data.length < 136 || data.subarray(0, 4).toString('ascii') !== 'RKGD')) {
    throw Error('Download is not a valid RKG file');
  }
  return data;
}

module.exports = {download};
