const KEYWORDS = new Set(['int', 'float', 'char', 'if', 'else', 'return', 'print', 'main']);
const TWO_CHAR_OPS = new Set(['==', '!=', '>=', '<=', '&&', '||']);
const ONE_CHAR_OPS = new Set(['+', '-', '*', '/', '%', '=', '<', '>', '!']);
const DELIMITERS = new Set(['(', ')', '{', '}', ';', ',', '"']);

function isAsciiSpace(c) {
  return c === ' ' || c === '\t' || c === '\n' || c === '\r' || c === '\v' || c === '\f';
}

function isAlpha(c) {
  return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z');
}

function isDigit(c) {
  return c >= '0' && c <= '9';
}

function isAlnum(c) {
  return isAlpha(c) || isDigit(c);
}

function createNode(val, ch = []) {
  return { val, ch };
}

function formatTree(node, depth = 0) {
  if (!node) return '';
  let out = '  '.repeat(depth) + node.val + '\n';
  for (const child of node.ch) {
    out += formatTree(child, depth + 1);
  }
  return out;
}

/**
 * Compiles C-Lite source code into tokens, AST, symbols, TAC,
 * constant-folded TAC, pseudo-assembly, output notes, and diagnostics.
 * Mirrors backend/src/compiler.cpp behavior for serverless execution.
 */
export function compileSmartC(source) {
  const src = String(source ?? '');
  const ts = [];
  const errors = [];
  const warnings = [];
  const tac = [];
  const optTac = [];
  const asmc = [];
  const output = [];
  const symbols = new Map();
  let p = 0;
  let tempNo = 0;

  // Lexical analysis
  let i = 0;
  let line = 1;
  let col = 1;
  while (i < src.length) {
    const c = src[i];
    if (isAsciiSpace(c)) {
      if (c === '\n') {
        line += 1;
        col = 1;
      } else {
        col += 1;
      }
      i += 1;
      continue;
    }

    if (c === '/' && i + 1 < src.length && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') {
        i += 1;
        col += 1;
      }
      continue;
    }

    const start = i;
    const startLine = line;
    const startCol = col;

    if (isAlpha(c) || c === '_') {
      while (i < src.length && (isAlnum(src[i]) || src[i] === '_')) {
        i += 1;
        col += 1;
      }
      const lexeme = src.slice(start, i);
      ts.push({
        type: KEYWORDS.has(lexeme) ? 'KEYWORD' : 'IDENTIFIER',
        lex: lexeme,
        line: startLine,
        col: startCol,
      });
      continue;
    }

    if (isDigit(c)) {
      while (i < src.length && (isDigit(src[i]) || src[i] === '.')) {
        i += 1;
        col += 1;
      }
      ts.push({
        type: 'NUMBER',
        lex: src.slice(start, i),
        line: startLine,
        col: startCol,
      });
      continue;
    }

    const two = i + 1 < src.length ? src.slice(i, i + 2) : '';
    if (TWO_CHAR_OPS.has(two)) {
      ts.push({ type: 'OPERATOR', lex: two, line: startLine, col: startCol });
      i += 2;
      col += 2;
      continue;
    }

    if (ONE_CHAR_OPS.has(c)) {
      ts.push({ type: 'OPERATOR', lex: c, line: startLine, col: startCol });
      i += 1;
      col += 1;
      continue;
    }

    if (DELIMITERS.has(c)) {
      ts.push({ type: 'DELIMITER', lex: c, line: startLine, col: startCol });
      i += 1;
      col += 1;
      continue;
    }

    errors.push(`Lexical error: unknown character '${c}' at line ${line}, column ${col}`);
    i += 1;
    col += 1;
  }
  ts.push({ type: 'EOF', lex: '$', line, col });

  // Parser helpers
  const cur = () => ts[Math.min(p, ts.length - 1)];
  const eat = (expected) => {
    if (cur().lex === expected) {
      p += 1;
      return true;
    }
    return false;
  };
  const expect = (expected) => {
    if (!eat(expected)) {
      errors.push(`Syntax error at line ${cur().line}: expected '${expected}', found '${cur().lex}'`);
    }
  };

  function factor() {
    const t = cur();
    if (eat('(')) {
      const inner = expr();
      expect(')');
      return inner;
    }
    if (t.type === 'IDENTIFIER') {
      p += 1;
      return { val: t.lex, node: createNode(`Identifier: ${t.lex}`) };
    }
    if (t.type === 'NUMBER') {
      p += 1;
      return { val: t.lex, node: createNode(`Number: ${t.lex}`) };
    }
    errors.push(`Syntax error at line ${t.line}: expected identifier, number or '('`);
    if (t.lex !== '$') p += 1;
    return { val: '0', node: createNode('Error') };
  }

  function term() {
    const first = factor();
    let left = first.val;
    const children = [first.node];

    while (cur().lex === '*' || cur().lex === '/') {
      const op = cur().lex;
      p += 1;
      const right = factor();
      const tmp = `t${++tempNo}`;
      tac.push(`${tmp} = ${left} ${op} ${right.val}`);
      children.push(createNode(op, [right.node]));
      left = tmp;
    }

    return { val: left, node: createNode('Term', children) };
  }

  function expr() {
    const first = term();
    let left = first.val;
    const children = [first.node];

    while (cur().lex === '+' || cur().lex === '-') {
      const op = cur().lex;
      p += 1;
      const right = term();
      const tmp = `t${++tempNo}`;
      tac.push(`${tmp} = ${left} ${op} ${right.val}`);
      children.push(createNode(op, [right.node]));
      left = tmp;
    }

    return { val: left, node: createNode('Expression', children) };
  }

  function statement() {
    const t = cur();
    if (t.lex === 'int' || t.lex === 'float' || t.lex === 'char') {
      const typ = t.lex;
      p += 1;
      const id = cur();
      if (id.type !== 'IDENTIFIER') {
        expect('identifier');
        return null;
      }
      p += 1;
      symbols.set(id.lex, typ);
      const children = [createNode(`Type: ${typ}`), createNode(`Identifier: ${id.lex}`)];
      if (eat('=')) {
        const rhs = expr();
        children.push(rhs.node);
        tac.push(`${id.lex} = ${rhs.val}`);
      }
      expect(';');
      return createNode('Declaration', children);
    }

    if (t.type === 'IDENTIFIER') {
      p += 1;
      const id = t.lex;
      expect('=');
      const rhs = expr();
      expect(';');
      tac.push(`${id} = ${rhs.val}`);
      if (!symbols.has(id)) {
        warnings.push(`Semantic warning: '${id}' used before declaration (line ${t.line})`);
      }
      return createNode('Assignment', [createNode(`Identifier: ${id}`), rhs.node]);
    }

    if (eat('print')) {
      expect('(');
      const arg = expr();
      expect(')');
      expect(';');
      tac.push(`PRINT ${arg.val}`);
      return createNode('Print', [arg.node]);
    }

    if (eat('return')) {
      const val = expr();
      expect(';');
      tac.push(`RETURN ${val.val}`);
      return createNode('Return', [val.node]);
    }

    if (eat('if')) {
      expect('(');
      const left = expr();
      const op = cur().lex;
      if (op === '>' || op === '<' || op === '==' || op === '!=' || op === '>=' || op === '<=') {
        p += 1;
      } else {
        errors.push('Syntax error: relational operator expected');
      }
      const right = expr();
      expect(')');
      expect('{');
      const body = [];
      while (cur().lex !== '}' && cur().lex !== '$' && errors.length < 20) {
        const stmt = statement();
        if (stmt) body.push(stmt);
      }
      expect('}');
      tac.push(`IF ${left.val} ${op} ${right.val} GOTO L1`);
      return createNode('If', [left.node, right.node, createNode('Block', body)]);
    }

    errors.push(`Syntax error at line ${t.line}: unexpected token '${t.lex}'`);
    if (t.lex !== '$') p += 1;
    return createNode('Error');
  }

  function optimize() {
    const binRegex = /^([^ ]+) = (-?[0-9]+) ([+*/-]) (-?[0-9]+)$/;
    for (const instr of tac) {
      const m = instr.match(binRegex);
      if (m) {
        const a = BigInt(m[2]);
        const b = BigInt(m[4]);
        const op = m[3];
        if (op === '/' && b === 0n) {
          optTac.push(instr);
          continue;
        }
        let val = 0n;
        if (op === '+') val = a + b;
        else if (op === '-') val = a - b;
        else if (op === '*') val = a * b;
        else if (op === '/') val = a / b;
        optTac.push(`${m[1]} = ${val.toString()}`);
      } else {
        optTac.push(instr);
      }
    }
  }

  let root = null;
  if (errors.length === 0) {
    expect('int');
    expect('main');
    expect('(');
    expect(')');
    expect('{');
    const body = [];
    while (cur().lex !== '}' && cur().lex !== '$' && errors.length < 30) {
      const stmt = statement();
      if (stmt) body.push(stmt);
    }
    expect('}');
    if (cur().lex !== '$') {
      errors.push('Unexpected tokens after main block');
    }
    root = createNode('Program', [createNode('main', body)]);
  }

  if (errors.length === 0) {
    optimize();
    const loadRegex = /^([^ ]+) = ([0-9]+)$/;
    for (const instr of optTac) {
      asmc.push(`; ${instr}`);
      const m = instr.match(loadRegex);
      if (m) {
        asmc.push(`LOAD R1, ${m[2]}`);
        asmc.push(`STORE ${m[1]}, R1`);
      } else if (instr.startsWith('PRINT ')) {
        const v = instr.slice(6);
        output.push(symbols.has(v) ? `[runtime] print(${v})` : `Output expression: ${v}`);
      }
    }
  }

  const tokenRows = ts
    .filter((t) => t.type !== 'EOF')
    .map((t) => `${t.type} | ${t.lex} | ${t.line}:${t.col}`);

  const symRows = Array.from(symbols.keys())
    .sort()
    .map((k) => `${k} : ${symbols.get(k)}`);

  return {
    success: errors.length === 0,
    tokens: tokenRows,
    ast: root ? formatTree(root) : 'AST unavailable: fix lexical/syntax errors first.',
    symbols: symRows,
    errors,
    warnings,
    tac,
    optimized: optTac,
    assembly: asmc,
    output,
  };
}
