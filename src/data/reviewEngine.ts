export type Severity = 'issue' | 'warning' | 'note';

export interface Suggestion {
  id: string;
  severity: Severity;
  line: number;
  title: string;
  body: string;
  fix?: string;
}

export interface ReviewResult {
  fileName: string;
  language: string;
  code: string;
  suggestions: Suggestion[];
}

const SEV_ORDER: Record<Severity, number> = { issue: 0, warning: 1, note: 2 };

export function sortSuggestions(s: Suggestion[]): Suggestion[] {
  return [...s].sort((a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity] || a.line - b.line);
}

// The default sample shown on load — mirrors a realistic small backend snippet.
export const DEFAULT_SNIPPET = `function getUser(id) {
  const user = db.query("SELECT * FROM users WHERE id = " + id);
  if (user == null) {
    return;
  }
  user.password = user.password;
  return user;
}

async function fetchAll(urls) {
  let results = [];
  for (let i = 0; i < urls.length; i++) {
    const r = await fetch(urls[i]);
    results.push(await r.json());
  }
  return results;
}`;

const RULES: Array<{
  test: (line: string) => boolean;
  severity: Severity;
  title: string;
  body: string;
  fix?: (line: string) => string;
}> = [
  {
    test: (l) => /\.query\(\s*["'`][\s\S]*["'`]\s*\+/.test(l) || /(SELECT|INSERT|UPDATE|DELETE)[\s\S]*\+\s*\w/i.test(l),
    severity: 'issue',
    title: 'SQL injection risk',
    body: 'String concatenation into a SQL query lets callers inject arbitrary SQL. Use parameterized queries.',
    fix: (l) => l.replace(/"\s*\+\s*(\w+)/, '$1"').replace(/query\((.*)\)/, (m, inner) => `query(${inner.split('+')[0].trim()}, [${l.match(/\+\s*(\w+)/)?.[1] ?? 'value'}])`),
  },
  {
    test: (l) => /==\s*null/.test(l) || /!=\s*null/.test(l),
    severity: 'warning',
    title: 'Loose equality',
    body: '`== null` also matches undefined. Prefer explicit checks or `=== null` depending on intent.',
    fix: (l) => l.replace(/==\s*null/, '=== null').replace(/!=\s*null/, '!== null'),
  },
  {
    test: (l) => /password\s*=\s*.*password/i.test(l) || /return\s+user\s*;/.test(l) && false,
    severity: 'issue',
    title: 'Sensitive field exposed',
    body: 'Returning the user object leaks the password hash. Strip sensitive fields before returning.',
    fix: () => `delete user.password;`,
  },
  {
    test: (l) => /for\s*\(.*;.*;.*\)\s*{?$/.test(l) && /await/.test(l) === false,
    severity: 'note',
    title: 'Classic for loop',
    body: 'Consider a `for...of` loop for readability when index math isn\u2019t required.',
  },
  {
    test: (l) => /await\s+fetch\(.*\[i\]\)/.test(l),
    severity: 'issue',
    title: 'Sequential awaits in loop',
    body: 'Awaiting each fetch serially defeats concurrency. Use Promise.all with map for parallel requests.',
    fix: () => `return Promise.all(urls.map(u => fetch(u).then(r => r.json())));`,
  },
];

let counter = 0;

export function analyzeCode(code: string, language: string, fileName: string): ReviewResult {
  const lines = code.split('\n');
  const suggestions: Suggestion[] = [];

  lines.forEach((line, idx) => {
    RULES.forEach((rule) => {
      if (rule.test(line)) {
        counter += 1;
        suggestions.push({
          id: `s-${counter}`,
          severity: rule.severity,
          line: idx + 1,
          title: rule.title,
          body: rule.body,
          fix: rule.fix ? rule.fix(line) : undefined,
        });
      }
    });
  });

  // Fallback: if nothing matched (custom snippet), give general encouragement + one style note.
  if (suggestions.length === 0) {
    counter += 1;
    suggestions.push({
      id: `s-${counter}`,
      severity: 'note',
      line: 1,
      title: 'No blocking issues found',
      body: 'This snippet looks reasonable. Consider adding tests for edge cases and double-checking error handling paths.',
    });
  }

  return {
    fileName,
    language,
    code,
    suggestions: sortSuggestions(suggestions),
  };
}
