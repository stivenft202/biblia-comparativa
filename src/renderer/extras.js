// v0.3.0 Menú principal + funciones nuevas (formulario de Esteban)
function showView(name){
  $('homeView').hidden = name!=='home';
  $('lecturaView').hidden = name!=='lectura';
  $('extraView').hidden = name!=='extra';
  window.scrollTo(0,0);
}
function goRef(b,c,v){
  book=b; chapter=c; testament=BOOKS.findIndex(x=>x.c===book)>=39?'NT':'OT'; tabManual=false;
  savePos(); showView('lectura'); renderAll();
  if(v) setTimeout(()=>{const el=document.querySelector(`.verse[data-v="${v}"]`);
    if(el){el.scrollIntoView({block:'center'});el.style.outline='3px solid var(--accent)';}},80);
}
function extraScreen(title,html){
  showView('extra');
  $('extraView').innerHTML=`<div class="extra-head"><button id="extraBack">← Menú</button><h1>${title}</h1></div><div class="extra-body">${html}</div>`;
  $('extraBack').onclick=()=>{renderHome();showView('home');};
}
const MENU=[
 ['▶️','Continuar leyendo',()=>goRef(book,chapter)],
 ['📖','Leer',()=>{showView('lectura');renderAll();openPicker();}],
 ['⚖️','Comparar',()=>{showView('lectura');renderAll();renderVersionBar();$('compareDialog').hidden=false;}],
 ['🔎','Buscar',()=>{showView('lectura');renderAll();$('search').focus();}],
 ['📚','Concordancia',showConcordance],
 ['📅','Plan Biblia en un año',showPlan],
 ['⭐','Favoritos',showFavorites],
 ['📝','Notas',showNotes],
 ['🗺️','Mapas bíblicos',showMaps],
 ['🔊','Audio: escuchar capítulo',showAudio],
 ['🙏','Devocional diario',showDevotional],
 ['❓','Quiz bíblico',showQuiz],
 ['⏳','Línea de tiempo',showTimeline],
 ['⏰','Recordatorio diario',showReminder],
 ['🕊️','Armonía de los Evangelios',showHarmony],
 ['🌳','Genealogías',showGenealogy],
 ['🧭','Viajes de Pablo',showPaulTrips],
 ['🗓️','Lectura cronológica',showChrono],
 ['💾','Exportar estudio y respaldo',showExport],
 ['⟳','ACTUALIZACIONES',onUpdateClick],
];
function renderHome(){
  $('homeView').innerHTML=`
   <div class="home-topbar"><button id="homeThemeBtn" class="theme-toggle" title="Cambiar entre modo oscuro y claro"></button></div>
   <div class="home-hero"><div class="home-logo">📖</div><h1>Biblia Comparativa</h1>
   <p>Español · Inglés · Griego · Hebreo — todo sin internet</p></div>
   <div id="homeDaily"></div>
   <nav class="home-menu">${MENU.map(([i,t],idx)=>
     `<button class="home-btn ${idx===0?'primary':''}" data-menu="${idx}"><span class="home-ico">${i}</span><span>${t}${idx===0?` <small>(${bookInfo(book).es} ${chapter})</small>`:''}</span><span class="home-arrow">›</span></button>`).join('')}
   </nav>`;
  document.querySelectorAll('[data-menu]').forEach(el=>el.onclick=()=>MENU[Number(el.dataset.menu)][2]());
  $('homeThemeBtn').onclick=toggleTheme;
  syncThemeButtons();
  dailyVerse();
}
$('homeBtn').onclick=()=>{renderHome();showView('home');};

// Concordancia: todos los versículos con la palabra (versión principal si es español/inglés, si no RV1909)
function showConcordance(){
  extraScreen('📚 Concordancia',`
   <div class="searchbar"><input id="concQ" type="text" placeholder="Palabra exacta, ej. amor">
   <button id="concBtn">Buscar</button></div><div id="concOut"><p class="muted">Busca una palabra y verás todos los versículos donde aparece, con el conteo total.</p></div>`);
  const run=()=>{
    const q=$('concQ').value.trim(); if(!q)return;
    const ver=['rv1909','blm','kjv'].includes(mainVer)?mainVer:'rv1909';
    const needle=' '+normalize(q)+' '; const res=[]; let total=0;
    for(const b of BOOKS){const bk=VERSIONS[ver].libros[b.c]; if(!bk)continue;
      bk.forEach((verses,ci)=>verses.forEach((t,vi)=>{
        if(t && (' '+normalize(t).replace(/[^a-z0-9ñ ]/g,' ')+' ').includes(needle)){
          total++; if(res.length<300)res.push([b.c,ci+1,vi+1,t]);}}));}
    $('concOut').innerHTML=`<p><b>«${escapeHtml(q)}»</b> aparece en <b>${total}</b> versículos (${VERSIONS[ver].nombre})${total>300?', mostrando los primeros 300':''}.</p>`+
      res.map(([b,c,v,t])=>`<div class="result" data-go="${b}|${c}|${v}"><b>${refName(b,c,v)}</b> — ${escapeHtml(t)}</div>`).join('');
    document.querySelectorAll('#concOut [data-go]').forEach(el=>el.onclick=()=>{
      const[b,c,v]=el.dataset.go.split('|');goRef(b,Number(c),Number(v));});
  };
  $('concBtn').onclick=run;
  $('concQ').addEventListener('keydown',e=>{if(e.key==='Enter')run();});
  $('concQ').focus();
}

// Referencias cruzadas (OpenBible.info, CC BY)
function showCross(b,c,v){
  const list=(window.BIBLIA.cruces||{})[key(b,c,v)]||[];
  const ver=['rv1909','blm'].includes(mainVer)?mainVer:'rv1909';
  extraScreen('🔗 Referencias cruzadas',`<h2>${refName(b,c,v)}</h2>
   <p class="verse-static">${escapeHtml(verseText(ver,b,c,v)||'')}</p>`+
   (list.length?list.map(k=>{const[bb,cc,vv]=parseKey(k);
     return `<div class="result" data-go="${bb}|${cc}|${vv}"><b>${refName(bb,cc,vv)}</b> — ${escapeHtml(verseText(ver,bb,cc,vv)||'')}</div>`;}).join('')
    :'<p class="muted">Este versículo no tiene referencias cruzadas registradas.</p>')+
   `<p class="muted" style="font-size:12px">Datos: OpenBible.info (CC BY).</p>`);
  document.querySelectorAll('#extraView [data-go]').forEach(el=>el.onclick=()=>{
    const[bb,cc,vv]=el.dataset.go.split('|');goRef(bb,Number(cc),Number(vv));});
}

function showPlan(dayArg){
  const todayNum=planToday();
  const day=Math.min(365,Math.max(1,dayArg||todayNum));
  const chapters=planDayChapters(day);
  const done=store.get('planDone',{});
  const doneCount=Object.keys(done).filter(k=>done[k]).length;
  extraScreen('📅 Plan Biblia en un año',`
   <p style="font-size:18px">Día <b>${day}</b> de 365${day===todayNum?' · <b>Lectura de hoy</b>':''}</p>
   <p class="muted">Toda la Biblia en un año: ${chapters.length} capítulos ${day===todayNum?'para hoy':'ese día'}. Toca uno para leerlo. Llevas <b>${doneCount}</b> de 365 días marcados como leídos.</p>
   <div style="display:flex;flex-direction:column;gap:10px">
   ${chapters.map(([b,c])=>`<button class="home-btn" data-go="${b}|${c}"><span class="home-ico">📖</span><span>${bookInfo(b).es} ${c}</span><span class="home-arrow">›</span></button>`).join('')}
   </div>
   <label class="plan-done"><input type="checkbox" id="planDoneChk" ${done[day]?'checked':''}> Marcar el día ${day} como leído</label>
   <div class="plan-nav">
     <button id="planPrev" ${day<=1?'disabled':''}>← Día anterior</button>
     ${day!==todayNum?'<button id="planTodayBtn">Ir a hoy</button>':''}
     <button id="planNext" ${day>=365?'disabled':''}>Día siguiente →</button>
   </div>`);
  document.querySelectorAll('#extraView [data-go]').forEach(el=>el.onclick=()=>{
    const[b,c]=el.dataset.go.split('|');goRef(b,Number(c));});
  $('planDoneChk').onchange=e=>{
    const d=store.get('planDone',{}); d[day]=e.target.checked; store.set('planDone',d);
    toast(e.target.checked?`Día ${day} marcado como leído. ¡Bien!`:`Día ${day} desmarcado.`);
    showPlan(day);
  };
  if($('planPrev'))$('planPrev').onclick=()=>showPlan(day-1);
  if($('planNext'))$('planNext').onclick=()=>showPlan(day+1);
  if($('planTodayBtn'))$('planTodayBtn').onclick=()=>showPlan(todayNum);
}
function showFavorites(){
  extraScreen('⭐ Favoritos', favorites.length? favorites.map(f=>{const[b,c,v]=parseKey(f);
    return `<div class="result" data-go="${b}|${c}|${v}"><b>${refName(b,c,v)}</b> — ${escapeHtml(verseText('rv1909',b,c,v)||'')}</div>`;}).join('')
    :'<p class="muted">Aún no tienes favoritos. Toca un versículo al leer y elige ⭐.</p>');
  document.querySelectorAll('#extraView [data-go]').forEach(el=>el.onclick=()=>{
    const[b,c,v]=el.dataset.go.split('|');goRef(b,Number(c),Number(v));});
}
function showNotes(){
  const ks=Object.keys(notes);
  extraScreen('📝 Notas', ks.length? ks.map(k=>{const[b,c,v]=parseKey(k);
    return `<div class="result" data-go="${b}|${c}|${v}"><b>${refName(b,c,v)}</b><br>${escapeHtml(notes[k])}</div>`;}).join('')
    :'<p class="muted">Aún no tienes notas. Toca un versículo al leer y escribe tu nota.</p>');
  document.querySelectorAll('#extraView [data-go]').forEach(el=>el.onclick=()=>{
    const[b,c,v]=el.dataset.go.split('|');goRef(b,Number(c),Number(v));});
}

// Mapas: mapa esquemático propio (sin descargar) con lugares y versículos
const PLACES=[
 ['Jerusalén',46,56,'2SA 5:7','Capital de David; templo de Salomón.'],
 ['Belén',44,63,'MIC 5:2','Nacimiento de Jesús.'],
 ['Nazaret',42,34,'LUK 1:26','Anunciación y niñez de Jesús.'],
 ['Mar de Galilea',56,28,'MAT 4:18','Jesús llama a los pescadores.'],
 ['Río Jordán',62,44,'JOS 3:17','Israel cruza a la tierra prometida.'],
 ['Jericó',58,54,'JOS 6:20','Caen los muros.'],
 ['Hebrón',42,72,'GEN 23:2','Tumba de Sara y los patriarcas.'],
 ['Samaria',40,43,'JHN 4:7','Jesús y la samaritana.'],
 ['Cesarea',30,38,'ACT 10:1','Cornelio, primer gentil convertido.'],
 ['Damasco',72,14,'ACT 9:3','Conversión de Pablo.'],
 ['Monte Sinaí',22,92,'EXO 19:20','Los Diez Mandamientos.'],
 ['Mar Muerto',60,70,'GEN 19:24','Sodoma y Gomorra.'],
 ['Babilonia',90,30,'DAN 1:1','Exilio de Judá.'],
 ['Nínive',84,8,'JON 3:3','Jonás predica y la ciudad se arrepiente.'],
];
function showMaps(){
  extraScreen('🗺️ Mapas bíblicos',`
   <p class="muted">Mapa esquemático de las tierras bíblicas. Toca un lugar para ver su versículo. Pellizca con dos dedos para acercar y arrastra para moverte.</p>
   <div class="map-box"><svg viewBox="0 0 100 100" preserveAspectRatio="none">
     <path d="M0,0 H38 Q34,30 40,48 Q44,70 34,100 H0 Z" fill="rgba(29,78,137,.35)"/>
     <path d="M52,26 Q58,40 56,58 Q58,72 54,84" stroke="rgba(29,78,137,.8)" fill="none" stroke-width="1.6"/>
     <ellipse cx="56" cy="70" rx="3" ry="7" fill="rgba(29,78,137,.55)"/>
     <ellipse cx="56" cy="31" rx="4" ry="3" fill="rgba(29,78,137,.55)"/>
     <text x="8" y="55" font-size="5" fill="currentColor" opacity=".7">Mar Mediterráneo</text>
   </svg>
   ${PLACES.map(([n,x,y],i)=>`<button class="map-dot" style="left:${x}%;top:${y}%" data-place="${i}" title="${n}">📍<span>${n}</span></button>`).join('')}
   </div><div id="placeInfo"></div>
   ${PLACES.map(([n,,,ref,desc],i)=>`<div class="result" data-place2="${i}"><b>📍 ${n}</b> — ${desc}</div>`).join('')}`);
  const pick=i=>{const[n,,,ref,desc]=PLACES[i];const[b,cv]=ref.split(' ');const[c,v]=cv.split(':');
    $('placeInfo').innerHTML=`<div class="daily-card"><b>📍 ${n}</b><br>${desc}<br>
     <i>"${escapeHtml(verseText('rv1909',b,Number(c),Number(v))||'')}" — ${refName(b,Number(c),Number(v))}</i><br>
     <button class="update" id="placeGo">Leer ${refName(b,Number(c),Number(v))}</button></div>`;
    $('placeGo').onclick=()=>goRef(b,Number(c),Number(v));
    $('placeInfo').scrollIntoView({behavior:'smooth',block:'center'});};
  document.querySelectorAll('[data-place]').forEach(el=>el.onclick=()=>pick(Number(el.dataset.place)));
  document.querySelectorAll('[data-place2]').forEach(el=>el.onclick=()=>pick(Number(el.dataset.place2)));
  makeZoomable(document.querySelector('#extraView .map-box'));
}

// Audio: lectura del capítulo. En Android (WebView) NO existe speechSynthesis,
// por eso se usa el plugin nativo TextToSpeech de Capacitor; en web/Windows, speechSynthesis.
let audioOn=false, audioPaused=false, audioIdx=0, audioRate=1, audioVerses=[];
function nativeTTS(){return (window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.TextToSpeech)||null;}
function showAudio(){
  extraScreen('🔊 Audio',`<p>Escucha <b>${bookInfo(book).es} ${chapter}</b> completo con la voz del sistema, versículo por versículo y resaltado en pantalla.</p>
   <label>Velocidad <select id="audioRate"><option value="0.85">Lenta</option><option value="1" selected>Normal</option><option value="1.2">Rápida</option></select></label>
   <div class="dialog-buttons" style="justify-content:flex-start">
     <button class="update" id="audioPlay">▶️ Escuchar capítulo</button>
     <button id="audioStop">⏹ Detener</button></div>
   <p class="muted" style="font-size:13px">Usa la voz de tu celular o computador. Al reproducir verás controles de pausa y detener sobre la lectura.</p>`);
  $('audioPlay').onclick=()=>{const rate=Number($('audioRate').value);showView('lectura');renderAll();speakChapter(rate);};
  $('audioStop').onclick=stopAudio;
}
function audioBar(show){
  let bar=document.getElementById('audioBar');
  if(!show){if(bar)bar.remove();return;}
  if(!bar){bar=document.createElement('div');bar.id='audioBar';bar.className='audio-bar';document.body.appendChild(bar);}
  bar.innerHTML=`<span>🔊 ${bookInfo(book).es} ${chapter} · v.${audioIdx+1}</span>
    <button id="audioPauseBtn">${audioPaused?'▶️ Seguir':'⏸ Pausar'}</button>
    <button id="audioStopBtn">⏹ Detener</button>`;
  document.getElementById('audioPauseBtn').onclick=togglePauseAudio;
  document.getElementById('audioStopBtn').onclick=stopAudio;
}
function highlightVerse(i){
  document.querySelectorAll('.verse.audio-now').forEach(e=>e.classList.remove('audio-now'));
  const el=document.querySelector(`.verse[data-v="${i+1}"]`);
  if(el){el.classList.add('audio-now');el.scrollIntoView({block:'center'});}
}
function stopAudio(){
  audioOn=false;audioPaused=false;
  const tts=nativeTTS(); if(tts&&tts.stop)tts.stop().catch(()=>{});
  if(window.speechSynthesis)speechSynthesis.cancel();
  document.querySelectorAll('.verse.audio-now').forEach(e=>e.classList.remove('audio-now'));
  audioBar(false);
}
function togglePauseAudio(){
  if(!audioOn)return;
  const tts=nativeTTS();
  if(audioPaused){audioPaused=false;audioBar(true);
    if(tts)speakNativeFrom(audioIdx); else speechSynthesis.resume();
  }else{audioPaused=true;audioBar(true);
    if(tts){tts.stop().catch(()=>{});} else speechSynthesis.pause();
  }
}
async function speakNativeFrom(i){
  const tts=nativeTTS(); audioIdx=i;
  while(audioOn&&!audioPaused&&audioIdx<audioVerses.length){
    highlightVerse(audioIdx);audioBar(true);
    try{
      await tts.speak({text:audioVerses[audioIdx],lang:mainVer==='kjv'?'en-US':'es-ES',rate:audioRate,pitch:1,volume:1});
    }catch(e){
      if(audioOn&&!audioPaused){toast('No se pudo reproducir la voz. Revisa que tu celular tenga voz en español instalada (Ajustes > Voz).');stopAudio();}
      return;
    }
    if(audioPaused)return; // pausa: se retoma desde el mismo versículo
    audioIdx++;
  }
  if(audioOn&&!audioPaused){toast('Capítulo terminado.');stopAudio();}
}
function speakWebFrom(i){
  audioIdx=i;
  const next=()=>{
    if(!audioOn||audioIdx>=audioVerses.length){if(audioOn)toast('Capítulo terminado.');stopAudio();return;}
    highlightVerse(audioIdx);audioBar(true);
    const u=new SpeechSynthesisUtterance(audioVerses[audioIdx]);
    u.lang=mainVer==='kjv'?'en-US':'es-ES';u.rate=audioRate;
    const voices=speechSynthesis.getVoices();
    const v=voices.find(x=>x.lang&&x.lang.toLowerCase().startsWith(u.lang.slice(0,2)));
    if(v)u.voice=v;
    u.onend=()=>{if(audioOn&&!audioPaused){audioIdx++;next();}};
    u.onerror=e=>{if(audioOn&&e.error!=='interrupted'&&e.error!=='canceled'){toast('La voz se interrumpió: '+e.error);stopAudio();}};
    speechSynthesis.speak(u);
  };
  next();
}
function speakChapter(rate){
  stopAudio();
  const bk=VERSIONS[mainVer].libros[book];
  if(!bk||!bk[chapter-1]){toast('Este capítulo no está en la versión elegida.');return;}
  audioVerses=bk[chapter-1];audioRate=rate||1;audioOn=true;audioPaused=false;audioIdx=0;
  const tts=nativeTTS();
  if(tts){toast(`Escuchando ${bookInfo(book).es} ${chapter}…`);speakNativeFrom(0);return;}
  if(!window.speechSynthesis){toast('Este dispositivo no tiene voz de lectura disponible.');audioOn=false;return;}
  const start=()=>{
    const voices=speechSynthesis.getVoices();
    if(!voices.length){toast('No hay voces instaladas en este dispositivo para leer en voz alta.');audioOn=false;return;}
    toast(`Escuchando ${bookInfo(book).es} ${chapter}…`);speakWebFrom(0);
  };
  if(speechSynthesis.getVoices().length)start();
  else{speechSynthesis.onvoiceschanged=()=>{speechSynthesis.onvoiceschanged=null;start();};
       setTimeout(()=>{if(audioOn&&!speechSynthesis.speaking)start();},800);}
}

// Compartir versículo como imagen (canvas, sin descargar nada)
function shareVerseImage(b,c,v){
  const text=verseText(mainVer,b,c,v)||''; const ref=refName(b,c,v);
  const cv=document.createElement('canvas'); cv.width=1080; cv.height=1080;
  const x=cv.getContext('2d');
  const g=x.createLinearGradient(0,0,1080,1080); g.addColorStop(0,'#1D4E89'); g.addColorStop(1,'#0d2c50');
  x.fillStyle=g; x.fillRect(0,0,1080,1080);
  x.fillStyle='#ffffff'; x.textAlign='center';
  x.font='90px serif'; x.fillText('📖',540,190);
  x.font='italic 54px Georgia,serif';
  const words=('“'+text+'”').split(' '); const lines=[]; let line='';
  for(const w of words){ if(x.measureText(line+' '+w).width>880){lines.push(line);line=w;} else line=line?line+' '+w:w; }
  lines.push(line);
  let y=540-(lines.length-1)*38;
  for(const l of lines){x.fillText(l,540,y);y+=76;}
  x.font='bold 48px Arial'; x.fillText(ref,540,y+50);
  x.font='34px Arial'; x.globalAlpha=.85; x.fillText(VERSIONS[mainVer].nombre+' · Biblia Comparativa',540,990);
  cv.toBlob(async blob=>{
    const file=new File([blob],'versiculo.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      try{await navigator.share({files:[file],title:ref});return;}catch(e){/* sigue a descarga */}
    }
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='versiculo-'+ref.replace(/[^a-z0-9]+/gi,'-')+'.png';
    a.click(); toast('Imagen del versículo descargada.');
  },'image/png');
}

// Devocional diario corto (contenido propio, rota por día)
const DEVOCIONALS=[
 ['PSA',23,1,'Dios es tu pastor: hoy no caminas solo; Él provee y guía.'],
 ['PHP',4,13,'Tu fuerza de hoy no depende de ti: Cristo te fortalece.'],
 ['JOS',1,9,'Sé valiente: Dios va contigo a dondequiera que vayas.'],
 ['ISA',41,10,'No temas: la mano de Dios te sostiene en medio de la prueba.'],
 ['PRO',3,5,'Confía en Dios más que en tu propio entendimiento.'],
 ['MAT',11,28,'Jesús invita a los cansados: ven a Él y halla descanso.'],
 ['ROM',8,28,'Dios obra en todo, incluso en lo que hoy no entiendes.'],
 ['PSA',46,1,'Dios es refugio y fortaleza, auxilio presente en la angustia.'],
 ['JHN',14,27,'La paz de Cristo no depende de las circunstancias.'],
 ['LAM',3,22,'Sus misericordias son nuevas cada mañana: hoy es un nuevo comienzo.'],
 ['HEB',11,1,'La fe ve lo que aún no se ve y se aferra a la promesa.'],
 ['GAL',5,22,'El fruto del Espíritu se cultiva caminando con Él cada día.'],
 ['1CO',13,4,'El amor verdadero es paciente y bondadoso: practícalo hoy.'],
 ['PSA',119,105,'La Palabra es lámpara: da luz para el paso de hoy.'],
 ['MIC',6,8,'Dios pide justicia, misericordia y humildad.'],
 ['MAT',6,33,'Busca primero el reino de Dios y lo demás vendrá.'],
 ['ROM',12,2,'Renueva tu mente con la Palabra y discierne la voluntad de Dios.'],
 ['ISA',40,31,'Los que esperan en Dios renuevan sus fuerzas como águilas.'],
 ['JHN',15,5,'Permanecer en Cristo es la clave de una vida fructífera.'],
 ['PSA',37,5,'Encomienda a Dios tu camino y Él hará.'],
 ['EPH',2,8,'La salvación es gracia: un regalo, no un salario.'],
 ['COL',3,23,'Trabaja de corazón, como para el Señor.'],
 ['PSA',1,1,'Dichoso el que se deleita en la ley de Dios día y noche.'],
 ['MAT',5,9,'Bienaventurados los pacificadores: siembra paz hoy.'],
 ['2TI',1,7,'Dios no te dio espíritu de cobardía, sino de poder y amor.'],
 ['PSA',90,12,'Enséñanos a contar nuestros días con sabiduría.'],
 ['JAS',1,5,'Si te falta sabiduría, pídela a Dios: Él da abundantemente.'],
 ['ROM',15,13,'El Dios de esperanza te llene de gozo y paz.'],
 ['PSA',139,14,'Eres obra maravillosa de Dios: fuiste creado con propósito.'],
 ['LUK',15,7,'Hay gozo en el cielo por un pecador que se arrepiente.'],
 ['REV',21,4,'Dios enjugará toda lágrima: la historia termina en esperanza.'],
];
function showDevotional(dayArg){
  const now=new Date();
  const todayNum=Math.min(365,Math.max(1,Math.floor((now-new Date(now.getFullYear(),0,0))/86400000)));
  const day=Math.min(365,Math.max(1,dayArg||todayNum));
  const list=(window.DEVOCIONALES&&window.DEVOCIONALES.length)?window.DEVOCIONALES:DEVOCIONALS.map(([b,c,v,t])=>[b,c,v,'Devocional',t]);
  const[b,c,v,titulo,txt]=list[(day-1)%list.length];
  const fecha=new Date(now.getFullYear(),0,day).toLocaleDateString('es',{day:'numeric',month:'long'});
  extraScreen('🙏 Devocional diario',`<div class="daily-card">
   <p class="muted" style="margin:0 0 6px">Día ${day} de 365 · ${fecha}${day===todayNum?' · hoy':''}</p>
   <h2 style="margin:0 0 8px">${escapeHtml(titulo)}</h2>
   <p style="font-size:19px;line-height:1.7"><i>"${escapeHtml(verseText('rv1909',b,c,v)||'')}"</i><br><b>— ${refName(b,c,v)}</b></p>
   <p style="font-size:17px;line-height:1.75">${escapeHtml(txt)}</p>
   <p class="muted" style="font-size:13px">— Charles Spurgeon, <i>La chequera del banco de la fe</i> (1888), traducción propia de la app desde el original en dominio público (CCEL). Versículo: Reina-Valera 1909.</p>
   <button class="update" id="devGo">Leer el pasaje</button>
   <button id="devImg">🖼️ Compartir como imagen</button></div>
   <div class="plan-nav">
     <button id="devPrev" ${day<=1?'disabled':''}>← Día anterior</button>
     ${day!==todayNum?'<button id="devToday">Ir a hoy</button>':''}
     <button id="devNext" ${day>=365?'disabled':''}>Día siguiente →</button>
   </div>`);
  $('devGo').onclick=()=>goRef(b,c,v);
  $('devImg').onclick=()=>shareVerseImage(b,c,v);
  if($('devPrev'))$('devPrev').onclick=()=>showDevotional(day-1);
  if($('devNext'))$('devNext').onclick=()=>showDevotional(day+1);
  if($('devToday'))$('devToday').onclick=()=>showDevotional(todayNum);
}

// Quiz bíblico (contenido propio)
const QUIZ=[
 ['¿Quién construyó el arca?',['Noé','Abraham','Moisés','David'],0,'GEN',6,14],
 ['¿Cuántos días tardó Dios en crear todo según Génesis 1?',['3','6','7','40'],1,'GEN',1,31],
 ['¿Quién liberó a Israel de Egipto?',['Josué','Samuel','Moisés','Elías'],2,'EXO',3,10],
 ['¿Dónde nació Jesús?',['Nazaret','Jerusalén','Belén','Capernaúm'],2,'MAT',2,1],
 ['¿Quién venció a Goliat?',['Saúl','David','Sansón','Gedeón'],1,'1SA',17,50],
 ['¿Cuántos discípulos eligió Jesús?',['10','11','12','70'],2,'MAT',10,1],
 ['¿Quién fue tragado por un gran pez?',['Jonás','Daniel','Eliseo','Isaías'],0,'JON',1,17],
 ['¿Cuál es el primer libro de la Biblia?',['Éxodo','Salmos','Génesis','Mateo'],2,'GEN',1,1],
 ['¿Quién escribió muchos salmos?',['Salomón','David','Asaf','Moisés'],1,'PSA',23,1],
 ['¿Qué mar se abrió ante Israel?',['Mar Muerto','Mar Rojo','Mar de Galilea','Mediterráneo'],1,'EXO',14,21],
 ['¿Quién negó a Jesús tres veces?',['Judas','Juan','Pedro','Tomás'],2,'LUK',22,61],
 ['¿Cuántos panes usó Jesús para alimentar a 5.000?',['2','5','7','12'],1,'JHN',6,9],
 ['¿Quién interpretó los sueños del faraón?',['José','Benjamín','Rubén','Leví'],0,'GEN',41,25],
 ['¿Cuál es el último libro de la Biblia?',['Judas','Hebreos','Apocalipsis','Daniel'],2,'REV',22,21],
 ['¿Quién fue la madre de Jesús?',['Marta','María','Elisabet','Ana'],1,'LUK',1,31],
 ['¿Cuántas plagas cayeron sobre Egipto?',['7','9','10','12'],2,'EXO',11,1],
 ['¿Quién pidió sabiduría a Dios?',['David','Salomón','Roboam','Ezequías'],1,'1KI',3,9],
 ['¿Dónde recibió Moisés los Diez Mandamientos?',['Monte Carmelo','Monte Sinaí','Monte Nebo','Monte de los Olivos'],1,'EXO',19,20],
 ['¿Quién caminó sobre el agua con Jesús?',['Juan','Andrés','Pedro','Santiago'],2,'MAT',14,29],
 ['¿Qué significa «Emanuel»?',['Dios salva','Dios con nosotros','Rey de reyes','Príncipe de paz'],1,'ISA',7,14],
];
let quizIdx=0,quizScore=0,quizOrder=[];
function showQuiz(){
  const pool=(window.QUIZ100&&window.QUIZ100.length)?window.QUIZ100:QUIZ;
  quizOrder=pool.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,10);
  quizIdx=0;quizScore=0;renderQuiz();
}
function renderQuiz(){
  if(quizIdx>=quizOrder.length){
    extraScreen('❓ Quiz bíblico',`<div class="daily-card" style="text-align:center">
     <h2>¡Terminaste!</h2><p style="font-size:22px">Puntaje: <b>${quizScore} / ${quizOrder.length}</b></p>
     <button class="update" id="quizAgain">Jugar otra vez</button></div>`);
    $('quizAgain').onclick=showQuiz; return;
  }
  const pool=(window.QUIZ100&&window.QUIZ100.length)?window.QUIZ100:QUIZ;
  const[q,opts,ok,b,c,v]=pool[quizOrder[quizIdx]];
  extraScreen('❓ Quiz bíblico',`<p class="muted">Pregunta ${quizIdx+1} de ${quizOrder.length} · Puntaje ${quizScore}</p>
   <h2 style="line-height:1.5">${q}</h2>
   ${opts.map((o,i)=>`<button class="home-btn" data-opt="${i}"><span>${o}</span></button>`).join('')}
   <div id="quizFb"></div>`);
  document.querySelectorAll('[data-opt]').forEach(el=>el.onclick=()=>{
    const i=Number(el.dataset.opt); const good=i===ok;
    if(good)quizScore++;
    document.querySelectorAll('[data-opt]').forEach(x=>x.disabled=true);
    el.style.background=good?'#14532d':'#7a1f1f'; el.style.color='#fff';
    if(!good)document.querySelector(`[data-opt="${ok}"]`).style.background='#14532d';
    $('quizFb').innerHTML=`<p>${good?'✅ ¡Correcto!':'❌ La respuesta era: <b>'+opts[ok]+'</b>'}
      <br><i>"${escapeHtml(verseText('rv1909',b,c,v)||'')}" — ${refName(b,c,v)}</i></p>
      <button class="update" id="quizNext">${quizIdx+1>=quizOrder.length?'Ver resultado':'Siguiente →'}</button>`;
    $('quizNext').onclick=()=>{quizIdx++;renderQuiz();};
  });
}

// Línea de tiempo (contenido propio, fechas aproximadas tradicionales)
const TIMELINE=[
 ['~4000 a.C.','Creación','GEN',1,1],['~2000 a.C.','Abraham, padre de la fe','GEN',12,1],
 ['~1446 a.C.','Éxodo de Egipto','EXO',14,21],['~1400 a.C.','Conquista de Canaán','JOS',1,1],
 ['~1010 a.C.','David, rey de Israel','2SA',5,3],['~966 a.C.','Templo de Salomón','1KI',6,1],
 ['~722 a.C.','Caída del reino del norte','2KI',17,6],['~586 a.C.','Exilio en Babilonia','2KI',25,8],
 ['~538 a.C.','Regreso del exilio','EZR',1,1],['~5 a.C.','Nacimiento de Jesús','LUK',2,7],
 ['~30 d.C.','Crucifixión y resurrección','MAT',28,6],['~33 d.C.','Pentecostés','ACT',2,1],
 ['~49 d.C.','Primer viaje de Pablo','ACT',13,2],['~95 d.C.','Apocalipsis escrito','REV',1,1],
];
function showTimeline(){
  extraScreen('⏳ Línea de tiempo bíblica',`<p class="muted">Fechas aproximadas según la cronología tradicional. Toca un evento para leerlo.</p>
   <div class="timeline">${TIMELINE.map(([y,t,b,c,v],i)=>`
     <div class="tl-item" data-tl="${i}"><div class="tl-year">${y}</div>
     <div class="tl-dot"></div><div><b>${t}</b><br><span class="muted">${refName(b,c,v)}</span></div></div>`).join('')}
   </div>`);
  document.querySelectorAll('[data-tl]').forEach(el=>el.onclick=()=>{
    const[,,b,c,v]=TIMELINE[Number(el.dataset.tl)];goRef(b,c,v);});
}

// Recordatorio diario: notificación del sistema si se permite; aviso dentro de la app como respaldo
function showReminder(){
  const cur=store.get('reminder',{on:false,time:'07:00'});
  extraScreen('⏰ Recordatorio diario',`<div class="daily-card">
   <label style="display:flex;gap:10px;align-items:center;font-size:17px">
     <input type="checkbox" id="remOn" ${cur.on?'checked':''} style="width:22px;height:22px;accent-color:var(--accent-text)">
     Recordarme leer la Biblia cada día</label>
   <p>Hora: <input type="time" id="remTime" value="${cur.time}" style="font-size:17px;padding:8px;border-radius:8px"></p>
   <button class="update" id="remSave">Guardar</button>
   <p class="muted" style="font-size:13px">Si permites las notificaciones, te avisará el sistema; si no, verás el aviso al abrir la app a esa hora.</p></div>`);
  $('remSave').onclick=async()=>{
    const cfg={on:$('remOn').checked,time:$('remTime').value||'07:00'};
    store.set('reminder',cfg);
    if(cfg.on&&'Notification'in window&&Notification.permission==='default'){
      try{await Notification.requestPermission();}catch(e){}
    }
    toast(cfg.on?`Recordatorio diario a las ${cfg.time}.`:'Recordatorio apagado.');
    renderHome();showView('home');
  };
}
setInterval(()=>{
  const cfg=store.get('reminder',{on:false,time:'07:00'});
  if(!cfg.on)return;
  const now=new Date(); const hh=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
  const today=now.toDateString();
  if(hh===cfg.time&&store.get('reminderShown','')!==today){
    store.set('reminderShown',today);
    const msg='📖 Hora de tu lectura bíblica de hoy.';
    if('Notification'in window&&Notification.permission==='granted')new Notification('Biblia Comparativa',{body:msg});
    toast(msg);
  }
},30000);

renderHome();
showView('home');

// v0.4.2 zoom con dedos (pinch) + desplazamiento en mapas, con botones +/- de respaldo
function makeZoomable(box){
  if(!box||box.dataset.zoom)return; box.dataset.zoom='1';
  const inner=document.createElement('div'); inner.className='map-inner';
  while(box.firstChild)inner.appendChild(box.firstChild);
  box.appendChild(inner);
  const ctr=document.createElement('div'); ctr.className='map-zoom-ctrl';
  ctr.innerHTML='<button type="button" data-z="in" title="Acercar">＋</button><button type="button" data-z="out" title="Alejar">－</button><button type="button" data-z="reset" title="Restablecer">⌂</button>';
  box.appendChild(ctr);
  let scale=1,tx=0,ty=0; const pointers=new Map(); let lastDist=0,lastMid=null,moved=false;
  const apply=()=>{
    scale=Math.min(4,Math.max(1,scale));
    const r=box.getBoundingClientRect();
    tx=Math.min(0,Math.max(r.width*(1-scale),tx));
    ty=Math.min(0,Math.max(r.height*(1-scale),ty));
    inner.style.transform=`translate(${tx}px,${ty}px) scale(${scale})`;
    box.dataset.scale=scale.toFixed(2);
  };
  const zoomAt=(cx,cy,f)=>{
    const r=box.getBoundingClientRect(); const px=cx-r.left,py=cy-r.top;
    const ns=Math.min(4,Math.max(1,scale*f)); const k=ns/scale;
    tx=px-(px-tx)*k; ty=py-(py-ty)*k; scale=ns; apply();
  };
  ctr.addEventListener('click',e=>{
    const b=e.target.closest('[data-z]'); if(!b)return;
    const r=box.getBoundingClientRect();
    if(b.dataset.z==='in')zoomAt(r.left+r.width/2,r.top+r.height/2,1.4);
    else if(b.dataset.z==='out')zoomAt(r.left+r.width/2,r.top+r.height/2,1/1.4);
    else{scale=1;tx=0;ty=0;apply();}
  });
  box.addEventListener('pointerdown',e=>{
    if(e.target.closest('.map-zoom-ctrl'))return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY}); moved=false;
    try{box.setPointerCapture(e.pointerId);}catch(err){}
    if(pointers.size===2){const p=[...pointers.values()];
      lastDist=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);
      lastMid={x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2};}
  });
  box.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId))return;
    const prev=pointers.get(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===2){
      const p=[...pointers.values()];
      const d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);
      const mid={x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2};
      if(lastDist>0)zoomAt(mid.x,mid.y,d/lastDist);
      if(lastMid){tx+=mid.x-lastMid.x;ty+=mid.y-lastMid.y;apply();}
      lastDist=d;lastMid=mid;moved=true;
    }else if(pointers.size===1&&scale>1){
      const dx=e.clientX-prev.x,dy=e.clientY-prev.y;
      if(Math.abs(dx)+Math.abs(dy)>2)moved=true;
      tx+=dx;ty+=dy;apply();
    }
  });
  const end=e=>{pointers.delete(e.pointerId);if(pointers.size<2){lastDist=0;lastMid=null;}setTimeout(()=>{moved=false;},350);};
  box.addEventListener('pointerup',end);
  box.addEventListener('pointercancel',end);
  box.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false;}},true);
  box.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.clientX,e.clientY,e.deltaY<0?1.15:1/1.15);},{passive:false});
  apply();
}
