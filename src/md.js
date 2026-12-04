// Markdown das notas, sem bibliotecas e sem HTML cru: tudo vira elementos/texto (h()),
// então uma nota não tem como injetar código na página.
//
// Suporta: # ## ### títulos · **negrito** · *itálico* / _itálico_ · ~~riscado~~ · `código`
// ``` blocos ``` · listas - * + e 1. · checklists - [ ] / - [x] (clicáveis) · > citação · ---
// [texto](https://…) · links soltos · #tags (clicáveis; "# Título" com espaço é título).

const SAFE_URL = /^(https?:\/\/|mailto:)/i;

// ---------- trechos dentro de uma linha ----------
// Cada regra: padrão (com flag y para casar exatamente na posição) + como montar o elemento.
const INLINE = [
  { re: /`([^`\n]+)`/y, make: (m, h) => h('code', {}, m[1]) },
  { re: /\*\*(?=\S)([\s\S]*?\S)\*\*/y, make: (m, h, r) => h('strong', {}, r(m[1])) },
  { re: /__(?=\S)([\s\S]*?\S)__/y, make: (m, h, r) => h('strong', {}, r(m[1])) },
  { re: /~~(?=\S)([\s\S]*?\S)~~/y, make: (m, h, r) => h('del', {}, r(m[1])) },
  { re: /\*(?=[^\s*])([\s\S]*?[^\s*])\*/y, make: (m, h, r) => h('em', {}, r(m[1])) },
  { re: /_(?=[^\s_])([\s\S]*?[^\s_])_(?![\p{L}\p{N}])/uy, make: (m, h, r) => h('em', {}, r(m[1])), wordStart: true },
  {
    re: /\[([^\]\n]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/y,   // aceita um nível de parênteses na URL (Wikipédia)
    make: (m, h, r) => (SAFE_URL.test(m[2]) ? h('a', { href: m[2], target: '_blank', rel: 'noopener noreferrer' }, r(m[1])) : m[0]),
  },
  {
    re: /https?:\/\/[^\s<>"')\]]+/y,
    make: (m, h) => {
      const url = m[0].replace(/[.,;:!?]+$/, '');
      const rest = m[0].slice(url.length);
      return [h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, url), rest];
    },
  },
  { re: /#([\p{L}\p{N}_-]+)/uy, make: (m, h, r, o) => h('button', { type: 'button', class: 'tag', onclick: (ev) => { ev.stopPropagation(); o.onTag?.(m[1]); } }, '#' + m[1]), wordStart: true },
];

function inline(text, h, o) {
  const out = [];
  let buf = '';
  let i = 0;
  const r = (t) => inline(t, h, o);
  while (i < text.length) {
    let hit = null;
    for (const rule of INLINE) {
      // _itálico_ e #tag só no começo de palavra (não pega snake_case nem a#b).
      if (rule.wordStart && i > 0 && /[\p{L}\p{N}_]/u.test(text[i - 1])) continue;
      rule.re.lastIndex = i;
      const m = rule.re.exec(text);
      if (m) { hit = { m, rule }; break; }
    }
    if (hit) {
      if (buf) { out.push(buf); buf = ''; }
      out.push(hit.rule.make(hit.m, h, r, o));
      i += hit.m[0].length;
    } else {
      buf += text[i++];
    }
  }
  if (buf) out.push(buf);
  return out.flat();
}

// ---------- blocos ----------
const LIST = /^(\s*)([-*+]|\d+[.)])\s+(?:\[( |x|X)\]\s+)?(.*)$/;

export function renderMarkdown(text, h, o = {}) {
  const lines = String(text || '').split('\n');
  const blocks = [];
  let i = 0;
  const isSpecial = (l) => /^```/.test(l) || /^#{1,3}\s+\S/.test(l) || /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l) || /^>/.test(l) || LIST.test(l);

  while (i < lines.length) {
    const line = lines[i];

    if (/^```/.test(line)) {                                   // bloco de código
      const code = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]);
      i++;
      blocks.push(h('pre', {}, h('code', {}, code.join('\n'))));
      continue;
    }
    if (!line.trim()) { i++; continue; }

    let m = line.match(/^(#{1,3})\s+(.*)$/);                  // títulos
    if (m) { blocks.push(h(`h${m[1].length + 2}`, {}, inline(m[2], h, o))); i++; continue; }

    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) { blocks.push(h('hr', {})); i++; continue; }

    if (/^>/.test(line)) {                                     // citação
      const q = [];
      while (i < lines.length && /^>/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ''));
      blocks.push(h('blockquote', {}, renderMarkdown(q.join('\n'), h, { ...o, onToggle: null })));
      continue;
    }

    if (LIST.test(line)) {                                     // listas (com um nível de recuo)
      const ordered = /^\s*\d/.test(line);
      const items = [];
      // Muda de "- " para "1. " (no primeiro nível): começa outra lista.
      const sameList = (l) => LIST.test(l) && (/^\s{2,}/.test(l) || /^\s*\d/.test(l) === ordered);
      while (i < lines.length && sameList(lines[i])) {
        const [, indent, , box, content] = lines[i].match(LIST);
        const lineNo = i;
        const kids = [];
        if (box !== undefined) {
          const done = box !== ' ';
          kids.push(h('input', {
            type: 'checkbox', checked: done || null, 'aria-label': done ? 'Feito' : 'A fazer',
            disabled: o.onToggle ? null : true,
            onclick: (ev) => { ev.stopPropagation(); o.onToggle?.(lineNo, !done); },
          }));
        }
        kids.push(h('span', {}, inline(content, h, o)));
        items.push(h('li', { class: (box !== undefined ? 'task' + (box !== ' ' ? ' done' : '') : '') + (indent.length >= 2 ? ' sub' : '') }, kids));
        i++;
      }
      blocks.push(h(ordered ? 'ol' : 'ul', {}, items));
      continue;
    }

    const para = [];                                           // parágrafo (quebras de linha mantidas)
    while (i < lines.length && lines[i].trim() && !isSpecial(lines[i])) para.push(lines[i++]);
    const kids = [];
    para.forEach((p, k) => { if (k) kids.push(h('br', {})); kids.push(...inline(p, h, o)); });
    blocks.push(h('p', {}, kids));
  }
  return blocks;
}

// Marca/desmarca o checklist da linha "lineNo" no texto da nota.
export function toggleTaskLine(text, lineNo, done) {
  const lines = text.split('\n');
  lines[lineNo] = lines[lineNo].replace(/^(\s*(?:[-*+]|\d+[.)])\s+)\[( |x|X)\]/, `$1[${done ? 'x' : ' '}]`);
  return lines.join('\n');
}

// Texto sem marcações (para as prévias na lista de notas e no Dia).
export function stripMarkdown(text) {
  return String(text || '')
    .replace(/```[\s\S]*?(```|$)/g, ' ')
    .replace(/^#{1,3}\s+/gm, '')
    .replace(/^\s*([-*+]|\d+[.)])\s+(\[( |x|X)\]\s+)?/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/(\*\*|__|~~|`)/g, '')
    .replace(/(^|\s)[*_](\S[^*_]*\S|\S)[*_](?=\s|$|[.,;:!?])/g, '$1$2');
}
