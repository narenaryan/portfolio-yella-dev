// Build-time highlighting only. Register explicit languages; never guess the
// language of plain text, command output or an unlabelled Markdown fence.
import hljs from 'highlight.js/lib/core';
import type { LanguageFn, Mode } from 'highlight.js';
import bash from 'highlight.js/lib/languages/bash';
import css from 'highlight.js/lib/languages/css';
import diff from 'highlight.js/lib/languages/diff';
import dockerfile from 'highlight.js/lib/languages/dockerfile';
import go from 'highlight.js/lib/languages/go';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import markdown from 'highlight.js/lib/languages/markdown';
import python from 'highlight.js/lib/languages/python';
import rust from 'highlight.js/lib/languages/rust';
import sql from 'highlight.js/lib/languages/sql';
import ini from 'highlight.js/lib/languages/ini';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import yaml from 'highlight.js/lib/languages/yaml';

// Lexical highlighting based on Nutria v0.54.0's language spec and editor
// grammar. This is deliberately not a parser or a replacement for --check.
// Contextual labels are styled by their usual declaration/arm shapes, rather
// than declaring ordinary identifiers such as "record" globally reserved.
const identifier = /[_\p{L}][_\p{L}\p{Nd}]*/u;
const wordStart = '(?<![_\\p{L}\\p{Nd}])';
const word = (value: string) => new RegExp(wordStart + '(?:' + value + ')(?![_\\p{L}\\p{Nd}])', 'u');

const nutria: LanguageFn = (h) => ({
  name: 'Nutria',
  aliases: ['nu'],
  unicodeRegex: true,
  keywords: {
    $pattern: identifier,
    keyword: 'pkg import as fun let return ret if elseif else for break continue match pub class assert',
    literal: 'true false null',
    type: 'Int Float Bool String List Dict Set Tuple Result',
    built_in: 'Print Println Len',
  },
  contains: [
    h.C_LINE_COMMENT_MODE,
    h.C_BLOCK_COMMENT_MODE,
    { scope: 'string', begin: /"""[ \t]*(?=\r?$)/, end: /^[ \t]*"""/ },
    { scope: 'string', begin: /"/, end: /"|$/, contains: [h.BACKSLASH_ESCAPE] },
    // The whole declaration head is consumed so the names aren't confused
    // with global keywords. Legacy rec and ret remain readable.
    { match: [word('record|rec|enum'), /[ \t]+/, identifier, /(?=\s*\{)/],
      scope: { 1: 'keyword', 3: 'title.class' } },
    { match: [word('fun'), /[ \t]+/, identifier, /::/, identifier, /(?=\s*\()/],
      scope: { 1: 'keyword', 3: 'title.class', 4: 'operator', 5: 'title.function' } },
    { match: [word('fun'), /[ \t]+/, identifier, /(?=\s*\()/],
      scope: { 1: 'keyword', 3: 'title.function' } },
    // Legacy record method syntax, still used in older published articles.
    { match: [identifier, /::/, identifier, /(?=\s*\()/],
      scope: { 1: 'title.class', 2: 'operator', 3: 'title.function' } },
    { scope: 'keyword', match: new RegExp(wordStart + 'test(?=[ \\t]*")', 'u') },
    { scope: 'keyword', match: new RegExp(wordStart + '(?:ok|err)(?=[ \\t]*\\([^()\\r\\n]*\\)[ \\t\\r\\n]*\\{)', 'u') },
    { match: [/^[ \t]*/, /case/, /(?=[ \t]+(?=\S)(?![=+*/%&|^<>-]))/],
      scope: { 2: 'keyword' } },
    // Qualified calls, for example result.Success or text.CodePoint.
    { match: [identifier, /\./, identifier, /(?=\s*\()/], scope: { 3: 'title.function' } },
    // Do not consume a range's first dot as part of a fractional literal.
    { scope: 'number', match: /(?<![_\p{L}\p{Nd}])[0-9]+(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/u },
    { scope: 'operator', match: /::|:=|\.\.\.|\.\.<|\.\.|<<=|>>=|==|!=|<=|>=|&&|\|\||<<|>>|[+\-*/%&|^]=|[=+\-!*/%<>&|^~]/ },
  ] as Mode[],
});

for (const [name, grammar] of Object.entries({
  nutria, bash, css, diff, dockerfile, go, javascript, json, markdown, python,
  rust, sql, ini, typescript, xml, yaml,
})) {
  hljs.registerLanguage(name, grammar);
}

export function highlightedCode(value: string, fenceLanguage?: string | null): string | undefined {
  const language = fenceLanguage?.toLowerCase();
  // Unknown labels and plaintext keep the existing Markdown renderer. No
  // untrusted fence text is interpolated into an HTML attribute.
  if (!language || !/^[a-z][a-z0-9_-]*$/.test(language) || !hljs.getLanguage(language)) return;
  const source = value ? value + '\n' : '';
  const highlighted = hljs.highlight(source, { language, ignoreIllegals: true }).value;
  return '<pre><code class="hljs language-' + language + '">' + highlighted + '</code></pre>';
}
