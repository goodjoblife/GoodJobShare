/* eslint-disable no-console, @typescript-eslint/no-var-requires */
// 檢查每個掛 fetchData 的頁面：import tree 裡 useSelector 讀到的 store key，
// fetchData 有沒有 dispatch 會寫入它的 action。漏了的話 SSR 的 HTML 會少那塊。
//
// 串法：
//   useSelector(selector) → selector 讀 state.<slice>.<key>
//   fetchData → (thunk/helper…) → { type: SET_X } → reducer 的 [SET_X] 寫 <key>
//
// 豁免標記（都要寫原因）：
//   useSelector 上一行 `// ssr-client-only: 原因`：這筆資料到哪頁都不該 SSR
//   fetchData 上一行 `// ssr-skip: <slice>.<key> 原因`：只有這頁不需要（不會 render 或刻意不要）
//
// 限制：import tree 比實際 render 多（例如職稱頁也 import 公司評分卡），會有誤報。

const path = require('path');

const ts = require('typescript');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const SLICES = ['companyIndex'];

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

const position = node => {
  const sourceFile = node.getSourceFile();
  const { line } = sourceFile.getLineAndCharacterOfPosition(node.getStart());
  return `${path.relative(ROOT, sourceFile.fileName)}:${line + 1}`;
};

const resolveDeclaration = identifier => {
  let symbol = checker.getSymbolAtLocation(identifier);
  if (!symbol) return undefined;
  if (symbol.flags & ts.SymbolFlags.Alias) {
    symbol = checker.getAliasedSymbol(symbol);
  }
  const declaration = symbol.declarations && symbol.declarations[0];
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

// state.<slice>.<key>
const collectStoreReads = createReachableCollector(node => {
  if (
    ts.isPropertyAccessExpression(node) &&
    ts.isPropertyAccessExpression(node.expression) &&
    SLICES.includes(node.expression.name.text)
  ) {
    return [`${node.expression.name.text}.${node.name.text}`];
  }
  return [];
});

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

// action type → 寫入的 <slice>.<key>
const buildReducerWrites = () => {
  const writes = new Map();
  const unknownHandlers = [];

  SLICES.forEach(slice => {
    const fileName = path.join(SRC, 'reducers', `${slice}.ts`);
    const sourceFile = program.getSourceFile(fileName);

    const visit = node => {
      if (
        ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        node.expression.text === 'createReducer' &&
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
    visit(sourceFile);
  });

  return { writes, unknownHandlers };
};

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

const importTree = rootFileName => {
  const files = new Set();
  const queue = [rootFileName];
  while (queue.length > 0) {
    const fileName = queue.shift();
    if (files.has(fileName)) continue;
    files.add(fileName);
    const sourceFile = program.getSourceFile(fileName);
    sourceFile.statements.forEach(statement => {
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

const markerErrors = new Set();

const leadingComments = statement => {
  const text = statement.getSourceFile().getFullText();
  const ranges = ts.getLeadingCommentRanges(text, statement.getFullStart());
  return (ranges || []).map(range => text.slice(range.pos, range.end));
};

const CLIENT_ONLY_MARKER = /ssr-client-only:?(.*)/;

// useSelector 所在敘述的上一行註解 `// ssr-client-only: 原因`：刻意只在客戶端抓
const isMarkedClientOnly = node => {
  let statement = node;
  while (statement && !ts.isStatement(statement)) {
    statement = statement.parent;
  }
  if (!statement) return false;
  return leadingComments(statement).some(comment => {
    const match = comment.match(CLIENT_ONLY_MARKER);
    if (!match) return false;
    if (!match[1].trim()) {
      markerErrors.add(`ssr-client-only 要寫原因：${position(statement)}`);
    }
    return true;
  });
};

// <slice>.<key> → 讀取位置
const collectSelectorReads = fileNames => {
  const reads = new Map();
  fileNames.forEach(fileName => {
    const visit = node => {
      if (
        ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        node.expression.text === 'useSelector' &&
        node.arguments[0] &&
        !isMarkedClientOnly(node)
      ) {
        collectStoreReads(node.arguments[0]).forEach(key => {
          reads.set(key, [...(reads.get(key) || []), position(node)]);
        });
      }
      ts.forEachChild(node, visit);
    };
    visit(program.getSourceFile(fileName));
  });
  return reads;
};

const SKIP_MARKER = /ssr-skip:?\s*(\S*)\s*(.*)/;

// fetchData 上方的 `// ssr-skip: <slice>.<key> 原因`：這頁不需要這筆資料的 SSR
const collectSkippedKeys = statement => {
  const keys = new Set();
  leadingComments(statement).forEach(comment => {
    const match = comment.match(SKIP_MARKER);
    if (!match) return;
    const [, key, reason] = match;
    if (!key || !reason.trim()) {
      markerErrors.add(
        `ssr-skip 要寫 <slice>.<key> 和原因：${position(statement)}`,
      );
      return;
    }
    keys.add(key);
  });
  return keys;
};

// Component.fetchData = <expr>
const findFetchDataRoots = () => {
  const roots = [];
  program.getSourceFiles().forEach(sourceFile => {
    if (!isProjectFile(sourceFile.fileName)) return;
    sourceFile.statements.forEach(statement => {
      if (
        ts.isExpressionStatement(statement) &&
        ts.isBinaryExpression(statement.expression) &&
        statement.expression.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
        ts.isPropertyAccessExpression(statement.expression.left) &&
        statement.expression.left.name.text === 'fetchData'
      ) {
        roots.push({
          fileName: sourceFile.fileName,
          statement,
          fetchData: statement.expression.right,
        });
      }
    });
  });
  return roots;
};

const main = () => {
  const { writes, unknownHandlers } = buildReducerWrites();
  unknownHandlers.forEach(where =>
    console.warn(`看不懂這個 reducer handler，略過：${where}`),
  );

  let missingCount = 0;
  findFetchDataRoots().forEach(({ fileName, statement, fetchData }) => {
    const provided = new Set();
    collectActionTypes(fetchData).forEach(type =>
      (writes.get(type) || []).forEach(key => provided.add(key)),
    );

    const reads = collectSelectorReads(importTree(fileName));
    const unprovided = [...reads].filter(([key]) => !provided.has(key));
    const skipped = collectSkippedKeys(statement);
    skipped.forEach(key => {
      if (!unprovided.some(([missingKey]) => missingKey === key)) {
        markerErrors.add(
          `多餘的 ssr-skip ${key}（沒讀到或 fetchData 已經抓了）：${position(
            statement,
          )}`,
        );
      }
    });
    const missing = unprovided.filter(([key]) => !skipped.has(key));
    if (missing.length === 0) return;

    console.log(`\n${path.relative(ROOT, fileName)}`);
    missing.forEach(([key, wheres]) => {
      missingCount += 1;
      console.log(`  fetchData 沒抓 ${key}`);
      wheres.forEach(where => console.log(`    讀取：${where}`));
    });
  });

  if (missingCount > 0) {
    console.log(`\n共 ${missingCount} 筆`);
    process.exitCode = 1;
  }

  markerErrors.forEach(error => console.log(error));
  if (markerErrors.size > 0) process.exitCode = 1;
};

main();
