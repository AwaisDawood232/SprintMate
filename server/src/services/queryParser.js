import ApiError from '../utils/ApiError.js';

const OPS = { '=': 'eq', '!=': 'ne', '~': 'contains', '<': 'lt', '>': 'gt', '<=': 'lte', '>=': 'gte' };
const TOKEN = /\s*(?:"((?:[^"\\]|\\.)*)"|(<=|>=|!=|=|~|<|>|\(|\)|,)|([^\s"=!<>~(),]+))/y;

// Splits the query text into string, operator and word tokens.
const tokenize = (input) => {
  const text = input.trim();
  const tokens = [];
  TOKEN.lastIndex = 0;

  while (TOKEN.lastIndex < text.length) {
    const at = TOKEN.lastIndex;
    const m = TOKEN.exec(text);
    if (!m) throw new ApiError(400, `Cannot read the query near "${text.slice(at, at + 12)}"`);
    if (m[1] !== undefined) tokens.push({ type: 'string', value: m[1].replace(/\\(.)/g, '$1') });
    else if (m[2]) tokens.push({ type: 'op', value: m[2] });
    else tokens.push({ type: 'word', value: m[3] });
  }
  return tokens;
};

// Checks whether a token is the given keyword (quoted text never counts as a keyword).
const isWord = (token, word) => token?.type === 'word' && token.value.toUpperCase() === word;

// Checks whether a token is the given operator symbol.
const isOp = (token, symbol) => token?.type === 'op' && token.value === symbol;

// Parses a query into OR-groups of AND-conditions plus an optional ORDER BY.
export const parseQuery = (input) => {
  const tokens = tokenize(String(input || ''));
  let i = 0;

  // Looks at the next token without consuming it.
  const peek = () => tokens[i];
  // Consumes and returns the next token.
  const next = () => tokens[i++];
  // Stops parsing with a readable error.
  const fail = (message) => { throw new ApiError(400, message); };

  // Reads one value (a word or a quoted string).
  const readValue = () => {
    const t = next();
    if (!t || t.type === 'op') fail('Expected a value');
    return t.value;
  };

  // Reads one condition such as: status = done, type IN (bug, task) or assignee IS EMPTY.
  const readCondition = () => {
    const f = next();
    if (!f || f.type !== 'word') fail('Expected a field name');
    const field = f.value;
    const t = next();
    if (!t) fail(`Expected an operator after "${field}"`);

    if (t.type === 'op') {
      if (!OPS[t.value]) fail(`Unexpected "${t.value}" after "${field}"`);
      return { field, op: OPS[t.value], values: [readValue()] };
    }

    const word = t.value.toUpperCase();
    if (word === 'IS') {
      const negate = isWord(peek(), 'NOT') && next();
      if (!isWord(next(), 'EMPTY')) fail('Expected EMPTY after IS');
      return { field, op: negate ? 'notempty' : 'empty', values: [] };
    }

    let negate = false;
    if (word === 'NOT') {
      negate = true;
      if (!isWord(next(), 'IN')) fail('Expected IN after NOT');
    } else if (word !== 'IN') {
      fail(`Unknown operator "${t.value}". Use =, !=, ~, <, >, IN or IS EMPTY`);
    }

    if (!isOp(next(), '(')) fail('Expected "(" after IN');
    const values = [];
    while (true) {
      values.push(readValue());
      const sep = next();
      if (isOp(sep, ')')) break;
      if (!isOp(sep, ',')) fail('Expected "," or ")" in the list');
    }
    return { field, op: negate ? 'nin' : 'in', values };
  };

  // Reads "ORDER BY field [ASC|DESC]" which must be the end of the query.
  const readOrder = () => {
    next();
    if (!isWord(next(), 'BY')) fail('Expected BY after ORDER');
    const f = next();
    if (!f || f.type !== 'word') fail('Expected a field after ORDER BY');
    let dir = 'asc';
    if (isWord(peek(), 'ASC') || isWord(peek(), 'DESC')) dir = next().value.toLowerCase();
    if (i < tokens.length) fail('Nothing can follow ORDER BY');
    return { field: f.value, dir };
  };

  const groups = [[]];
  let order = null;
  if (!tokens.length) return { groups, order };
  if (isWord(peek(), 'ORDER')) return { groups, order: readOrder() };

  while (true) {
    groups.at(-1).push(readCondition());
    const t = peek();
    if (!t) break;
    if (isWord(t, 'AND')) { next(); continue; }
    if (isWord(t, 'OR')) { next(); groups.push([]); continue; }
    if (isWord(t, 'ORDER')) { order = readOrder(); break; }
    fail(`Unexpected "${t.value}". Use AND, OR or ORDER BY`);
  }
  return { groups, order };
};


