/* eslint-disable no-console, @typescript-eslint/no-var-requires */
// 檢查 SSR 是否涵蓋頁面讀到的資料：頁面 render 時 useSelector 讀到的資料，fetchData 有沒有抓。
// 漏了不會報錯，只是 SSR 的 HTML 少那塊。
//
// 流程（比對單位都是 store 的 <slice>.<key>）：
//   1. slice 清單：reducers/index.ts 的 combineReducers
//   2. reducer 寫入表：每個 action type 會寫入哪些 key
//   3. 入口：跟 server 一樣以 routes.js 為準，每個最內層 route 是一頁；
//      SSR 會 render layout（Root 扣掉 routes.js）、外層 route 元件與這頁的元件
//   4. 讀取清單：這些元件的 import tree 裡，useSelector 經 selector 讀到的 key
//   5. 抓取清單：這頁的 fetchData 經 thunk／helper 送出的 action，用寫入表換成 key
//   6. 比對兩個方向：
//      讀取減去抓取，再扣掉 ssr-skip，剩下的就是「未涵蓋」（有讀，fetchData 沒抓）
//      抓取減去讀取，剩下的就是「沒用到」（fetchData 有抓，沒讀）
//   整個 slice 就是一筆資料時（reducer 直接回傳 payload），key 就是 <slice>
//   看不出讀哪個 key 的 useSelector 會報錯，不然會默默漏掉
//
// 豁免標記（都要寫原因）：
//   useSelector 上一行 `// ssr-client-only: 原因`：這筆資料到哪頁都不該 SSR
//   fetchData 上一行 `// ssr-skip: <slice>.<key> 原因`：只有這頁不需要（不會 render 或刻意不要）；
//   沒有 fetchData 的頁面要豁免，先補一個空的 fetchData
//
// 限制：import tree 比實際 render 多（例如職稱頁也 import 公司評分卡），「未涵蓋」會有誤報，
// 「沒用到」則會漏報。

const fs = require('fs');
const path = require('path');

const ts = require('typescript');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const ROOT_REDUCER_FILE = path.join(SRC, 'reducers', 'index.ts');
const ROUTES_FILE = path.join(SRC, 'routes.js');
const LAYOUT_ROOT = path.join(SRC, 'components', 'Root.js');

// ---------------------------------------------------------------------------
// 共用：TS program 與宣告追蹤
// ---------------------------------------------------------------------------

const loadProgram = () => {
  const configPath = path.join(ROOT, 'tsconfig.json');
  const { config } = ts.readConfigFile(configPath, ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(config, ts.sys, ROOT);
  const program = ts.createProgram(parsed.fileNames, parsed.options);
  return { program, options: parsed.options };
};

const { program, options } = loadProgram();
const checker = program.getTypeChecker();

const isProjectFile = fileName =>
  fileName.startsWith(SRC) &&
  !fileName.endsWith('.d.ts') &&
  !/\.test\.[jt]sx?$/.test(fileName);

const location = node => {
  const sourceFile = node.getSourceFile();
  const { line } = sourceFile.getLineAndCharacterOfPosition(node.getStart());
  return { file: path.relative(ROOT, sourceFile.fileName), line: line + 1 };
};

const position = node => {
  const { file, line } = location(node);
  return `${file}:${line}`;
};

const declarationOfSymbol = symbol => {
  if (symbol && symbol.flags & ts.SymbolFlags.Alias) {
    symbol = checker.getAliasedSymbol(symbol);
  }
  return symbol && symbol.declarations && symbol.declarations[0];
};

// identifier 在專案內的宣告；node_modules 裡的回傳 undefined
const resolveDeclaration = identifier => {
  const declaration = declarationOfSymbol(
    checker.getSymbolAtLocation(identifier),
  );
  if (!declaration || !isProjectFile(declaration.getSourceFile().fileName)) {
    return undefined;
  }
  return declaration;
};

// 宣告對應的程式本體：函式就是函式，變數就是它的初始值
const bodyOf = declaration => {
  if (ts.isFunctionDeclaration(declaration)) return declaration;
  if (ts.isVariableDeclaration(declaration) && declaration.initializer) {
    return declaration.initializer;
  }
  return undefined;
};

const stringConstant = identifier => {
  const declaration = resolveDeclaration(identifier);
  if (
    declaration &&
    ts.isVariableDeclaration(declaration) &&
    declaration.initializer &&
    ts.isStringLiteralLike(declaration.initializer)
  ) {
    return declaration.initializer.text;
  }
  return undefined;
};

// 走訪 node，遇到 identifier 就跳到它在專案內的宣告繼續走，visit 回傳收集到的值
const createReachableCollector = visit => {
  const memo = new Map();

  const collect = (node, result, seen) => {
    if (seen.has(node)) return;
    seen.add(node);

    const walk = child => {
      if (ts.isTypeNode(child)) return;
      visit(child).forEach(value => result.add(value));
      if (ts.isIdentifier(child)) {
        const declaration = resolveDeclaration(child);
        const body = declaration && bodyOf(declaration);
        if (body) collect(body, result, seen);
      }
      ts.forEachChild(child, walk);
    };
    walk(node);
  };

  return node => {
    if (!memo.has(node)) {
      const result = new Set();
      collect(node, result, new Set());
      memo.set(node, result);
    }
    return memo.get(node);
  };
};

const isCallTo = (node, name) =>
  ts.isCallExpression(node) &&
  ts.isIdentifier(node.expression) &&
  node.expression.text === name;

const propertyOf = (object, name) =>
  object.properties.find(
    p =>
      ts.isPropertyAssignment(p) &&
      ts.isIdentifier(p.name) &&
      p.name.text === name,
  );

const leadingComments = statement => {
  const text = statement.getSourceFile().getFullText();
  const ranges = ts.getLeadingCommentRanges(text, statement.getFullStart());
  return (ranges || []).map(range => text.slice(range.pos, range.end));
};

// 標記寫錯（沒寫原因、多餘的 ssr-skip）：位置 → 訊息
const markerErrors = new Map();
const addMarkerError = (message, node) =>
  markerErrors.set(position(node), { message, ...location(node) });

// ---------------------------------------------------------------------------
// 1. slice 清單：slice 名稱 → reducer 檔案
// ---------------------------------------------------------------------------

const findSlices = () => {
  const slices = new Map();
  const visit = node => {
    if (
      isCallTo(node, 'combineReducers') &&
      node.arguments[0] &&
      ts.isObjectLiteralExpression(node.arguments[0])
    ) {
      node.arguments[0].properties.forEach(property => {
        let symbol;
        if (ts.isShorthandPropertyAssignment(property)) {
          symbol = checker.getShorthandAssignmentValueSymbol(property);
        } else if (ts.isPropertyAssignment(property)) {
          symbol = checker.getSymbolAtLocation(property.initializer);
        }
        const declaration = declarationOfSymbol(symbol);
        if (declaration && ts.isIdentifier(property.name)) {
          slices.set(property.name.text, declaration.getSourceFile().fileName);
        }
      });
    }
    ts.forEachChild(node, visit);
  };
  visit(program.getSourceFile(ROOT_REDUCER_FILE));
  return slices;
};

// ---------------------------------------------------------------------------
// 2. reducer 寫入表：action type → 寫入的 <slice>.<key>
// ---------------------------------------------------------------------------

const returnedObjectLiterals = fn => {
  const results = [];
  const unwrap = expression => {
    while (ts.isParenthesizedExpression(expression)) {
      expression = expression.expression;
    }
    return expression;
  };
  if (!ts.isBlock(fn.body)) {
    results.push(unwrap(fn.body));
    return results;
  }
  const walk = node => {
    if (ts.isFunctionLike(node)) return;
    if (ts.isReturnStatement(node) && node.expression) {
      results.push(unwrap(node.expression));
    }
    ts.forEachChild(node, walk);
  };
  ts.forEachChild(fn.body, walk);
  return results;
};

// (state, { box }) => box：payload 直接取代整個 slice
const isPayloadIdentifier = (expression, handler) => {
  const payload = handler.parameters[1];
  return (
    ts.isIdentifier(expression) &&
    payload !== undefined &&
    ts.isObjectBindingPattern(payload.name) &&
    payload.name.elements.some(
      e => ts.isIdentifier(e.name) && e.name.text === expression.text,
    )
  );
};

// createReducer(initialState, { [SET_X]: (state, action) => ({ ...state, key }) })
const buildReducerWrites = slices => {
  const writes = new Map();
  const unknownHandlers = [];
  const wholeSlices = new Set();

  slices.forEach((fileName, slice) => {
    const visit = node => {
      if (
        isCallTo(node, 'createReducer') &&
        node.arguments[1] &&
        ts.isObjectLiteralExpression(node.arguments[1])
      ) {
        node.arguments[1].properties.forEach(property => {
          if (
            !ts.isPropertyAssignment(property) ||
            !ts.isComputedPropertyName(property.name) ||
            !ts.isIdentifier(property.name.expression)
          ) {
            return;
          }
          const type = stringConstant(property.name.expression);
          const handler = property.initializer;
          if (!type || !ts.isFunctionLike(handler)) {
            unknownHandlers.push(position(property));
            return;
          }
          const keys = new Set();
          returnedObjectLiterals(handler).forEach(literal => {
            if (isPayloadIdentifier(literal, handler)) {
              wholeSlices.add(slice);
              keys.add(slice);
              return;
            }
            if (!ts.isObjectLiteralExpression(literal)) {
              unknownHandlers.push(position(literal));
              return;
            }
            literal.properties.forEach(p => {
              if (
                (ts.isPropertyAssignment(p) ||
                  ts.isShorthandPropertyAssignment(p)) &&
                ts.isIdentifier(p.name)
              ) {
                keys.add(`${slice}.${p.name.text}`);
              }
            });
          });
          writes.set(type, new Set([...(writes.get(type) || []), ...keys]));
        });
      }
      ts.forEachChild(node, visit);
    };
    visit(program.getSourceFile(fileName));
  });

  return { writes, unknownHandlers, wholeSlices };
};

// ---------------------------------------------------------------------------
// 3. 入口：routes.js 的每個最內層 route 是一頁
// ---------------------------------------------------------------------------

// 只 import 型別的話，執行時不會載入那個檔案，也就不會 render 它
const isTypeOnlyImport = statement => {
  if (!ts.isImportDeclaration(statement)) return false;
  const clause = statement.importClause;
  if (!clause) return false;
  if (clause.isTypeOnly) return true;
  if (clause.name) return false;
  const bindings = clause.namedBindings;
  if (!bindings || !ts.isNamedImports(bindings)) return false;
  return bindings.elements.every(element => {
    if (element.isTypeOnly) return true;
    const symbol = checker.getSymbolAtLocation(element.name);
    const target = symbol && checker.getAliasedSymbol(symbol);
    return target && !(target.flags & ts.SymbolFlags.Value);
  });
};

// 不走進 routes.js：頁面由 routes.js 選出，各頁分開算
const importTree = rootFileName => {
  const files = new Set();
  const queue = [rootFileName];
  while (queue.length > 0) {
    const fileName = queue.shift();
    if (files.has(fileName) || fileName === ROUTES_FILE) continue;
    files.add(fileName);
    program.getSourceFile(fileName).statements.forEach(statement => {
      const specifier =
        (ts.isImportDeclaration(statement) ||
          ts.isExportDeclaration(statement)) &&
        statement.moduleSpecifier;
      if (!specifier || !ts.isStringLiteral(specifier)) return;
      if (isTypeOnlyImport(statement)) return;
      const { resolvedModule } = ts.resolveModuleName(
        specifier.text,
        fileName,
        options,
        ts.sys,
      );
      if (
        resolvedModule &&
        isProjectFile(resolvedModule.resolvedFileName) &&
        program.getSourceFile(resolvedModule.resolvedFileName)
      ) {
        queue.push(resolvedModule.resolvedFileName);
      }
    });
  }
  return files;
};

// 檔案裡的 Component.fetchData = <expr>
const findFetchData = fileName => {
  const statement = program
    .getSourceFile(fileName)
    .statements.find(
      s =>
        ts.isExpressionStatement(s) &&
        ts.isBinaryExpression(s.expression) &&
        s.expression.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
        ts.isPropertyAccessExpression(s.expression.left) &&
        s.expression.left.name.text === 'fetchData',
    );
  return statement && { statement, expression: statement.expression.right };
};

// route 的 component 宣告所在的檔案；寫在 routes.js 裡的匿名元件（轉址）回傳 undefined
const componentFile = route => {
  const component = propertyOf(route, 'component');
  if (!component || !ts.isIdentifier(component.initializer)) return undefined;
  const declaration = resolveDeclaration(component.initializer);
  return declaration && declaration.getSourceFile().fileName;
};

// 頁面顯示成網址，path 是常數時把常數名稱放在括號裡
const routeLabel = routePath => {
  if (!routePath) return '（沒有 path）';
  const expression = routePath.initializer;
  if (ts.isStringLiteralLike(expression)) return expression.text;
  const value = ts.isIdentifier(expression) && stringConstant(expression);
  return value ? `${value}（${expression.text}）` : expression.getText();
};

// 跟 server 的 matchRoutes 一樣：有 routes 就往下找，最內層的 route 才是頁面，
// 外層 route 的元件會一起 render
const collectPages = (routes, parentFiles = []) =>
  routes.elements.flatMap(route => {
    if (!ts.isObjectLiteralExpression(route)) return [];
    const fileName = componentFile(route);
    const children = propertyOf(route, 'routes');
    if (children && ts.isArrayLiteralExpression(children.initializer)) {
      return collectPages(
        children.initializer,
        fileName ? [...parentFiles, fileName] : parentFiles,
      );
    }
    if (!fileName) return [];
    return [
      {
        label: routeLabel(propertyOf(route, 'path')),
        fileName,
        renderedFiles: [...parentFiles, fileName],
        fetchData: findFetchData(fileName),
      },
    ];
  });

// 同一組元件（例如各處的 NotFound）只算一次
const findPages = () => {
  const declaration = program
    .getSourceFile(ROUTES_FILE)
    .statements.filter(ts.isVariableStatement)
    .flatMap(s => s.declarationList.declarations)
    .find(d => ts.isIdentifier(d.name) && d.name.text === 'routes');
  const seen = new Set();
  return collectPages(declaration.initializer).filter(page => {
    const key = page.renderedFiles.join('|');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

// server render 的是 <Root />：每頁都有的 layout
const findLayoutFiles = () => importTree(LAYOUT_ROOT);

// ---------------------------------------------------------------------------
// 4. 讀取清單：<slice>.<key> → 讀取位置
// ---------------------------------------------------------------------------

const CLIENT_ONLY_MARKER = /ssr-client-only:?(.*)/;

// 掃到的 ssr-client-only 標記：位置 → 原因
const clientOnlyMarkers = new Map();

// useSelector 所在敘述的上一行註解 `// ssr-client-only: 原因`；有標就回傳該敘述
const clientOnlyMarkerOf = node => {
  let statement = node;
  while (statement && !ts.isStatement(statement)) {
    statement = statement.parent;
  }
  if (!statement) return undefined;
  const marked = leadingComments(statement).some(comment => {
    const match = comment.match(CLIENT_ONLY_MARKER);
    if (!match) return false;
    const reason = match[1].trim();
    if (!reason) {
      addMarkerError('ssr-client-only 要寫原因', statement);
    }
    clientOnlyMarkers.set(position(statement), reason);
    return true;
  });
  return marked ? statement : undefined;
};

// selector 讀的 state.<slice>.<key>；整個 slice 是一筆資料的，讀 state.<slice>
const createStoreReadCollector = (slices, wholeSlices) =>
  createReachableCollector(node => {
    if (
      ts.isPropertyAccessExpression(node) &&
      wholeSlices.has(node.name.text)
    ) {
      return [node.name.text];
    }
    if (
      ts.isPropertyAccessExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      slices.has(node.expression.name.text) &&
      !wholeSlices.has(node.expression.name.text)
    ) {
      return [`${node.expression.name.text}.${node.name.text}`];
    }
    return [];
  });

// 看不出讀哪個 key 的 useSelector：位置 → 檔案與行號
const unreadableSelectors = new Map();

const collectPageReads = (page, layoutFiles, collectStoreReads) => {
  const files = new Set(layoutFiles);
  page.renderedFiles.forEach(rendered =>
    importTree(rendered).forEach(file => files.add(file)),
  );

  // <slice>.<key> → 讀取位置；標了 ssr-client-only 的另外放：<slice>.<key> → 標記所在敘述
  const reads = new Map();
  const clientOnlyReads = new Map();
  files.forEach(fileName => {
    const visit = node => {
      if (isCallTo(node, 'useSelector') && node.arguments[0]) {
        const marker = clientOnlyMarkerOf(node);
        const [target, value] = marker
          ? [clientOnlyReads, marker]
          : [reads, position(node)];
        const keys = collectStoreReads(node.arguments[0]);
        if (keys.size === 0) {
          unreadableSelectors.set(position(node), location(node));
        }
        keys.forEach(key => {
          target.set(key, [...(target.get(key) || []), value]);
        });
      }
      ts.forEachChild(node, visit);
    };
    visit(program.getSourceFile(fileName));
  });
  return { reads, clientOnlyReads };
};

// ---------------------------------------------------------------------------
// 5. 抓取清單：fetchData 送出的 action 會寫入的 <slice>.<key>
// ---------------------------------------------------------------------------

// { type: SET_X }
const collectActionTypes = createReachableCollector(node => {
  if (
    ts.isPropertyAssignment(node) &&
    ts.isIdentifier(node.name) &&
    node.name.text === 'type' &&
    ts.isIdentifier(node.initializer)
  ) {
    const value = stringConstant(node.initializer);
    return value ? [value] : [];
  }
  return [];
});

const collectPageProvided = (page, writes) => {
  const provided = new Set();
  if (page.fetchData) {
    collectActionTypes(page.fetchData.expression).forEach(type =>
      (writes.get(type) || []).forEach(key => provided.add(key)),
    );
  }
  return provided;
};

// ---------------------------------------------------------------------------
// 6. 比對：讀取 − 抓取 − ssr-skip，以及抓取 − 讀取
// ---------------------------------------------------------------------------

const SKIP_MARKER = /ssr-skip:?\s*(\S*)\s*(.*)/;

// fetchData 上一行的 `// ssr-skip: <slice>.<key> 原因`：key → 原因
const collectSkippedKeys = statement => {
  const keys = new Map();
  leadingComments(statement).forEach(comment => {
    const match = comment.match(SKIP_MARKER);
    if (!match) return;
    const [, key, reason] = match;
    if (!key || !reason.trim()) {
      addMarkerError('ssr-skip 要寫 <slice>.<key> 和原因', statement);
      return;
    }
    keys.set(key, reason.trim());
  });
  return keys;
};

// 這頁讀到的每個 key 歸到一類：有抓、ssr-client-only、ssr-skip、未涵蓋；
// 抓了但沒讀到的另外列為沒用到
const comparePage = (page, { reads, clientOnlyReads }, provided) => {
  const unprovided = [...reads].filter(([key]) => !provided.has(key));
  const { statement } = page.fetchData || {};
  const skipped = statement ? collectSkippedKeys(statement) : new Map();
  skipped.forEach((reason, key) => {
    if (!unprovided.some(([uncoveredKey]) => uncoveredKey === key)) {
      addMarkerError(
        `多餘的 ssr-skip ${key}（沒讀到或 fetchData 已經抓了）`,
        statement,
      );
    }
  });
  // ssr-client-only 表示到哪頁都不 SSR，有頁面的 fetchData 抓了就是標記過期
  clientOnlyReads.forEach((markers, key) => {
    if (!provided.has(key)) return;
    markers.forEach(marker =>
      addMarkerError(
        `多餘的 ssr-client-only：${page.label} 的 fetchData 已經抓了 ${key}`,
        marker,
      ),
    );
  });
  return {
    providedCount: reads.size - unprovided.length,
    clientOnlyCount: [...clientOnlyReads.keys()].filter(key => !reads.has(key))
      .length,
    skipped: [...skipped].filter(([key]) =>
      unprovided.some(([uncoveredKey]) => uncoveredKey === key),
    ),
    uncovered: unprovided.filter(([key]) => !skipped.has(key)),
    unused: [...provided].filter(
      key => !reads.has(key) && !clientOnlyReads.has(key),
    ),
  };
};

// ---------------------------------------------------------------------------
// 輸出
// ---------------------------------------------------------------------------

const RESOLUTION =
  '處理方式：補進 fetchData；到哪頁都不該 SSR 就在讀取處標 ssr-client-only；只有這頁不需要就在 fetchData 上標 ssr-skip';

const UNUSED_RESOLUTION =
  '處理方式：從 fetchData 拿掉；如果應該要顯示，檢查元件是不是漏了讀取';
const UNREADABLE_MESSAGE =
  '看不出這個 useSelector 讀哪個 store key，selector 請寫成 state => state.<slice>.<key>';

const sum = (results, pick) =>
  results.reduce((total, result) => total + pick(result), 0);

// 要補的地方：這頁的 fetchData；沒有 fetchData 就指向頁面元件
const READ_LABEL = '讀取 store key 的 selector';
const FIX_LABEL = '要補的 fetchData';

const uncoveredReason = page =>
  page.fetchData ? 'fetchData 沒抓' : '沒有 fetchData';

const fixLocation = page =>
  page.fetchData
    ? location(page.fetchData.statement)
    : { file: path.relative(ROOT, page.fileName), line: 1 };

const summarize = ({ results, slices, layoutFiles }) => {
  const providedCount = sum(results, r => r.providedCount);
  const clientOnlyCount = sum(results, r => r.clientOnlyCount);
  const skippedCount = sum(results, r => r.skipped.length);
  const uncoveredCount = sum(results, r => r.uncovered.length);
  const unusedCount = sum(results, r => r.unused.length);
  return [
    `掃描 ${results.length} 頁、${slices.size} 個 slice，layout ${layoutFiles.size} 個檔案`,
    `讀到 ${providedCount +
      clientOnlyCount +
      skippedCount +
      uncoveredCount} 筆（頁 × store key）`,
    `  fetchData 有抓  ${providedCount}`,
    `  例外  ${clientOnlyCount +
      skippedCount}（ssr-client-only ${clientOnlyCount}、ssr-skip ${skippedCount}）`,
    `  未涵蓋  ${uncoveredCount}`,
    `fetchData 有抓但沒用到  ${unusedCount} 筆`,
    `看不懂的 useSelector  ${unreadableSelectors.size} 處`,
    `標記錯誤  ${markerErrors.size}`,
  ];
};

const printConsole = ({ results, unknownHandlers }) => {
  unknownHandlers.forEach(where =>
    console.warn(`看不懂這個 reducer handler，略過：${where}`),
  );

  console.log(`例外：ssr-client-only（標記 ${clientOnlyMarkers.size} 處）`);
  clientOnlyMarkers.forEach((reason, where) =>
    console.log(`  ${where}  ${reason}`),
  );
  console.log(`例外：ssr-skip（${sum(results, r => r.skipped.length)} 筆）`);
  results.forEach(({ page, skipped }) =>
    skipped.forEach(([key, reason]) =>
      console.log(`  ${page.label}  ${key}  ${reason}`),
    ),
  );

  const failed = results.filter(r => r.uncovered.length > 0);
  if (failed.length > 0) {
    console.log(`\n錯誤：未涵蓋（有讀，fetchData 沒抓）\n  → ${RESOLUTION}`);
  }
  failed.forEach(({ page, uncovered }) => {
    const { file, line } = fixLocation(page);
    console.log(`\n頁面 ${page.label}`);
    uncovered.forEach(([key, wheres]) => {
      console.log(`  store key ${key}：有讀，${uncoveredReason(page)}`);
      wheres.forEach(where => console.log(`    ${READ_LABEL}：${where}`));
      console.log(`    ${FIX_LABEL}：${file}:${line}`);
    });
  });
  const withUnused = results.filter(r => r.unused.length > 0);
  if (withUnused.length > 0) {
    console.log(
      `\n錯誤：沒用到（fetchData 有抓，沒讀）\n  → ${UNUSED_RESOLUTION}`,
    );
  }
  withUnused.forEach(({ page, unused }) => {
    console.log(`\n頁面 ${page.label}`);
    unused.forEach(key => console.log(`  store key ${key}`));
    console.log(`    fetchData：${position(page.fetchData.statement)}`);
  });
  if (unreadableSelectors.size > 0) {
    console.log(`\n錯誤：${UNREADABLE_MESSAGE}`);
  }
  unreadableSelectors.forEach((_, where) => console.log(`  ${where}`));
  if (markerErrors.size > 0) console.log('\n錯誤：標記');
  markerErrors.forEach(({ message }, where) =>
    console.log(`  ${message}：${where}`),
  );
};

// GitHub Actions：每個未涵蓋的 key 一個 annotation，完整清單寫進 job summary
const escapeData = text =>
  text
    .replace(/%/g, '%25')
    .replace(/\r/g, '%0D')
    .replace(/\n/g, '%0A');
const escapeProperty = text =>
  escapeData(text)
    .replace(/:/g, '%3A')
    .replace(/,/g, '%2C');
const annotate = ({ file, line, title, message }) =>
  console.log(
    `::error file=${escapeProperty(file)},line=${line},title=${escapeProperty(
      title,
    )}::${escapeData(message)}`,
  );

const printGithub = ({ results, summary }) => {
  const failed = results.filter(r => r.uncovered.length > 0);

  // GitHub 每個 step 只顯示約 10 個 annotation，所以按 key 合併：
  // 只有一頁的標在那頁的 fetchData，多頁的標在讀取處（通常是 layout 或共用元件）
  const pagesByKey = new Map();
  failed.forEach(({ page, uncovered }) =>
    uncovered.forEach(([key, wheres]) => {
      const entry = pagesByKey.get(key) || { pages: [], wheres: new Set() };
      entry.pages.push(page);
      wheres.forEach(where => entry.wheres.add(where));
      pagesByKey.set(key, entry);
    }),
  );
  pagesByKey.forEach(({ pages, wheres }, key) => {
    const readLines = [...wheres].map(where => `${READ_LABEL}：${where}`);
    if (pages.length === 1) {
      const [page] = pages;
      annotate({
        ...fixLocation(page),
        title: `store key ${key}：有讀，${uncoveredReason(page)}`,
        message: [`頁面：${page.label}`, ...readLines, RESOLUTION].join('\n'),
      });
      return;
    }
    const [file, line] = [...wheres][0].split(':');
    annotate({
      file,
      line,
      title: `store key ${key}：${pages.length} 頁有讀，fetchData 都沒抓`,
      message: [
        ...readLines,
        `頁面：${pages
          .slice(0, 5)
          .map(page => page.label)
          .join('、')}${pages.length > 5 ? ` 等 ${pages.length} 頁` : ''}`,
        RESOLUTION,
      ].join('\n'),
    });
  });
  results.forEach(({ page, unused }) =>
    unused.forEach(key =>
      annotate({
        ...location(page.fetchData.statement),
        title: `store key ${key}：fetchData 有抓，沒讀`,
        message: [`頁面：${page.label}`, UNUSED_RESOLUTION].join('\n'),
      }),
    ),
  );
  unreadableSelectors.forEach(where =>
    annotate({
      ...where,
      title: '看不懂的 useSelector',
      message: UNREADABLE_MESSAGE,
    }),
  );
  markerErrors.forEach(({ message, file, line }) =>
    annotate({ file, line, title: 'SSR 豁免標記', message }),
  );

  if (!process.env.GITHUB_STEP_SUMMARY) return;
  const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_SHA } = process.env;
  const link = ({ file, line }) =>
    `[${file}:${line}](${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/blob/${GITHUB_SHA}/${file}#L${line})`;
  const linkPosition = where => {
    const [file, line] = where.split(':');
    return link({ file, line });
  };

  const lines = ['## SSR fetchData check', '', '```', ...summary, '```'];
  if (failed.length > 0) {
    lines.push(
      '',
      '### 未涵蓋（有讀，fetchData 沒抓）',
      '',
      RESOLUTION,
      '',
      `| 頁面 | ${FIX_LABEL} | 有讀的 store key | ${READ_LABEL} |`,
      '|---|---|---|---|',
    );
    failed.forEach(({ page, uncovered }) =>
      uncovered.forEach(([key, wheres]) =>
        lines.push(
          `| \`${page.label}\` | ${link(
            fixLocation(page),
          )} | \`${key}\` | ${wheres.map(linkPosition).join('<br>')} |`,
        ),
      ),
    );
  }
  const withUnused = results.filter(r => r.unused.length > 0);
  if (withUnused.length > 0) {
    lines.push(
      '',
      '### 沒用到（fetchData 有抓，沒讀）',
      '',
      UNUSED_RESOLUTION,
      '',
    );
    withUnused.forEach(({ page, unused }) =>
      unused.forEach(key =>
        lines.push(
          `- \`${page.label}\` \`${key}\` ${link(
            location(page.fetchData.statement),
          )}`,
        ),
      ),
    );
  }
  if (unreadableSelectors.size > 0) {
    lines.push('', '### 看不懂的 useSelector', '', UNREADABLE_MESSAGE, '');
    unreadableSelectors.forEach(where => lines.push(`- ${link(where)}`));
  }
  if (markerErrors.size > 0) {
    lines.push('', '### 標記錯誤', '');
    markerErrors.forEach(({ message, file, line }) =>
      lines.push(`- ${link({ file, line })} ${message}`),
    );
  }
  lines.push('', '<details><summary>例外</summary>', '');
  clientOnlyMarkers.forEach((reason, where) =>
    lines.push(`- ssr-client-only ${linkPosition(where)} ${reason}`),
  );
  results.forEach(({ page, skipped }) =>
    skipped.forEach(([key, reason]) =>
      lines.push(`- ssr-skip \`${page.label}\` \`${key}\` ${reason}`),
    ),
  );
  lines.push('', '</details>', '');
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n'));
};

const report = ({ results, slices, layoutFiles, unknownHandlers }) => {
  const summary = summarize({ results, slices, layoutFiles });
  printConsole({ results, unknownHandlers });
  if (process.env.GITHUB_ACTIONS) printGithub({ results, summary });
  console.log(['', ...summary].join('\n'));

  if (
    results.some(r => r.uncovered.length > 0 || r.unused.length > 0) ||
    unreadableSelectors.size > 0 ||
    markerErrors.size > 0
  ) {
    process.exitCode = 1;
  }
};

const main = () => {
  const slices = findSlices(); // 1
  const { writes, unknownHandlers, wholeSlices } = buildReducerWrites(slices); // 2
  const pages = findPages(); // 3
  const layoutFiles = findLayoutFiles(); // 3

  const collectStoreReads = createStoreReadCollector(slices, wholeSlices);
  const results = pages.map(page => {
    const reads = collectPageReads(page, layoutFiles, collectStoreReads); // 4
    const provided = collectPageProvided(page, writes); // 5
    return { page, ...comparePage(page, reads, provided) }; // 6
  });

  report({ results, slices, layoutFiles, unknownHandlers });
};

main();
