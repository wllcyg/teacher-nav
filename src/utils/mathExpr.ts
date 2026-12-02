/**
 * 安全数学表达式求值器（无需 eval / 外部大包），支持隐式乘法如 2x、3(x+1)、x^2 等
 */
type Fn1 = (v: number) => number;

const FUNCTIONS: Record<string, Fn1> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  abs: Math.abs,
  sqrt: Math.sqrt,
  ln: Math.log,
  log: Math.log10,
  exp: Math.exp,
};

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
};

type Token =
  | { type: 'num'; val: number }
  | { type: 'id'; val: string }
  | { type: 'op'; val: string }
  | { type: 'lparen' }
  | { type: 'rparen' };

function tokenize(raw: string): Token[] {
  const s = raw.replace(/^y\s*=\s*/i, '').replace(/\s+/g, '');
  const tokens: Token[] = [];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];

    if (/\d|\./.test(ch)) {
      let numStr = '';
      while (i < s.length && /[\d.]/.test(s[i])) {
        numStr += s[i++];
      }
      const val = Number(numStr);
      if (Number.isNaN(val)) throw new Error('无效数字');
      tokens.push({ type: 'num', val });
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      let id = '';
      while (i < s.length && /[a-zA-Z]/.test(s[i])) {
        id += s[i++];
      }
      const lower = id.toLowerCase();
      // 若把常数/变量连写如 "2x" 已在外部处理，若出现 "ax" 拆解未知变量仅支持 x
      if (lower === 'x' || lower in FUNCTIONS || lower in CONSTANTS) {
        tokens.push({ type: 'id', val: lower });
      } else {
        throw new Error(`未知符号: ${id}`);
      }
      continue;
    }

    if ('+-*/^'.includes(ch)) {
      tokens.push({ type: 'op', val: ch });
      i++;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }

    throw new Error(`不支持的字符: ${ch}`);
  }

  // 自动插入隐式乘法：如 2 x -> 2 * x，2 ( -> 2 * (，) x -> ) * x
  const out: Token[] = [];
  for (let j = 0; j < tokens.length; j++) {
    const curr = tokens[j];
    const prev = out[out.length - 1];
    if (prev) {
      const prevIsVal =
        prev.type === 'num' ||
        prev.type === 'rparen' ||
        (prev.type === 'id' && !(prev.val in FUNCTIONS));
      const currStartsVal =
        curr.type === 'num' || curr.type === 'lparen' || curr.type === 'id';
      if (prevIsVal && currStartsVal) {
        out.push({ type: 'op', val: '*' });
      }
    }
    out.push(curr);
  }
  return out;
}

export function compileMathExpr(expr: string): ((x: number) => number) | null {
  const trimmed = expr.trim();
  if (!trimmed) return null;
  let tokens: Token[];
  try {
    tokens = tokenize(trimmed);
  } catch {
    return null;
  }
  if (tokens.length === 0) return null;

  return (x: number): number => {
    let pos = 0;

    const parseExpr = (): number => {
      let left = parseTerm();
      while (pos < tokens.length && tokens[pos].type === 'op' && (tokens[pos].val === '+' || tokens[pos].val === '-')) {
        const op = (tokens[pos++] as { type: 'op'; val: string }).val;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    };

    const parseTerm = (): number => {
      let left = parseUnary();
      while (pos < tokens.length && tokens[pos].type === 'op' && (tokens[pos].val === '*' || tokens[pos].val === '/')) {
        const op = (tokens[pos++] as { type: 'op'; val: string }).val;
        const right = parseUnary();
        left = op === '*' ? left * right : left / right;
      }
      return left;
    };

    const parseUnary = (): number => {
      if (pos < tokens.length && tokens[pos].type === 'op' && (tokens[pos].val === '+' || tokens[pos].val === '-')) {
        const op = (tokens[pos++] as { type: 'op'; val: string }).val;
        const v = parseUnary();
        return op === '-' ? -v : v;
      }
      return parsePower();
    };

    const parsePower = (): number => {
      const base = parsePrimary();
      if (pos < tokens.length && tokens[pos].type === 'op' && tokens[pos].val === '^') {
        pos++;
        const exp = parseUnary();
        return Math.pow(base, exp);
      }
      return base;
    };

    const parsePrimary = (): number => {
      const t = tokens[pos];
      if (!t) return NaN;

      if (t.type === 'num') {
        pos++;
        return t.val;
      }
      if (t.type === 'id') {
        pos++;
        if (t.val === 'x') return x;
        if (t.val in CONSTANTS) return CONSTANTS[t.val];
        if (t.val in FUNCTIONS) {
          if (tokens[pos]?.type === 'lparen') {
            pos++;
            const arg = parseExpr();
            if (tokens[pos]?.type === 'rparen') pos++;
            return FUNCTIONS[t.val](arg);
          }
          return FUNCTIONS[t.val](parsePrimary());
        }
      }
      if (t.type === 'lparen') {
        pos++;
        const val = parseExpr();
        if (tokens[pos]?.type === 'rparen') pos++;
        return val;
      }
      return NaN;
    };

    try {
      const res = parseExpr();
      return pos === tokens.length ? res : NaN;
    } catch {
      return NaN;
    }
  };
}
