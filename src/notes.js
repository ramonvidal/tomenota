// Caderno de notas: textos livres, independentes do diário/tarefas.
// Salva sozinho enquanto você digita (sem botão "salvar").
import { extractTags, extractLinks } from './parse.js';
import { renderMarkdown, toggleTaskLine, stripMarkdown } from './md.js';

const SAVE_DELAY = 700;

export function createNotes({ store, h, toast, state, render, openTag, openDay, tags: tagIndex }) {
  let draft = null;      // nota aberta no editor: { id|null, title, body, pinned, created_at, updated_at }
  let timer = null;
  let dirty = false;
  let chain = Promise.resolve();
  let ui = null;         // elementos do editor que atualizamos sem re-renderizar tudo
  let returnTo = null;   // para onde o "‹ voltar" leva (ex.: o Dia de onde a nota foi aberta)
  let linked = [];       // tarefas/eventos ligados a esta nota
  let editing = false;   // nota aberta: lendo (formatada) ou editando (texto Markdown)

  // ---------- Dados ----------
  // Tudo vem da cópia local (store.js): funciona offline e sincroniza depois.
  const byUpdatedDesc = (a, b) => String(b.updated_at).localeCompare(String(a.updated_at));

  function loadList() {
    state.notes = store.rows('notes').sort((a, b) => (b.pinned - a.pinned) || byUpdatedDesc(a, b));
  }

  function search(term, tag) {
    const f = term.trim().toLowerCase();
    return store.rows('notes')
      .filter((n) => (!tag || n.tags.includes(tag)) && (!f || (n.title + '\n' + n.body).toLowerCase().includes(f)))
      .sort(byUpdatedDesc).slice(0, 100);
  }

  // Cria uma nota direto (entrada rápida do diário, nota de detalhes de uma tarefa).
  function quickCreate({ title, body, day = null }) {
    return store.insert('notes', { title, body, day, tags: extractTags(title + '\n' + body) });
  }

  // opts.returnTo: função chamada pelo "‹ voltar" (sem ela, volta para a lista de Notas).
  async function open(id, opts = {}) {
    await flush();
    returnTo = opts.returnTo || null;
    linked = [];
    if (id) {
      const row = store.get('notes', id);
      if (!row) { toast('Nota não encontrada (talvez apagada em outro aparelho).'); return; }
      draft = { ...row };   // cópia: o editor só grava na cópia local ao salvar
      // Cópias migradas (> <) ficam de fora: mostra só a versão atual de cada tarefa.
      linked = store.rows('entries').filter((e) => e.note_id === id && e.status !== 'migrated' && e.status !== 'scheduled')
        .sort((a, b) => a.day.localeCompare(b.day));
    } else {
      draft = { id: null, title: '', body: '', pinned: false, created_at: null, updated_at: null };
    }
    // Nota nova/vazia (ou nota de detalhes recém-criada) abre editando; as outras, formatadas.
    editing = !draft.id || !draft.body.trim() || !!opts.caretStart || !!opts.edit;
    state.view = 'notes';
    state.noteOpen = true;
    render();
    queueMicrotask(() => {
      const el = !draft.id ? ui?.title : editing ? ui?.body : null;
      el?.focus();
      if (opts.caretStart && el?.setSelectionRange) el.setSelectionRange(0, 0);
      else if (opts.edit && el?.setSelectionRange) el.setSelectionRange(el.value.length, el.value.length);
    });
  }

  async function close() {
    await flush();
    // Nota que ficou vazia não vale a pena guardar.
    if (draft?.id && !draft.title.trim() && !draft.body.trim()) {
      await store.remove('notes', draft.id);
    }
    draft = null; ui = null; linked = [];
    state.noteOpen = false;
  }

  function setStatus(text) { if (ui) ui.status.textContent = text; }

  function schedule() {
    dirty = true;
    setStatus('editando…');
    clearTimeout(timer);
    timer = setTimeout(flush, SAVE_DELAY);
  }

  // Grava as mudanças pendentes. As gravações ficam em fila para nunca se atropelarem.
  function flush() {
    clearTimeout(timer);
    if (!dirty || !draft) return chain;
    dirty = false;
    const target = draft;
    const snap = { title: target.title, body: target.body, pinned: target.pinned };
    chain = chain.then(() => persist(target, snap)).catch(() => {});
    return chain;
  }

  async function persist(target, snap) {
    const row = { ...snap, tags: extractTags(snap.title + '\n' + snap.body) };
    if (!target.id && !snap.title.trim() && !snap.body.trim()) { setStatus(''); return; }
    if (target.id && store.get('notes', target.id)) {
      await store.update('notes', target.id, row);
    } else {
      const saved = await store.insert('notes', row);
      target.id = saved.id;
      target.created_at = saved.created_at;
    }
    // Sem conexão: fica salvo neste aparelho e vai para o servidor quando a internet voltar.
    if (target === draft) { setStatus(dirty ? 'editando…' : store.online ? 'salvo' : 'salvo neste aparelho'); if (ui) renderMeta(); }
  }

  const hasPending = () => dirty;

  // ---------- Render ----------
  const fmtWhen = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    const today = new Date();
    return d.toDateString() === today.toDateString()
      ? d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      : d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: d.getFullYear() === today.getFullYear() ? undefined : 'numeric' });
  };

  function titleOf(n) {
    return n.title.trim() || n.body.trim().split('\n')[0].slice(0, 80) || 'Sem título';
  }

  function snippetOf(n) {
    n = { ...n, body: stripMarkdown(n.body) };
    const body = n.title.trim() ? n.body : n.body.trim().split('\n').slice(1).join(' ');
    return body.replace(/\s+/g, ' ').trim().slice(0, 140);
  }

  function noteRow(n) {
    return h('li', { class: 'note-row' },
      h('button', { class: 'note-link', onclick: () => open(n.id) },
        h('span', { class: 'note-row-title' }, n.pinned ? h('span', { class: 'pin', title: 'Fixada' }, '📌 ') : null, titleOf(n)),
        h('span', { class: 'note-row-meta' }, fmtWhen(n.updated_at)),
        snippetOf(n) ? h('span', { class: 'note-row-snippet' }, snippetOf(n)) : null,
      ),
    );
  }

  // Filtro por tag na aba Notas: '' = todas, '__none__' = sem tag, ou o nome da tag.
  const NO_TAG = '__none__';
  const byText = (a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base', numeric: true });

  function renderList(main) {
    const listEl = h('ul', { class: 'notes' });
    const empty = h('p', { class: 'empty' });
    const tagBar = h('div', { class: 'note-tags', role: 'toolbar', 'aria-label': 'Filtrar por tag' });

    // Lista automática de tags, montada a partir das notas (mais usadas primeiro).
    const counts = new Map();
    let untagged = 0;
    for (const n of state.notes || []) {
      if (!n.tags.length) untagged++;
      for (const t of n.tags) counts.set(t, (counts.get(t) || 0) + 1);
    }
    const allTags = [...counts].sort((a, b) => b[1] - a[1] || byText(a[0], b[0]));
    if (state.noteTag && state.noteTag !== NO_TAG && !counts.has(state.noteTag)) state.noteTag = '';  // tag sumiu

    const matches = (n) => {
      const f = (state.noteFilter || '').trim().toLowerCase();
      const t = state.noteTag || '';
      if (t === NO_TAG ? n.tags.length : t && !n.tags.includes(t)) return false;
      return !f || (n.title + '\n' + n.body).toLowerCase().includes(f);
    };

    const chip = (value, label, count, plain = false) => h('button', {
      type: 'button', class: 'kind' + (plain ? ' plain' : '') + ((state.noteTag || '') === value ? ' on' : ''),
      'aria-pressed': String((state.noteTag || '') === value),
      onclick: () => { state.noteTag = (state.noteTag || '') === value ? '' : value; fill(); },
    }, label, count != null ? h('span', { class: 'count' }, count) : null);

    const fill = () => {
      tagBar.replaceChildren(
        chip('', 'todas', (state.notes || []).length, true),
        ...allTags.map(([t, n]) => chip(t, '#' + t, n)),
        untagged && allTags.length ? chip(NO_TAG, 'sem tag', untagged, true) : null,
      );
      tagBar.hidden = !allTags.length;
      const shown = (state.notes || []).filter(matches);
      listEl.replaceChildren(...shown.map(noteRow));
      empty.hidden = shown.length > 0 || !state.notes;
      empty.textContent = state.noteFilter?.trim() || state.noteTag ? 'Nenhuma nota encontrada.' : 'Nenhuma nota ainda. Crie a primeira.';
    };

    main.append(
      h('div', { class: 'notes-head' },
        h('h2', {}, 'notas'),
        h('button', { class: 'primary', onclick: () => open(null) }, '+ Nova nota'),
      ),
      h('input', {
        id: 'quick', class: 'quick', type: 'search', placeholder: 'Filtrar notas…', value: state.noteFilter || '',
        oninput: (ev) => { state.noteFilter = ev.target.value; fill(); },
      }),
      tagBar,
    );
    main.append(listEl, empty);
    fill();
  }

  function renderMeta() {
    const text = draft.title + '\n' + draft.body;
    const tags = extractTags(text);
    const links = editing ? extractLinks(draft.body) : [];
    ui.meta.replaceChildren(...[
      tags.length ? h('div', { class: 'tags' }, tags.map((t) => h('button', { class: 'tag', onclick: () => openTag(t) }, '#' + t))) : null,
      links.length ? h('div', { class: 'links' }, links.map((u) => {
        let label = u;
        try { const x = new URL(u); label = x.hostname.replace(/^www\./, '') + (x.pathname.length > 1 ? x.pathname : ''); } catch {}
        return h('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, '↗ ' + (label.length > 60 ? label.slice(0, 59) + '…' : label));
      })) : null,
      linked.length ? h('div', { class: 'linked-tasks' }, linked.map((e) => h('button', {
        class: 'linked-task', title: 'Abrir o dia desta tarefa',
        onclick: () => !e.month_only && openDay(e.day),
      },
      h('span', { class: 'muted' }, e.kind === 'event' ? 'Evento: ' : 'Tarefa: '),
      `${e.kind === 'event' ? '○' : e.status === 'done' ? '×' : '•'} ${e.text}`,
      h('span', { class: 'muted' }, ' · ' + new Date(e.day + 'T12:00').toLocaleDateString('pt-BR', e.month_only ? { month: 'short', year: 'numeric' } : { weekday: 'short', day: '2-digit', month: '2-digit' }))))) : null,
      draft.created_at ? h('div', { class: 'muted small' }, `criada ${fmtWhen(draft.created_at)}`,
        draft.day ? [' · no diário de ', h('button', { class: 'link-inline', onclick: () => openDay(draft.day) },
          new Date(draft.day + 'T12:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }))] : null) : null,
    ].filter(Boolean));
  }

  function autosize(el) {
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }

  function renderEditor(main) {
    const goBack = returnTo;
    const back = h('button', {
      class: 'back',
      onclick: async () => { await close(); if (goBack) goBack(); else { await loadList(); render(); } },
    }, goBack ? '‹ voltar' : '‹ notas');
    const status = h('span', { class: 'status muted small' }, draft.id ? 'salvo' : '');
    const pin = h('button', {
      class: 'chip' + (draft.pinned ? ' on' : ''),
      title: 'Fixar no topo da lista',
      onclick: () => { draft.pinned = !draft.pinned; pin.classList.toggle('on', draft.pinned); pin.textContent = draft.pinned ? '📌 fixada' : 'fixar'; schedule(); flush(); },
    }, draft.pinned ? '📌 fixada' : 'fixar');
    const del = h('button', {
      class: 'chip danger',
      onclick: async () => {
        clearTimeout(timer); dirty = false;
        await chain;
        const id = draft.id;
        draft = null; ui = null; linked = []; state.noteOpen = false;
        if (id) await removeWithUndo(id);
        if (goBack) goBack(); else { loadList(); render(); }
      },
    }, 'apagar');

    const title = h('input', {
      class: 'note-title', placeholder: 'Título', value: draft.title, maxlength: 300,
      oninput: (ev) => { draft.title = ev.target.value; schedule(); renderMeta(); },
      onkeydown: (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); body.focus(); } },
    });
    const body = h('textarea', {
      class: 'note-body', rows: 12, maxlength: 100000,
      placeholder: 'Escreva à vontade…\n\n**negrito**, *itálico*, - listas, - [ ] checklists, # títulos, #tags, links.',
      oninput: (ev) => { draft.body = ev.target.value; autosize(ev.target); schedule(); renderMeta(); },
      onkeydown: (ev) => editorKeys(ev, body),
    });
    body.value = draft.body;
    const meta = h('div', { class: 'note-meta' });
    const bodyWrap = h('div', { class: 'note-body-wrap' });
    const modeBtn = h('button', { class: 'chip', onclick: () => setMode(!editing) });
    ui = { title, body, status, meta };

    // Lendo: Markdown formatado (toque no texto para editar; checklists marcam direto).
    // Editando: o texto com a barra de formatação.
    function setMode(edit, caretAtEnd = true) {
      if (!edit) flush();
      editing = edit;
      modeBtn.textContent = edit ? 'ver' : 'editar';
      modeBtn.title = edit ? 'Ver formatado' : 'Editar o texto';
      if (edit) {
        bodyWrap.replaceChildren(toolbar(body), body, tagIndex.attach(body));
        autosize(body);
        if (caretAtEnd) { body.focus(); body.setSelectionRange(body.value.length, body.value.length); }
      } else {
        const view = h('div', {
          class: 'md' + (draft.body.trim() ? '' : ' empty'), role: 'region', 'aria-label': 'Nota formatada (toque para editar)',
          onclick: (ev) => { if (!ev.target.closest('a, button, input')) setMode(true); },
        }, draft.body.trim() ? renderMarkdown(draft.body, h, {
          onTag: openTag,
          onToggle: (lineNo, done) => { draft.body = body.value = toggleTaskLine(draft.body, lineNo, done); schedule(); setMode(false); },
        }) : 'Toque para escrever…');
        bodyWrap.replaceChildren(view);
      }
      renderMeta();
    }

    main.append(
      h('div', { class: 'note-bar' }, back, h('span', { class: 'spacer' }), status, modeBtn, pin, del),
      title, tagIndex.attach(title),
      bodyWrap,
      meta,
    );
    setMode(editing, false);
  }

  // ---------- Barra de formatação e atalhos do editor ----------
  function insertText(ta, text) {
    ta.focus();
    // execCommand mantém o "desfazer" do navegador; setRangeText é o plano B.
    // Texto vazio = apagar a seleção ("insertText" com "" não é confiável em todos os navegadores).
    const ok = text === ''
      ? ta.selectionStart === ta.selectionEnd || document.execCommand?.('delete', false)
      : document.execCommand?.('insertText', false, text);
    if (!ok) {
      ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  function wrap(ta, left, right = left, placeholder = 'texto') {
    const { selectionStart: a, selectionEnd: b, value } = ta;
    const sel = value.slice(a, b) || placeholder;
    insertText(ta, left + sel + right);
    ta.setSelectionRange(a + left.length, a + left.length + sel.length);
  }

  // Liga/desliga um prefixo em todas as linhas selecionadas.
  function linePrefix(ta, has, add, remove) {
    const v = ta.value;
    const start = v.lastIndexOf('\n', ta.selectionStart - 1) + 1;
    let end = v.indexOf('\n', ta.selectionEnd);
    if (end < 0) end = v.length;
    const lines = v.slice(start, end).split('\n');
    const all = lines.every((l) => has.test(l));
    const out = lines.map((l, i) => (all ? remove(l) : add(l.replace(/^\s*([-*+]|\d+[.)])\s+(\[[ xX]\]\s+)?/, ''), i))).join('\n');
    const multi = lines.length > 1;
    ta.setSelectionRange(start, end);
    insertText(ta, out);
    // Várias linhas: deixa o bloco selecionado; uma linha: cursor no fim, pronto para escrever.
    if (multi) ta.setSelectionRange(start, start + out.length);
    else ta.setSelectionRange(start + out.length, start + out.length);
  }

  function heading(ta) {
    const v = ta.value;
    const start = v.lastIndexOf('\n', ta.selectionStart - 1) + 1;
    let end = v.indexOf('\n', start);
    if (end < 0) end = v.length;
    const line = v.slice(start, end);
    const m = line.match(/^(#{1,3})\s+/);
    const next = !m ? '# ' + line : m[1].length < 3 ? '#' + line : line.replace(/^#{1,3}\s+/, '');
    ta.setSelectionRange(start, end);
    insertText(ta, next);
  }

  function link(ta) {
    const { selectionStart: a, selectionEnd: b, value } = ta;
    const sel = value.slice(a, b);
    if (/^https?:\/\//.test(sel)) { insertText(ta, `[texto](${sel})`); ta.setSelectionRange(a + 1, a + 6); return; }
    insertText(ta, `[${sel || 'texto'}](https://)`);
    const at = a + (sel || 'texto').length + 3;
    ta.setSelectionRange(at, at + 8);
  }

  const TOOLS = [
    ['B', 'Negrito (Ctrl/⌘+B)', (ta) => wrap(ta, '**'), 'b'],
    ['I', 'Itálico (Ctrl/⌘+I)', (ta) => wrap(ta, '*'), 'i'],
    ['S', 'Riscado', (ta) => wrap(ta, '~~'), 's'],
    ['H', 'Título (toque de novo: menor / normal)', heading, 'h'],
    ['•', 'Lista', (ta) => linePrefix(ta, /^\s*[-*+]\s+(?!\[[ xX]\])/, (l) => '- ' + l, (l) => l.replace(/^\s*[-*+]\s+/, '')), 'ul'],
    ['1.', 'Lista numerada', (ta) => linePrefix(ta, /^\s*\d+[.)]\s+/, (l, i) => `${i + 1}. ${l}`, (l) => l.replace(/^\s*\d+[.)]\s+/, '')), 'ol'],
    ['☐', 'Checklist', (ta) => linePrefix(ta, /^\s*[-*+]\s+\[[ xX]\]\s+/, (l) => '- [ ] ' + l, (l) => l.replace(/^\s*[-*+]\s+\[[ xX]\]\s+/, '')), 'task'],
    ['🔗', 'Link (Ctrl/⌘+K)', link, 'link'],
  ];

  function toolbar(ta) {
    return h('div', { class: 'md-toolbar', role: 'toolbar', 'aria-label': 'Formatação' },
      TOOLS.map(([label, title, fn, cls]) => h('button', {
        type: 'button', class: 'md-tool ' + cls, title, 'aria-label': title,
        onmousedown: (ev) => ev.preventDefault(),   // mantém a seleção no texto
        onclick: () => fn(ta),
      }, label)));
  }

  // Enter numa lista continua a lista (Enter num item vazio encerra); Ctrl/⌘+B/I/K formatam.
  function editorKeys(ev, ta) {
    if ((ev.ctrlKey || ev.metaKey) && !ev.altKey) {
      const k = ev.key.toLowerCase();
      if (k === 'b') { ev.preventDefault(); wrap(ta, '**'); }
      else if (k === 'i') { ev.preventDefault(); wrap(ta, '*'); }
      else if (k === 'k') { ev.preventDefault(); link(ta); }
      return;
    }
    if (ev.key !== 'Enter' || ev.shiftKey || ev.isComposing || ta.selectionStart !== ta.selectionEnd) return;
    const v = ta.value, pos = ta.selectionStart;
    const start = v.lastIndexOf('\n', pos - 1) + 1;
    const line = v.slice(start, pos);
    const m = line.match(/^(\s*)([-*+]|(\d+)([.)]))\s+(\[[ xX]\]\s+)?(.*)$/);
    if (!m) return;
    ev.preventDefault();
    if (!m[6].trim() && v.slice(pos, v.indexOf('\n', pos) < 0 ? v.length : v.indexOf('\n', pos)).trim() === '') {
      ta.setSelectionRange(start, pos);            // item vazio: encerra a lista
      insertText(ta, '');
      return;
    }
    const bullet = m[3] ? `${Number(m[3]) + 1}${m[4]}` : m[2];
    insertText(ta, '\n' + m[1] + bullet + ' ' + (m[5] ? '[ ] ' : ''));
  }

  function renderView(main) {
    if (state.noteOpen && draft) renderEditor(main);
    else renderList(main);
  }

  // Apagar sem perguntar, com "desfazer" (recoloca a nota e refaz a ligação com as tarefas).
  async function removeWithUndo(id, after) {
    const copy = { ...store.get('notes', id) };
    if (!copy.id) return;
    const relinks = store.rows('entries').filter((e) => e.note_id === id).map((e) => e.id);
    await store.remove('notes', id);
    after?.();
    toast(`Nota apagada: ${copy.title || 'Sem título'}`, {
      label: 'desfazer',
      fn: async () => {
        await store.restore('notes', copy);
        if (relinks.length) await store.update('entries', relinks, { note_id: copy.id });
        if (state.view === 'notes' && !state.noteOpen) loadList();
        render();
      },
    });
  }

  return { loadList, search, open, close, flush, hasPending, renderView, noteRow, quickCreate, removeWithUndo };
}
