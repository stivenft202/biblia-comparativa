const BIBLIA = window.BIBLIA;
const ORDER = ['GEN', 'PSA', 'JHN', 'ROM'];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('bc_' + k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem('bc_' + k, JSON.stringify(v)); }
};
let book = store.get('book', 'JHN');
let chapter = store.get('chapter', 1);
let fontSize = store.get('font', 18);
let favorites = store.get('favs', []);
let notes = store.get('notes', {});
let highlights = store.get('hl', {});

const $ = (id) => document.getElementById(id);
const key = (b, c, v) => `${b} ${c}:${v}`;
const refName = (b, c, v) => `${BIBLIA[b].nombre} ${c}:${v}`;

function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.hidden = false;
  setTimeout(() => { t.hidden = true; }, 3200);
}

function chaptersOf(b) { return Object.keys(BIBLIA[b].capitulos).map(Number).sort((a, c) => a - c); }

function renderBooks() {
  $('books').innerHTML = ORDER.map((b) =>
    `<button class="book ${b === book ? 'active' : ''}" data-book="${b}">${BIBLIA[b].nombre}</button>`).join('');
  document.querySelectorAll('[data-book]').forEach((el) => el.onclick = () => {
    book = el.dataset.book; chapter = 1; savePos(); renderAll();
  });
  $('chapters').innerHTML = chaptersOf(book).map((c) =>
    `<button class="ch ${c === chapter ? 'active' : ''}" data-ch="${c}">${c}</button>`).join('');
  document.querySelectorAll('[data-ch]').forEach((el) => el.onclick = () => {
    chapter = Number(el.dataset.ch); savePos(); renderAll();
  });
  $('favorites').innerHTML = favorites.length
    ? favorites.map((f) => `<button class="fav" data-fav="${f}">⭐ ${refName(...f.split(/ (\d+):(\d+)/).filter(Boolean).length ? parseKey(f) : [])}</button>`).join('')
    : '<div style="color:var(--muted);font-size:13px">Toca un versículo para marcarlo.</div>';
  document.querySelectorAll('[data-fav]').forEach((el) => el.onclick = () => {
    const [b, c] = parseKey(el.dataset.fav); book = b; chapter = c; savePos(); renderAll();
  });
}

function parseKey(k) {
  const m = k.match(/^(\w+) (\d+):(\d+)$/);
  return [m[1], Number(m[2]), Number(m[3])];
}

function savePos() { store.set('book', book); store.set('chapter', chapter); }

function renderVerses() {
  $('refTitle').textContent = `${BIBLIA[book].nombre} ${chapter}`;
  const verses = BIBLIA[book].capitulos[chapter];
  $('verses').innerHTML = Object.keys(verses).map(Number).sort((a, b) => a - b).map((v) => {
    const k = key(book, chapter, v);
    const star = favorites.includes(k) ? ' <span class="star">⭐</span>' : '';
    const note = notes[k] ? `<div class="note">📝 ${escapeHtml(notes[k])}</div>` : '';
    return `<div class="verse ${highlights[k] || ''}" data-v="${v}" style="font-size:${fontSize}px"><span class="num">${v}</span>${escapeHtml(verses[v])}${star}</div>` +
      `<div class="compare-row" hidden>Inglés / griego / hebreo: próximamente en la versión completa.</div>` + note;
  }).join('');
  document.querySelectorAll('.verse').forEach((el) => el.onclick = (e) => openMenu(e, Number(el.dataset.v)));
  window.scrollTo(0, 0);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function openMenu(e, v) {
  const k = key(book, chapter, v);
  const text = BIBLIA[book].capitulos[chapter][v];
  const menu = $('menu');
  menu.innerHTML = `
    <b>${refName(book, chapter, v)}</b>
    <button id="mFav">${favorites.includes(k) ? 'Quitar de favoritos' : '⭐ Añadir a favoritos'}</button>
    <button id="mCopy">📋 Copiar con referencia</button>
    <button id="mSpeak">🔊 Escuchar</button>
    <button id="mCompare">🌐 Comparar debajo (próximamente)</button>
    <div class="colors">
      <button data-hl="hl1" style="background:#ffe58a"></button>
      <button data-hl="hl2" style="background:#b7e4c7"></button>
      <button data-hl="hl3" style="background:#bcd7f5"></button>
      <button data-hl="hl4" style="background:#f5c2dd"></button>
      <button data-hl="" title="Quitar resaltado">✕</button>
    </div>
    <textarea id="mNote" placeholder="Tu nota sobre este versículo…">${escapeHtml(notes[k] || '')}</textarea>
    <button id="mSaveNote">Guardar nota</button>
    <button id="mClose">Cerrar</button>`;
  menu.hidden = false;
  menu.style.left = Math.min(e.clientX, innerWidth - 260) + 'px';
  menu.style.top = Math.min(e.clientY, innerHeight - 380) + 'px';
  $('mClose').onclick = () => { menu.hidden = true; };
  $('mFav').onclick = () => {
    favorites = favorites.includes(k) ? favorites.filter((f) => f !== k) : [...favorites, k];
    store.set('favs', favorites); menu.hidden = true; renderAll();
  };
  $('mCopy').onclick = async () => {
    await navigator.clipboard.writeText(`"${text}" — ${refName(book, chapter, v)} (RVR1909)`);
    menu.hidden = true; toast('Versículo copiado con referencia.');
  };
  $('mSpeak').onclick = () => {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(`${refName(book, chapter, v)}. ${text}`);
    u.lang = 'es-ES'; speechSynthesis.speak(u); menu.hidden = true;
  };
  $('mCompare').onclick = () => {
    menu.hidden = true;
    toast('La comparación en inglés, griego y hebreo llega en la versión completa.');
  };
  menu.querySelectorAll('[data-hl]').forEach((b) => b.onclick = () => {
    if (b.dataset.hl) highlights[k] = b.dataset.hl; else delete highlights[k];
    store.set('hl', highlights); menu.hidden = true; renderVerses();
  });
  $('mSaveNote').onclick = () => {
    const val = $('mNote').value.trim();
    if (val) notes[k] = val; else delete notes[k];
    store.set('notes', notes); menu.hidden = true; renderVerses(); toast('Nota guardada.');
  };
}

document.addEventListener('click', (e) => {
  if (!$('menu').hidden && !$('menu').contains(e.target) && !e.target.closest('.verse')) $('menu').hidden = true;
});

function normalize(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

function doSearch() {
  const q = $('search').value.trim();
  if (!q) return;
  const ref = q.match(/^([a-záéíóúñ]+)\s+(\d+)(?::(\d+))?$/i);
  if (ref) {
    const code = ORDER.find((b) => normalize(BIBLIA[b].nombre).startsWith(normalize(ref[1])));
    if (code && BIBLIA[code].capitulos[ref[2]]) {
      book = code; chapter = Number(ref[2]); savePos(); renderAll();
      if (ref[3]) setTimeout(() => {
        const el = document.querySelector(`[data-v="${ref[3]}"]`);
        if (el) { el.scrollIntoView({ block: 'center' }); el.style.outline = '2px solid var(--accent)'; }
      }, 60);
      return;
    }
  }
  const needle = normalize(q);
  const results = [];
  for (const b of ORDER) for (const c of chaptersOf(b)) {
    const verses = BIBLIA[b].capitulos[c];
    for (const v of Object.keys(verses)) {
      if (normalize(verses[v]).includes(needle)) results.push([b, c, Number(v), verses[v]]);
      if (results.length >= 80) break;
    }
    if (results.length >= 80) break;
  }
  $('refTitle').textContent = `Resultados para "${q}" (${results.length})`;
  $('verses').innerHTML = results.length ? results.map(([b, c, v, t]) =>
    `<div class="result" data-go="${b}|${c}|${v}"><b>${refName(b, c, v)}</b> — ${escapeHtml(t)}</div>`).join('')
    : '<p>Sin resultados en los 4 libros del piloto.</p>';
  document.querySelectorAll('[data-go]').forEach((el) => el.onclick = () => {
    const [b, c] = el.dataset.go.split('|'); book = b; chapter = Number(c); savePos(); renderAll();
  });
}

function dailyVerse() {
  const day = Math.floor(Date.now() / 86400000);
  const flat = [];
  for (const b of ORDER) for (const c of chaptersOf(b))
    for (const v of Object.keys(BIBLIA[b].capitulos[c])) flat.push([b, c, Number(v)]);
  const [b, c, v] = flat[day % flat.length];
  $('daily').innerHTML = `<b>🌅 Versículo del día</b><br>"${escapeHtml(BIBLIA[b].capitulos[c][v])}" — <b>${refName(b, c, v)}</b>` +
    `<br><span style="color:var(--muted);font-size:13px">Plan Biblia en un año: próximamente con los 66 libros. Piloto con Génesis, Salmos, Juan y Romanos (RVR1909).</span>`;
}

function renderAll() { renderBooks(); renderVerses(); }

$('searchBtn').onclick = doSearch;
$('search').addEventListener('keydown', (e) => { if (e.key === 'Enter') doSearch(); });
$('fontUp').onclick = () => { fontSize = Math.min(30, fontSize + 1); store.set('font', fontSize); renderVerses(); };
$('fontDown').onclick = () => { fontSize = Math.max(13, fontSize - 1); store.set('font', fontSize); renderVerses(); };
$('themeBtn').onclick = () => {
  document.body.classList.toggle('light');
  store.set('theme', document.body.classList.contains('light') ? 'light' : 'dark');
};
if (store.get('theme', 'dark') === 'light') document.body.classList.add('light');
$('prevCh').onclick = () => { if (chapter > 1) { chapter--; savePos(); renderAll(); } };
$('nextCh').onclick = () => {
  if (chapter < Math.max(...chaptersOf(book))) { chapter++; savePos(); renderAll(); }
};

$('updateBtn').onclick = async () => {
  if (!window.bibliaApp) { toast('Actualizaciones disponibles en la app instalada.'); return; }
  try {
    toast('Buscando actualización…');
    const info = await window.bibliaApp.checkUpdate();
    if (!info.hasUpdate) { toast(`Ya tienes la última versión (${info.currentVersion}).`); return; }
    if (!info.asset) { toast('Hay versión nueva pero sin ZIP publicado.'); return; }
    toast(`Descargando versión ${info.latestVersion}…`);
    await window.bibliaApp.installUpdate(info);
  } catch (err) { toast(err.message); }
};
if (window.bibliaApp) {
  window.bibliaApp.getInfo().then((i) => { $('version').textContent = 'v' + i.version; });
  window.bibliaApp.onUpdateProgress((d) => toast(d.message));
}

dailyVerse();
renderAll();
