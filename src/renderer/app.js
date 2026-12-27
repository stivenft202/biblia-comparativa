const APP_VERSION = '0.4.3';
const DATA = window.BIBLIA;
const BOOKS = DATA.libros;
const VERSIONS = DATA.versiones;
const VORDER = ['rv1909', 'blm', 'kjv', 'grc', 'hbo'];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('bc_' + k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem('bc_' + k, JSON.stringify(v)); }
};
let book = store.get('book', 'JHN');
let chapter = store.get('chapter', 1);
let mainVer = store.get('mainVer', 'rv1909');
let compare = store.get('compare', ['kjv']);
let fontSize = store.get('font', 18);
let favorites = store.get('favs', []);
let notes = store.get('notes', {});
let highlights = store.get('hl', {});
let testament = BOOKS.findIndex((b)=>b.c===book) >= 39 ? 'NT' : 'OT';
let tabManual = false;

const $ = (id) => document.getElementById(id);
const bookInfo = (c) => BOOKS.find((b) => b.c === c);
const key = (b, c, v) => `${b} ${c}:${v}`;
const refName = (b, c, v) => `${bookInfo(b).es} ${c}:${v}`;
const verseText = (ver, b, c, v) => {
  const bk = VERSIONS[ver].libros[b];
  if (!bk || !bk[c - 1]) return null;
  return bk[c - 1][v - 1] || null;
};
const chaptersOf = (b) => {
  for (const ver of VORDER) {
    const bk = VERSIONS[ver].libros[b];
    if (bk) return bk.length;
  }
  return 0;
};
function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.hidden = false;
  setTimeout(() => { t.hidden = true; }, 3400);
}
function savePos() { store.set('book', book); store.set('chapter', chapter); }

// Transliteración simple griego/hebreo (pronunciación aproximada)
function translit(text, ver) {
  if (ver === 'grc') {
    const map = { α:'a',β:'b',γ:'g',δ:'d',ε:'e',ζ:'z',η:'ē',θ:'th',ι:'i',κ:'k',λ:'l',μ:'m',ν:'n',ξ:'x',ο:'o',π:'p',ρ:'r',σ:'s',ς:'s',τ:'t',υ:'y',φ:'ph',χ:'ch',ψ:'ps',ω:'ō' };
    return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/ου/g, 'ou').replace(/ει/g, 'ei').replace(/αι/g, 'ai').replace(/οι/g, 'oi')
      .split('').map((ch) => map[ch] ?? ch).join('');
  }
  if (ver === 'hbo') {
    const map = {'א':'ʾ','ב':'b','ג':'g','ד':'d','ה':'h','ו':'w','ז':'z','ח':'ḥ','ט':'ṭ','י':'y','כ':'k','ך':'k','ל':'l','מ':'m','ם':'m','נ':'n','ן':'n','ס':'s','ע':'ʿ','פ':'p','ף':'p','צ':'ṣ','ץ':'ṣ','ק':'q','ר':'r','ש':'sh','ת':'t','ְ':'e','ֱ':'e','ֲ':'a','ֳ':'o','ִ':'i','ֵ':'e','ֶ':'e','ַ':'a','ָ':'a','ֹ':'o','ֻ':'u','ּ':'','ׁ':'','ׂ':'','׃':'','־':'-'};
    return text.split('').map((ch) => map[ch] ?? (/[֑-ֽֿ׀ׅׄ]/.test(ch) ? '' : ch)).join('')
      .replace(/\s+/g, ' ').trim();
  }
  return '';
}

function renderVersionBar() {
  $('activeVersion').textContent = VERSIONS[mainVer].nombre;
  $('mainVersion').innerHTML = VORDER.map((v) =>
    `<option value="${v}" ${v === mainVer ? 'selected' : ''}>${VERSIONS[v].nombre}</option>`).join('');
  $('compareChecks').innerHTML = VORDER.filter((v) => v !== mainVer).map((v) =>
    `<label><input type="checkbox" data-cmp="${v}" ${compare.includes(v) ? 'checked' : ''}> ${VERSIONS[v].nombre}</label>`).join('');
  $('mainVersion').onchange = () => {
    mainVer = $('mainVersion').value;
    compare = compare.filter((v) => v !== mainVer);
    store.set('mainVer', mainVer); store.set('compare', compare);
    renderAll();
  };
  $('compareSummary').textContent = compare.length
    ? '→ ' + compare.map((v) => ({rv1909:'RV1909',blm:'BLM',kjv:'KJV',grc:'Griego',hbo:'Hebreo'}[v])).join(' + ') : '→ ninguna';
  document.querySelectorAll('[data-cmp]').forEach((el) => el.onchange = () => {
    if (el.checked) {
      if (compare.length >= 2) { el.checked = false; toast('Máximo 2 versiones comparadas a la vez.'); return; }
      compare.push(el.dataset.cmp);
    } else compare = compare.filter((v) => v !== el.dataset.cmp);
    store.set('compare', compare); renderVersionBar(); renderVerses();
  });
}

function renderBooks() {
  if (!tabManual) testament = BOOKS.findIndex((b) => b.c === book) >= 39 ? 'NT' : 'OT';
  $('tabOT').classList.toggle('active', testament === 'OT');
  $('tabNT').classList.toggle('active', testament === 'NT');
  const q = normalize(($('bookSearch').value || '').trim());
  const list = BOOKS.slice(testament === 'OT' ? 0 : 39, testament === 'OT' ? 39 : 66)
    .filter((b) => !q || normalize(b.es).includes(q) || normalize(b.en).includes(q));
  $('bookGrid').innerHTML = list.length ? list.map((b) =>
    `<button class="bookgrid ${b.c === book ? 'active' : ''}" data-book="${b.c}" title="${b.es}">${b.es}</button>`).join('')
    : '<div style="grid-column:1/-1;color:var(--muted);font-size:13px">Sin libros con ese nombre.</div>';
  document.querySelectorAll('[data-book]').forEach((el) => el.onclick = () => {
    book = el.dataset.book; chapter = 1; tabManual = false; savePos(); renderAll();
  });
  $('chapters').innerHTML = Array.from({ length: chaptersOf(book) }, (_, i) => i + 1).map((c) =>
    `<button class="ch ${c === chapter ? 'active' : ''}" data-ch="${c}">${c}</button>`).join('');
  document.querySelectorAll('[data-ch]').forEach((el) => el.onclick = () => {
    chapter = Number(el.dataset.ch); savePos(); renderAll();
  });
  $('favorites').innerHTML = favorites.length
    ? favorites.map((f) => { const [b, c, v] = parseKey(f);
        return `<button class="fav" data-fav="${f}">⭐ ${refName(b, c, v)}</button>`; }).join('')
    : '<div style="color:var(--muted);font-size:13px">Toca un versículo para marcarlo.</div>';
  document.querySelectorAll('[data-fav]').forEach((el) => el.onclick = () => {
    const [b, c] = parseKey(el.dataset.fav); book = b; chapter = c;
    testament = BOOKS.findIndex((x) => x.c === book) >= 39 ? 'NT' : 'OT';
    savePos(); renderAll();
  });
  renderPlan();
}
function parseKey(k) {
  const m = k.match(/^(\w+) (\d+):(\d+)$/);
  return [m[1], Number(m[2]), Number(m[3])];
}

function planDayChapters(day) {
  // 1189 capítulos repartidos parejo en 365 días (3 o 4 por día, sin días vacíos)
  const all = [];
  for (const b of BOOKS) for (let c = 1; c <= chaptersOf(b.c); c++) all.push([b.c, c]);
  const d = Math.min(365, Math.max(1, day));
  const start = Math.floor((d - 1) * all.length / 365);
  const end = Math.floor(d * all.length / 365);
  return all.slice(start, end);
}
function planToday() {
  const now = new Date();
  return Math.min(365, Math.max(1, Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000)));
}
function renderPlan() {
  const day = planToday();
  const today = planDayChapters(day);
  $('plan').innerHTML = `<div style="font-size:13px;color:var(--muted)">Día ${day} de 365</div>` +
    today.map(([b, c]) => `<button class="fav" data-plan="${b}|${c}">📖 ${bookInfo(b).es} ${c}</button>`).join('');
  document.querySelectorAll('[data-plan]').forEach((el) => el.onclick = () => {
    const [b, c] = el.dataset.plan.split('|'); book = b; chapter = Number(c); savePos(); renderAll();
  });
}

function renderVerses() {
  $('refTitle').textContent = `${bookInfo(book).es} ${chapter}`;
  const bk = VERSIONS[mainVer].libros[book];
  if (!bk || !bk[chapter - 1]) {
    $('verses').innerHTML = `<p>Este libro no está en ${VERSIONS[mainVer].nombre} ` +
      `(${mainVer === 'grc' ? 'el griego es solo Nuevo Testamento' : mainVer === 'hbo' ? 'el hebreo es solo Antiguo Testamento' : ''}). ` +
      `Cambia la versión principal arriba.</p>`;
    return;
  }
  const verses = bk[chapter - 1];
  const rtl = mainVer === 'hbo' ? ' dir="rtl" style="text-align:right"' : '';
  $('verses').innerHTML = (typeof contextCard==='function'?contextCard(book):'') + verses.map((text, i) => {
    const v = i + 1; const k = key(book, chapter, v);
    const star = favorites.includes(k) ? ' <span class="star">⭐</span>' : '';
    const note = notes[k] ? `<div class="note">📝 ${escapeHtml(notes[k])}</div>` : '';
    let html = `<div class="verse ${highlights[k] || ''}" data-v="${v}" style="font-size:${fontSize}px"${rtl}><span class="num">${v}</span>${escapeHtml(text)}${star}</div>`;
    for (const ver of compare) {
      const t = verseText(ver, book, chapter, v);
      if (!t) continue;
      const inter = (ver === 'grc' || ver === 'hbo') ? interWords(ver, book, chapter, v) : null;
      if (inter) {
        html += `<div class="inter ${ver === 'hbo' ? 'rtl' : ''}"><div class="inter-name">${VERSIONS[ver].nombre} · palabra por palabra (toca una palabra)</div><div class="inter-words">` +
          inter.map(([w, g, st]) =>
            `<span class="iw" data-word="${escapeHtml(w)}" data-gloss="${escapeHtml(g)}" data-strong="${st || ''}" data-ver="${ver}"><span class="orig">${escapeHtml(w)}</span><span class="gloss">${escapeHtml(g)}</span></span>`).join('') +
          '</div></div>';
      } else {
        html += `<div class="compare-row"><b>${VERSIONS[ver].nombre}:</b> ${diffHighlight(text,t)}</div>`;
      }
    }
    return html + note;
  }).join('');
  document.querySelectorAll('.verse').forEach((el) => el.onclick = (e) => openMenu(e, Number(el.dataset.v)));
  document.querySelectorAll('.iw').forEach((el) => el.onclick = (e) => { e.stopPropagation(); openWord(e, el.dataset); });
  window.scrollTo(0, 0);
}


// Diferencias resaltadas: marca en la versión comparada las palabras que no están en la principal
function diffHighlight(mainText, cmpText) {
  const norm=(w)=>normalize(w).replace(/[^a-z0-9ñ]/g,'');
  const mainSet=new Set(mainText.split(/\s+/).map(norm).filter(Boolean));
  return cmpText.split(/(\s+)/).map((tok)=>{
    if(!tok.trim())return tok;
    const n=norm(tok);
    return (n&&!mainSet.has(n))?`<mark class="diff">${escapeHtml(tok)}</mark>`:escapeHtml(tok);
  }).join('');
}
function interWords(ver, b, c, v) {
  const data = (window.BIBLIA.inter || {})[ver];
  const bk = data && data[b];
  const raw = bk && bk[c - 1] && bk[c - 1][v - 1];
  if (!raw) return null;
  return raw.split(' ').filter(Boolean).map((tok) => {
    const [w, g, st] = tok.split('|');
    return [w, (g || '').replace(/_/g, ' '), st || ''];
  });
}
function openWord(e, d) {
  const lex = (window.BIBLIA.lex || {})[d.strong] || {};
  const tr = lex.t || translit(d.word, d.ver);
  const gloss = d.gloss || lex.g || '';
  const sims = (lex.sim || []).map((code) => {
    const l = (window.BIBLIA.lex || {})[code];
    return l ? `<div><b>${escapeHtml(l.o || '')}</b> <i>${escapeHtml(l.t || '')}</i> — ${escapeHtml(l.g || '')}</div>` : '';
  }).join('');
  const pop = $('wordPop');
  pop.innerHTML = `<div class="wp-orig" ${d.ver === 'hbo' ? 'dir="rtl" style="text-align:right"' : ''}>${escapeHtml(d.word)}</div>
    <div class="wp-line"><i>${escapeHtml(tr)}</i> &nbsp;→&nbsp; <b>${escapeHtml(gloss)}</b></div>
    ${d.strong ? `<div class="wp-line" style="color:var(--muted);font-size:13px">Strong ${escapeHtml(d.strong)}</div>` : ''}
    ${sims ? `<div class="wp-sim"><b>Palabras similares:</b>${sims}</div>` : ''}
    <button id="wpClose">Cerrar</button>`;
  pop.hidden = false;
  pop.style.left = Math.min(e.clientX, innerWidth - 350) + 'px';
  pop.style.top = Math.min(e.clientY + 14, innerHeight - 340) + 'px';
  $('wpClose').onclick = () => { pop.hidden = true; };
}
document.addEventListener('click', (e) => {
  if (!$('wordPop').hidden && !$('wordPop').contains(e.target) && !e.target.closest('.iw')) $('wordPop').hidden = true;
});

function openMenu(e, v) {
  const k = key(book, chapter, v);
  const text = verseText(mainVer, book, chapter, v) || '';
  const menu = $('menu');
  menu.innerHTML = `
    <b>${refName(book, chapter, v)}</b>
    <button id="mFav">${favorites.includes(k) ? 'Quitar de favoritos' : '⭐ Añadir a favoritos'}</button>
    <button id="mCopy">📋 Copiar con referencia</button>
    <button id="mSpeak">🔊 Escuchar</button>
    <button id="mCross">🔗 Referencias cruzadas</button>
    <button id="mImage">🖼️ Compartir como imagen</button>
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
  menu.style.left = Math.min(e.clientX, innerWidth - 270) + 'px';
  menu.style.top = Math.min(e.clientY, innerHeight - 400) + 'px';
  $('mClose').onclick = () => { menu.hidden = true; };
  $('mFav').onclick = () => {
    favorites = favorites.includes(k) ? favorites.filter((f) => f !== k) : [...favorites, k];
    store.set('favs', favorites); menu.hidden = true; renderAll();
  };
  $('mCopy').onclick = async () => {
    await navigator.clipboard.writeText(`"${text}" — ${refName(book, chapter, v)} (${VERSIONS[mainVer].nombre})`);
    menu.hidden = true; toast('Versículo copiado con referencia.');
  };
  $('mSpeak').onclick = () => {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(`${refName(book, chapter, v)}. ${text}`);
    u.lang = mainVer === 'kjv' ? 'en-US' : 'es-ES';
    speechSynthesis.speak(u); menu.hidden = true;
  };
  $('mCross').onclick=()=>{menu.hidden=true;showCross(book,chapter,v);};
  $('mImage').onclick=()=>{menu.hidden=true;shareVerseImage(book,chapter,v);};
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
  const ref = q.match(/^([1-3]?\s?[a-záéíóúñ]+)\s+(\d+)(?::(\d+))?$/i);
  if (ref) {
    const name = normalize(ref[1].replace(/\s+/g, ' '));
    const found = BOOKS.find((b) => normalize(b.es) === name || normalize(b.es).startsWith(name) ||
      normalize(b.en) === name || normalize(b.en).startsWith(name));
    if (found && Number(ref[2]) <= chaptersOf(found.c)) {
      book = found.c; chapter = Number(ref[2]); savePos(); renderAll();
      if (ref[3]) setTimeout(() => {
        const el = document.querySelector(`[data-v="${ref[3]}"]`);
        if (el) { el.scrollIntoView({ block: 'center' }); el.style.outline = '2px solid var(--accent)'; }
      }, 80);
      return;
    }
  }
  // Buscar en TODAS las versiones (incluye griego y hebreo)
  const needle = normalize(q);
  const results = [];
  for (const ver of VORDER) {
    for (const b of BOOKS) {
      const bk = VERSIONS[ver].libros[b.c];
      if (!bk) continue;
      bk.forEach((verses, ci) => verses.forEach((t, vi) => {
        if (results.length < 100 && t && normalize(t).includes(needle))
          results.push([ver, b.c, ci + 1, vi + 1, t]);
      }));
    }
    if (results.length >= 100) break;
  }
  $('refTitle').textContent = `Resultados para "${q}" (${results.length})`;
  $('verses').innerHTML = results.length ? results.map(([ver, b, c, v, t]) =>
    `<div class="result" data-go="${b}|${c}|${v}"><b>${refName(b, c, v)}</b> · ${VERSIONS[ver].nombre} — ${escapeHtml(t)}</div>`).join('')
    : '<p>Sin resultados.</p>';
  document.querySelectorAll('[data-go]').forEach((el) => el.onclick = () => {
    const [b, c] = el.dataset.go.split('|'); book = b; chapter = Number(c); savePos(); renderAll();
  });
}

function dailyVerse() {
  const day = Math.floor(Date.now() / 86400000);
  const flat = [];
  for (const b of BOOKS) {
    const bk = VERSIONS.rv1909.libros[b.c];
    bk.forEach((verses, ci) => verses.forEach((t, vi) => flat.push([b.c, ci + 1, vi + 1])));
  }
  const [b, c, v] = flat[day % flat.length];
  const _d=$('homeDaily'); if(_d) _d.innerHTML = `<b>🌅 Versículo del día</b><br>"${escapeHtml(verseText('rv1909', b, c, v))}" — <b>${refName(b, c, v)}</b>` +
    `<br><span style="color:var(--muted);font-size:13px">66 libros · Reina-Valera 1909, Biblia Libre Mundial, King James, griego (NT) y hebreo (AT), todo sin internet.</span>`;
}

function renderAll() { renderVersionBar(); renderBooks(); renderSticky(); renderVerses(); }

$('tabOT').onclick = () => { testament = 'OT'; tabManual = true; renderBooks(); };
$('tabNT').onclick = () => { testament = 'NT'; tabManual = true; renderBooks(); };
$('bookSearch').addEventListener('input', renderBooks);
$('searchBtn').onclick = doSearch;
$('search').addEventListener('keydown', (e) => { if (e.key === 'Enter') doSearch(); });
$('fontUp').onclick = () => { fontSize = Math.min(30, fontSize + 1); store.set('font', fontSize); renderVerses(); };
$('fontDown').onclick = () => { fontSize = Math.max(13, fontSize - 1); store.set('font', fontSize); renderVerses(); };
function toggleTheme() {
  document.body.classList.toggle('light');
  store.set('theme', document.body.classList.contains('light') ? 'light' : 'dark');
  syncThemeButtons();
}
function syncThemeButtons() {
  const light = document.body.classList.contains('light');
  const label = light ? '🌙 Modo oscuro' : '☀️ Modo claro';
  const hb = document.getElementById('homeThemeBtn');
  if (hb) hb.textContent = label;
  $('themeBtn').textContent = light ? '🌙' : '☀️';
  $('themeBtn').title = light ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro';
}
$('themeBtn').onclick = toggleTheme;
if (store.get('theme', 'dark') === 'light') document.body.classList.add('light');
$('prevCh').onclick = () => {
  if (chapter > 1) { chapter--; }
  else {
    const i = BOOKS.findIndex((b) => b.c === book);
    if (i > 0) { book = BOOKS[i - 1].c; chapter = chaptersOf(book); }
  }
  testament = BOOKS.findIndex((b) => b.c === book) >= 39 ? 'NT' : 'OT'; savePos(); renderAll(); window.scrollTo(0, 0);
};
$('nextCh').onclick = () => {
  if (chapter < chaptersOf(book)) { chapter++; }
  else {
    const i = BOOKS.findIndex((b) => b.c === book);
    if (i < BOOKS.length - 1) { book = BOOKS[i + 1].c; chapter = 1; }
  }
  testament = BOOKS.findIndex((b) => b.c === book) >= 39 ? 'NT' : 'OT'; savePos(); renderAll(); window.scrollTo(0, 0);
};

// Actualizaciones: primero pregunta Instalar / Cancelar (escritorio y Android)
let pendingUpdate = null;
function versionParts(v) { return String(v).replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0); }
function isNewer(latest, current) {
  const a = versionParts(latest), b = versionParts(current);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
  }
  return false;
}
async function checkAndroidUpdate() {
  let release;
  try {
    const res = await fetch('https://api.github.com/repos/stivenft202/biblia-comparativa/releases/latest', { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) throw new Error('http ' + res.status);
    release = await res.json();
  } catch (err) {
    toast('Sin internet: no se pudo buscar actualización. Revisa tu conexión e inténtalo de nuevo.');
    return;
  }
  const latest = String(release.tag_name || '').replace(/^v/, '');
  if (!latest || !isNewer(latest, APP_VERSION)) { toast(`Ya tienes la última versión (v${APP_VERSION}).`); return; }
  const asset = (release.assets || []).find((a) => a.name === 'BibliaComparativa-android.apk');
  if (!asset) { toast(`Hay una versión nueva (v${latest}) pero el APK aún no está publicado.`); return; }
  pendingUpdate = { android: true, latestVersion: latest, currentVersion: APP_VERSION, downloadUrl: asset.browser_download_url };
  $('updateInfo').textContent = `Hay una versión nueva: v${latest} (tienes la v${APP_VERSION}). ¿Quieres instalarla ahora? Se descargará el APK para instalarlo encima.`;
  $('updateNotes').textContent = release.body || '';
  $('updateDialog').hidden = false;
}
async function onUpdateClick() {
  if (!window.bibliaApp) { toast('Buscando actualización…'); await checkAndroidUpdate(); return; }
  try {
    toast('Buscando actualización…');
    const info = await window.bibliaApp.checkUpdate();
    if (!info.hasUpdate) { toast(`Ya tienes la última versión (v${info.currentVersion}).`); return; }
    if (!info.asset) { toast('Hay versión nueva pero sin ZIP publicado.'); return; }
    pendingUpdate = info;
    $('updateInfo').textContent = `Hay una versión nueva: v${info.latestVersion} (tienes la v${info.currentVersion}). ¿Quieres instalarla ahora?`;
    $('updateNotes').textContent = info.notes || '';
    $('updateDialog').hidden = false;
  } catch (err) { toast(err.message); }
}
$('updateBtn').onclick = onUpdateClick;
$('updateBtnMobile').onclick = onUpdateClick;
$('updateLater').onclick = () => { $('updateDialog').hidden = true; pendingUpdate = null; };
$('updateInstall').onclick = async () => {
  if (!pendingUpdate) return;
  const info = pendingUpdate;
  $('updateDialog').hidden = true;
  pendingUpdate = null;
  if (info.android) {
    toast(`Descargando la versión ${info.latestVersion}… Al terminar, toca el APK para instalarlo.`);
    window.location.href = info.downloadUrl;
    return;
  }
  try {
    toast(`Descargando versión ${info.latestVersion}…`);
    await window.bibliaApp.installUpdate(info);
  } catch (err) { toast(err.message); }
};
if (window.bibliaApp) {
  window.bibliaApp.getInfo().then((i) => { $('version').textContent = 'v' + i.version; });
  window.bibliaApp.onUpdateProgress((d) => toast(d.message));
} else {
  // Android (Capacitor): botón ACTUALIZACIONES visible; consulta GitHub y descarga el APK.
  $('version').textContent = 'Android v' + APP_VERSION;
}


// v0.2.4 barra fija: libro actual + capítulos deslizable (marquesina)
function renderSticky() {
  const bi = BOOKS.findIndex((b) => b.c === book);
  $('prevCh').disabled = bi === 0 && chapter === 1;
  $('nextCh').disabled = bi === BOOKS.length - 1 && chapter === chaptersOf(book);
  $('currentRef').textContent = `${bookInfo(book).es} ${chapter}`;
  $('chapterStrip').innerHTML = Array.from({ length: chaptersOf(book) }, (_, i) => i + 1).map((c) =>
    `<button class="ch ${c === chapter ? 'active' : ''}" data-strip="${c}">${c}</button>`).join('');
  document.querySelectorAll('[data-strip]').forEach((el) => el.onclick = () => {
    chapter = Number(el.dataset.strip); savePos(); renderAll();
  });
  const act = document.querySelector('#chapterStrip .ch.active');
  if (act) { const strip = $('chapterStrip'); strip.scrollLeft = Math.max(0, act.offsetLeft - strip.offsetLeft - strip.clientWidth / 2 + act.clientWidth / 2); }
}

// v0.2.4 selector: libro (pestañas AT/NT) -> capítulo -> versículo
let pickerStep = 'books', pickerBook = null, pickerChapter = null, pickerTestament = 'NT';
function versesOf(b, c) {
  for (const ver of ['rv1909', 'blm', 'kjv', 'grc', 'hbo']) {
    const bk = VERSIONS[ver].libros[b];
    if (bk && bk[c - 1]) return bk[c - 1].length;
  }
  return 0;
}
function openPicker() {
  pickerStep = 'books'; pickerBook = null; pickerChapter = null;
  pickerTestament = BOOKS.findIndex((b) => b.c === book) >= 39 ? 'NT' : 'OT';
  $('pickerSearch').value = '';
  $('picker').hidden = false;
  renderPicker();
}
function renderPicker() {
  $('pTabOT').classList.toggle('active', pickerTestament === 'OT');
  $('pTabNT').classList.toggle('active', pickerTestament === 'NT');
  $('pickerTabs').style.display = pickerStep === 'books' ? '' : 'none';
  $('pickerSearch').style.display = pickerStep === 'books' ? '' : 'none';
  $('pickerBack').hidden = pickerStep === 'books';
  const body = $('pickerBody');
  if (pickerStep === 'books') {
    $('pickerTitle').textContent = 'Elige un libro';
    const q = normalize(($('pickerSearch').value || '').trim());
    const list = BOOKS.slice(pickerTestament === 'OT' ? 0 : 39, pickerTestament === 'OT' ? 39 : 66)
      .filter((b) => !q || normalize(b.es).includes(q) || normalize(b.en).includes(q));
    body.innerHTML = '<div class="picker-books">' + (list.length ? list.map((b) =>
      `<button class="${b.c === book ? 'active' : ''}" data-pbook="${b.c}">${b.es}</button>`).join('')
      : '<div style="color:var(--muted)">Sin libros con ese nombre.</div>') + '</div>';
    body.querySelectorAll('[data-pbook]').forEach((el) => el.onclick = () => {
      pickerBook = el.dataset.pbook; pickerStep = 'chapters'; renderPicker();
    });
  } else if (pickerStep === 'chapters') {
    $('pickerTitle').textContent = `${bookInfo(pickerBook).es} · elige capítulo`;
    body.innerHTML = '<div class="picker-nums">' +
      Array.from({ length: chaptersOf(pickerBook) }, (_, i) => i + 1).map((c) =>
        `<button class="${pickerBook === book && c === chapter ? 'active' : ''}" data-pch="${c}">${c}</button>`).join('') + '</div>';
    body.querySelectorAll('[data-pch]').forEach((el) => el.onclick = () => {
      pickerChapter = Number(el.dataset.pch); pickerStep = 'verses'; renderPicker();
    });
  } else {
    $('pickerTitle').textContent = `${bookInfo(pickerBook).es} ${pickerChapter} · elige versículo`;
    body.innerHTML = '<div class="picker-nums">' +
      Array.from({ length: versesOf(pickerBook, pickerChapter) }, (_, i) => i + 1).map((v) =>
        `<button data-pv="${v}">${v}</button>`).join('') + '</div>';
    body.querySelectorAll('[data-pv]').forEach((el) => el.onclick = () => {
      book = pickerBook; chapter = pickerChapter;
      testament = BOOKS.findIndex((b) => b.c === book) >= 39 ? 'NT' : 'OT'; tabManual = false;
      savePos(); $('picker').hidden = true; renderAll();
      const v = el.dataset.pv;
      setTimeout(() => {
        const target = document.querySelector(`.verse[data-v="${v}"]`);
        if (target) { target.scrollIntoView({ block: 'center' }); target.style.outline = '3px solid var(--accent)'; }
      }, 80);
    });
  }
  document.querySelector('.picker-card').scrollTop = 0;
}
$('booksBtn').onclick = openPicker;
$('compareBtn').onclick = () => { renderVersionBar(); $('compareDialog').hidden = false; };
$('compareClose').onclick = () => { $('compareDialog').hidden = true; };
$('compareDialog').addEventListener('click', (e) => { if (e.target === $('compareDialog')) $('compareDialog').hidden = true; });
$('pickerClose').onclick = () => { $('picker').hidden = true; };
$('picker').addEventListener('click', (e) => { if (e.target === $('picker')) $('picker').hidden = true; });
$('pickerBack').onclick = () => {
  pickerStep = pickerStep === 'verses' ? 'chapters' : 'books'; renderPicker();
};
$('pTabOT').onclick = () => { pickerTestament = 'OT'; renderPicker(); };
$('pTabNT').onclick = () => { pickerTestament = 'NT'; renderPicker(); };
$('pickerSearch').addEventListener('input', renderPicker);

dailyVerse();
renderAll();
