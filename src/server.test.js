/**
 * @jest-environment node
 */
import fs from 'fs';
import http from 'http';
import os from 'os';
import path from 'path';

jest.mock('./components/Root', () => () => null);
jest.mock('./helpers/Html', () => () => null);
jest.mock('./store/configureStore', () => () => ({
  getState: () => ({}),
  subscribe: () => undefined,
  dispatch: () => undefined,
}));
jest.mock('./routes', () => {
  const Page = () => null;
  const Broken = () => null;
  Broken.fetchData = () => Promise.reject(new Error('API down'));
  return [
    { path: '/experiences/:id', component: Page },
    { path: '/broken/:id', component: Broken },
    {
      path: '/companies',
      component: Page,
      routes: [
        { path: '/companies/:companyName', exact: true, component: Page },
        { component: Page },
      ],
    },
    { component: Page },
  ];
});

let listener;
let origin;

const get = url =>
  new Promise((resolve, reject) => {
    http
      .get(`${origin}${url}`, res => {
        let body = '';
        res.on('data', chunk => {
          body += chunk;
        });
        res.on('end', () => resolve(body));
      })
      .on('error', reject);
  });

beforeAll(done => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'server-test-'));
  const manifest = path.join(dir, 'assets.json');
  fs.writeFileSync(manifest, '{}');
  process.env.RAZZLE_ASSETS_MANIFEST = manifest;
  process.env.RAZZLE_PUBLIC_DIR = dir;
  process.env.INTERNAL_API_HOST = 'http://127.0.0.1:1';

  // eslint-disable-next-line global-require, @typescript-eslint/no-var-requires
  const server = require('./server').default;
  listener = server.listen(0, () => {
    origin = `http://127.0.0.1:${listener.address().port}`;
    done();
  });
});

afterAll(done => {
  listener.close(done);
});

test('http_request_status 的 path label 是路由樣式，不是實際網址', async () => {
  await get('/experiences/abc');
  await get('/experiences/def?token=secret');
  await get('/companies/foo?p=2');
  await get('/broken/1');
  await get('/wp-admin.php');
  await get('/companies/foo/no-such-page');

  const lines = (await get('/metrics'))
    .split('\n')
    .filter(line => line.startsWith('http_request_status{'));
  const counts = {};
  lines.forEach(line => {
    const [, routePath] = line.match(/[{,]path="([^"]*)"/);
    const [, statusCode] = line.match(/statusCode="([^"]*)"/);
    counts[`${routePath} ${statusCode}`] = Number(line.split(' ').pop());
  });

  expect(counts).toEqual({
    '/experiences/:id 200': 2,
    '/companies/:companyName 200': 1,
    '/broken/:id 500': 1,
    // /wp-admin.php 與 /companies/foo/no-such-page
    'other 200': 2,
  });
});
