import Express from 'express';
import { createMemoryHistory as createHistory } from 'history';
import promClient from 'prom-client';
import React from 'react';
import ReactDOMServer from 'react-dom/server';
import { Provider } from 'react-redux';
import { StaticRouter } from 'react-router';
import { matchPath } from 'react-router-dom';

import Root from './components/Root';
import Html from './helpers/Html';
import rootRoutes from './routes';
import configureStore from './store/configureStore';
import getServerApiHost from './utils/serverApiHost';

// 瀏覽器的 /graphql 在部署環境由 cloudflared 直接轉到 API，不經過這裡。
// dev server 一律開啟；本機跑 production build 時以 ENABLE_API_PROXY=true 開啟。
const API_PROXY_ENABLED =
  process.env.NODE_ENV !== 'production' ||
  process.env.ENABLE_API_PROXY === 'true';

// 啟動時就檢查，沒設定 INTERNAL_API_HOST 直接失敗
getServerApiHost();

const register = new promClient.Registry();

register.setDefaultLabels({
  app: 'www',
  environment: process.env.RAZZLE_ENVIRONMENT,
});

const httpRequestCounter = new promClient.Counter({
  name: 'http_request_status',
  help: 'HTTP request and response code',
  labelNames: ['path', 'statusCode'],
});

register.registerMetric(httpRequestCounter);

const assets = require(process.env.RAZZLE_ASSETS_MANIFEST); // eslint-disable-line @typescript-eslint/no-var-requires

const matchRoutes = (pathname, routes) => {
  // eslint-disable-next-line no-restricted-syntax
  for (const route of routes) {
    const match = matchPath(pathname, route);
    if (match) {
      if (route.routes) {
        return matchRoutes(pathname, route.routes);
      }
      return { route, match };
    }
  }
  return null;
};

const wrap = fn => (req, res, next) => fn(req, res).catch(err => next(err));

const server = Express();
server
  .disable('x-powered-by')
  .use(Express.static(process.env.RAZZLE_PUBLIC_DIR, { maxAge: '14d' }));

// 本機用的 /graphql 轉發。body 上限沿用後端 express.json() 的預設 100kb。
const PROXY_REQUEST_HEADERS = [
  'content-type',
  'authorization',
  'x-forwarded-for',
];

if (API_PROXY_ENABLED) {
  server.post(
    '/graphql',
    Express.raw({ type: () => true }),
    wrap(async (req, res) => {
      const headers = {};
      PROXY_REQUEST_HEADERS.forEach(name => {
        const value = req.get(name);
        if (value) headers[name] = value;
      });
      const response = await fetch(`${getServerApiHost()}/graphql`, {
        method: 'POST',
        headers,
        body: Buffer.isBuffer(req.body) ? req.body : undefined,
      });
      res.status(response.status);
      const contentType = response.headers.get('content-type');
      if (contentType) res.set('Content-Type', contentType);
      res.send(Buffer.from(await response.arrayBuffer()));
    }),
  );
}

server.get(
  '/metrics',
  wrap(async (req, res) => {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  }),
);

server.use((req, res, next) => {
  res.on('finish', () => {
    // label 用路由樣式而不是實際網址：每個不同的 label 值都會在記憶體留下
    // 一組時間序列，用網址會一直長到 OOM，query string 也會被存進 Prometheus
    httpRequestCounter
      .labels(res.locals.routePath || 'other', res.statusCode)
      .inc();
  });
  next();
});

server.get(
  '/*',
  wrap(async (req, res) => {
    const history = createHistory({ initialEntries: [req.originalUrl] });
    const location = history.location;
    const store = configureStore({}, history);

    const context = {};

    const matchedRoutes = matchRoutes(location.pathname, rootRoutes);
    // don't do anything when there is no matched routes
    if (matchedRoutes) {
      const { match, route: matchRoute } = matchedRoutes;
      // 在 fetchData 之前記下，抓資料失敗時的 500 才會算在這個路由上
      res.locals.routePath = match.path;

      function resolveComponent() {
        const component = matchRoute.component;
        return component;
      }

      const component = resolveComponent();
      if (component && component.fetchData) {
        // match: 來自 withRouter 或 Route
        // location: 來自 withRouter 或 Route
        // history: 來自 withRouter 或 Route
        // see https://github.com/ReactTraining/react-router/blob/master/packages/react-router/docs/api/withRouter.md
        // store: 提供 fetchData 可以 dispatch action
        await component.fetchData({ match, location, history, store });
      }
    }

    /*
    做兩件事：
    1. 準備 Component (很像 Root.js 做的事)
    2. 準備 Template (Html Component)
    */
    const finalComponent = (
      <Provider store={store}>
        <StaticRouter location={location} context={context}>
          <Root />
        </StaticRouter>
      </Provider>
    );

    const html = ReactDOMServer.renderToString(
      <Html assets={assets} component={finalComponent} store={store} />,
    );

    if (context.url) {
      if (context.status === 301) {
        res.redirect(301, context.url);
        return;
      }
      res.redirect(context.url);
      return;
    }

    if (context.status) {
      res.status(context.status);
    }

    /**
     * https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid
     * > The Referrer-Policy header must also be set to no-referrer-when-downgrade when using http and localhost.
     *
     * When we develop in localhost
     * npm run start run in `development` environment
     */
    if (process.env.NODE_ENV === 'development') {
      res.set('Referrer-Policy', 'no-referrer-when-downgrade');
    }

    // TODO handle 301/302

    res.send(`<!doctype html>\n${html}`);
  }),
);

export default server;
