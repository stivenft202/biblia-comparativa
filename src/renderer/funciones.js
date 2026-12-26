// v0.4.0 Funciones únicas (rama funciones-unicas)
// Armonía de los Evangelios · Contexto · Genealogías · Viajes de Pablo
// Exportar estudio · Respaldo sin cuenta · Lectura cronológica

// ---------- Contexto de cada libro (contenido propio, datos tradicionales) ----------
// [autor, audiencia, lugar, fecha aprox., tema]
const BOOK_CONTEXT={
GEN:['Moisés (tradicional)','Israel','Desierto / Egipto','~1440 a.C.','Creación, caída y patriarcas'],
EXO:['Moisés','Israel','Egipto y Sinaí','~1440 a.C.','Liberación y pacto'],
LEV:['Moisés','Israel y sacerdotes','Sinaí','~1440 a.C.','Santidad y sacrificios'],
NUM:['Moisés','Israel','Desierto','~1400 a.C.','Censo y peregrinación'],
DEU:['Moisés','Nueva generación de Israel','Llanuras de Moab','~1406 a.C.','Renovación del pacto'],
JOS:['Josué (tradicional)','Israel','Canaán','~1400-1375 a.C.','Conquista y reparto de la tierra'],
JDG:['Samuel (tradicional)','Israel','Canaán','~1050 a.C.','Ciclo de jueces y apostasía'],
RUT:['Samuel (tradicional)','Israel','Belén y Moab','~1000 a.C.','Lealtad y redención'],
'1SA':['Samuel / profetas','Israel','Israel','~1000 a.C.','Samuel, Saúl y David'],
'2SA':['Profetas de la corte','Israel','Jerusalén','~970 a.C.','Reinado de David'],
'1KI':['Profetas (tradicional)','Judá e Israel','Jerusalén','~560 a.C.','Salomón y reino dividido'],
'2KI':['Profetas (tradicional)','Judá e Israel','Jerusalén','~560 a.C.','Caída de Israel y Judá'],
'1CH':['Esdras (tradicional)','Regresados del exilio','Jerusalén','~450 a.C.','Genealogías y David'],
'2CH':['Esdras (tradicional)','Regresados del exilio','Jerusalén','~450 a.C.','Templo y reyes de Judá'],
EZR:['Esdras','Regresados del exilio','Jerusalén','~450 a.C.','Regreso y reconstrucción del templo'],
NEH:['Nehemías','Jerusalén','Jerusalén','~430 a.C.','Muros reconstruidos'],
EST:['Desconocido','Judíos en Persia','Susa, Persia','~470 a.C.','Providencia y salvación'],
JOB:['Desconocido','Pueblo de Dios','Tierra de Uz','Época patriarcal','Sufrimiento y soberanía de Dios'],
PSA:['David y otros','Pueblo de Dios','Jerusalén','1000-400 a.C.','Alabanza, lamento y confianza'],
PRO:['Salomón y otros','Jóvenes de Israel','Jerusalén','~950 a.C.','Sabiduría práctica'],
ECC:['Salomón (tradicional)','Pueblo de Dios','Jerusalén','~935 a.C.','Sentido de la vida'],
SNG:['Salomón','Pueblo de Dios','Jerusalén','~965 a.C.','Amor matrimonial'],
ISA:['Isaías','Judá','Jerusalén','740-680 a.C.','Juicio y consuelo mesiánico'],
JER:['Jeremías','Judá','Jerusalén','627-586 a.C.','Advertencia y nuevo pacto'],
LAM:['Jeremías (tradicional)','Judá','Jerusalén destruida','586 a.C.','Lamento por la ciudad'],
EZK:['Ezequiel','Exiliados en Babilonia','Río Quebar','593-571 a.C.','Gloria de Dios y restauración'],
DAN:['Daniel','Exiliados','Babilonia','~530 a.C.','Fidelidad y reinos del mundo'],
HOS:['Oseas','Reino del norte','Israel','755-715 a.C.','Amor fiel de Dios'],
JOL:['Joel','Judá','Jerusalén','~835 a.C.','Día del Señor y el Espíritu'],
AMO:['Amós','Reino del norte','Betel / Samaria','~760 a.C.','Justicia social'],
OBA:['Abdías','Judá / Edom','Judá','~586 a.C.','Juicio contra Edom'],
JON:['Jonás (tradicional)','Israel','Nínive','~760 a.C.','Misericordia para las naciones'],
MIC:['Miqueas','Judá e Israel','Jerusalén','735-700 a.C.','Justicia y el Mesías de Belén'],
NAM:['Nahúm','Judá','Nínive','~650 a.C.','Caída de Nínive'],
HAB:['Habacuc','Judá','Jerusalén','~605 a.C.','Fe en medio de la duda'],
ZEP:['Sofonías','Judá','Jerusalén','~630 a.C.','Día del Señor y remanente'],
HAG:['Hageo','Regresados del exilio','Jerusalén','520 a.C.','Reconstruir el templo'],
ZEC:['Zacarías','Regresados del exilio','Jerusalén','520-518 a.C.','Visiones y el Rey venidero'],
MAL:['Malaquías','Judá','Jerusalén','~430 a.C.','Corrupción y el mensajero'],
MAT:['Mateo, apóstol','Judíos creyentes','Probablemente Antioquía','~60-70 d.C.','Jesús, el Rey prometido'],
MRK:['Marcos','Romanos / gentiles','Roma (tradicional)','~55-65 d.C.','Jesús, el Siervo en acción'],
LUK:['Lucas, médico','Teófilo y gentiles','Probablemente Grecia','~60 d.C.','Jesús, Salvador de todos'],
JHN:['Juan, apóstol','Iglesia general','Éfeso (tradicional)','~85-95 d.C.','Jesús, el Hijo de Dios'],
ACT:['Lucas','Teófilo','Roma / Grecia','~62 d.C.','La iglesia y el Espíritu Santo'],
ROM:['Pablo','Iglesia en Roma','Corinto','~57 d.C.','El evangelio y la justicia de Dios'],
'1CO':['Pablo','Iglesia en Corinto','Éfeso','~55 d.C.','Orden, dones y amor'],
'2CO':['Pablo','Iglesia en Corinto','Macedonia','~56 d.C.','Ministerio y reconciliación'],
GAL:['Pablo','Iglesias de Galacia','Antioquía / Éfeso','~49-55 d.C.','Libertad en Cristo, no la ley'],
EPH:['Pablo','Iglesia en Éfeso','Prisión en Roma','~62 d.C.','La iglesia, cuerpo de Cristo'],
PHP:['Pablo','Iglesia en Filipos','Prisión en Roma','~62 d.C.','Gozo en Cristo'],
COL:['Pablo','Iglesia en Colosas','Prisión en Roma','~62 d.C.','Cristo, supremo y suficiente'],
'1TH':['Pablo','Iglesia en Tesalónica','Corinto','~51 d.C.','La venida del Señor'],
'2TH':['Pablo','Iglesia en Tesalónica','Corinto','~51-52 d.C.','Perseverancia y el fin'],
'1TI':['Pablo','Timoteo','Macedonia','~63 d.C.','Liderazgo y sana doctrina'],
'2TI':['Pablo','Timoteo','Prisión en Roma','~67 d.C.','Persevera y predica la Palabra'],
TIT:['Pablo','Tito','Macedonia','~63 d.C.','Orden en la iglesia de Creta'],
PHM:['Pablo','Filemón','Prisión en Roma','~62 d.C.','Perdón y reconciliación'],
HEB:['Desconocido','Judíos creyentes','Probablemente Roma','~65-69 d.C.','Cristo, superior a todo'],
JAS:['Santiago, hermano del Señor','Judíos dispersos','Jerusalén','~45-49 d.C.','Fe que obra'],
'1PE':['Pedro','Creyentes dispersos','Roma («Babilonia»)','~64 d.C.','Esperanza en el sufrimiento'],
'2PE':['Pedro','Iglesia general','Roma','~67 d.C.','Falsos maestros y la venida'],
'1JN':['Juan, apóstol','Iglesias de Asia','Éfeso','~90 d.C.','Amor, luz y verdad'],
'2JN':['Juan, apóstol','«La señora elegida»','Éfeso','~90 d.C.','Verdad y amor'],
'3JN':['Juan, apóstol','Gayo','Éfeso','~90 d.C.','Hospitalidad'],
JUD:['Judas, hermano del Señor','Iglesia general','Probablemente Palestina','~65 d.C.','Contiende por la fe'],
REV:['Juan, apóstol','Siete iglesias de Asia','Isla de Patmos','~95 d.C.','Cristo vence: cielos nuevos'],
};
function contextCard(b){
  const c=BOOK_CONTEXT[b]; if(!c)return '';
  return `<details class="context-card"><summary>🧭 Contexto de ${bookInfo(b).es}: ¿quién escribe, a quién, dónde y cuándo?</summary>
   <div class="context-grid">
    <div><b>Autor</b><span>${c[0]}</span></div>
    <div><b>Para quién</b><span>${c[1]}</span></div>
    <div><b>Lugar</b><span>${c[2]}</span></div>
    <div><b>Fecha aprox.</b><span>${c[3]}</span></div>
    <div><b>Tema</b><span>${c[4]}</span></div>
   </div><p class="muted" style="font-size:12px;margin:6px 0 0">Datos tradicionales aproximados, como ayuda de estudio.</p></details>`;
}

// ---------- Armonía de los Evangelios ----------
// [evento, [[libro,cap,desde,hasta],...]]
const HARMONY=[
 ['El nacimiento de Jesús',[['MAT',1,18,25],['LUK',2,1,20]]],
 ['La visita de los magos',[['MAT',2,1,12]]],
 ['El bautismo de Jesús',[['MAT',3,13,17],['MRK',1,9,11],['LUK',3,21,22],['JHN',1,29,34]]],
 ['La tentación en el desierto',[['MAT',4,1,11],['MRK',1,12,13],['LUK',4,1,13]]],
 ['Jesús convierte el agua en vino',[['JHN',2,1,11]]],
 ['Llamamiento de los primeros discípulos',[['MAT',4,18,22],['MRK',1,16,20],['LUK',5,1,11]]],
 ['El sermón del monte',[['MAT',5,1,12],['LUK',6,20,26]]],
 ['El Padrenuestro',[['MAT',6,9,13],['LUK',11,2,4]]],
 ['La parábola del sembrador',[['MAT',13,1,23],['MRK',4,1,20],['LUK',8,4,15]]],
 ['Jesús calma la tormenta',[['MAT',8,23,27],['MRK',4,35,41],['LUK',8,22,25]]],
 ['Alimentación de los 5.000',[['MAT',14,13,21],['MRK',6,30,44],['LUK',9,10,17],['JHN',6,1,14]]],
 ['Jesús camina sobre el agua',[['MAT',14,22,33],['MRK',6,45,52],['JHN',6,15,21]]],
 ['La confesión de Pedro',[['MAT',16,13,20],['MRK',8,27,30],['LUK',9,18,21]]],
 ['La transfiguración',[['MAT',17,1,13],['MRK',9,2,13],['LUK',9,28,36]]],
 ['El buen samaritano',[['LUK',10,25,37]]],
 ['El hijo pródigo',[['LUK',15,11,32]]],
 ['Resurrección de Lázaro',[['JHN',11,1,44]]],
 ['Entrada triunfal en Jerusalén',[['MAT',21,1,11],['MRK',11,1,11],['LUK',19,28,44],['JHN',12,12,19]]],
 ['Jesús limpia el templo',[['MAT',21,12,17],['MRK',11,15,19],['LUK',19,45,48]]],
 ['La última cena',[['MAT',26,17,30],['MRK',14,12,26],['LUK',22,7,23],['JHN',13,1,30]]],
 ['Getsemaní',[['MAT',26,36,46],['MRK',14,32,42],['LUK',22,39,46],['JHN',18,1,11]]],
 ['Pedro niega a Jesús',[['MAT',26,69,75],['MRK',14,66,72],['LUK',22,54,62],['JHN',18,15,27]]],
 ['La crucifixión',[['MAT',27,32,56],['MRK',15,21,41],['LUK',23,26,49],['JHN',19,17,37]]],
 ['La resurrección',[['MAT',28,1,10],['MRK',16,1,8],['LUK',24,1,12],['JHN',20,1,18]]],
 ['El camino a Emaús',[['LUK',24,13,35]]],
 ['La gran comisión',[['MAT',28,16,20],['MRK',16,14,18],['LUK',24,44,49],['JHN',20,19,23]]],
 ['La ascensión',[['MRK',16,19,20],['LUK',24,50,53]]],
];
function rangeText(b,c,v1,v2){
  const ver=['rv1909','blm'].includes(mainVer)?mainVer:'rv1909';
  const out=[];
  for(let v=v1;v<=v2;v++){const t=verseText(ver,b,c,v);if(t)out.push(`<sup>${v}</sup> ${escapeHtml(t)}`);}
  return out.join(' ');
}
const HARMONY_SECTIONS=[
 ['🌟 Nacimiento e infancia',0,2],
 ['🕊️ Inicio del ministerio',2,6],
 ['📖 Enseñanzas y milagros',6,17],
 ['✝️ Semana Santa',17,23],
 ['🌅 Resurrección y ascensión',23,27],
];
let harmonySection=0;
function showHarmony(sec){
  if(typeof sec==='number')harmonySection=Math.max(0,Math.min(HARMONY_SECTIONS.length-1,sec));
  const [name,from,to]=HARMONY_SECTIONS[harmonySection];
  const idx=HARMONY_SECTIONS.map(([n],i)=>`<button class="harmony-sec ${i===harmonySection?'sel':''}" data-sec="${i}">${n}</button>`).join('');
  const events=HARMONY.slice(from,to).map(([ev,refs])=>`<div class="harmony-event"><h3>${ev}</h3><div class="harmony-grid">`+
     refs.map(([b,c,v1,v2])=>`<div class="harmony-col"><button class="harmony-ref" data-go="${b}|${c}|${v1}">${bookInfo(b).es} ${c}:${v1}-${v2} ›</button><p>${rangeText(b,c,v1,v2)}</p></div>`).join('')+
     `</div></div>`).join('');
  const nav=`<div class="harmony-nav">
    <button id="harmPrev" ${harmonySection===0?'disabled':''}>← Sección anterior</button>
    <span>${harmonySection+1} de ${HARMONY_SECTIONS.length}</span>
    <button id="harmNext" ${harmonySection===HARMONY_SECTIONS.length-1?'disabled':''}>Sección siguiente →</button></div>`;
  extraScreen('🕊️ Armonía de los Evangelios',
   `<p class="muted">El mismo hecho contado por Mateo, Marcos, Lucas y Juan, lado a lado. Elige una sección:</p>
    <div class="harmony-index">${idx}</div>
    <h3 class="harmony-title">${name}</h3>${events}${nav}`);
  document.querySelectorAll('#extraView [data-sec]').forEach(el=>el.onclick=()=>{showHarmony(Number(el.dataset.sec));window.scrollTo(0,0);});
  document.querySelectorAll('#extraView [data-go]').forEach(el=>el.onclick=()=>{
    const[b,c,v]=el.dataset.go.split('|');goRef(b,Number(c),Number(v));});
  const pv=document.getElementById('harmPrev'),nx=document.getElementById('harmNext');
  if(pv)pv.onclick=()=>{showHarmony(harmonySection-1);window.scrollTo(0,0);};
  if(nx)nx.onclick=()=>{showHarmony(harmonySection+1);window.scrollTo(0,0);};
}

// ---------- Genealogías visuales ----------
const GENEALOGY=[
 ['Adán','GEN',5,3],['Set','GEN',5,6],['Enós','GEN',5,9],['Cainán','GEN',5,12],
 ['Mahalaleel','GEN',5,15],['Jared','GEN',5,18],['Enoc','GEN',5,21],['Matusalén','GEN',5,25],
 ['Lamec','GEN',5,28],['Noé','GEN',5,32],['Sem','GEN',11,10],['Arfaxad','GEN',11,12],
 ['Sala','GEN',11,14],['Heber','GEN',11,16],['Peleg','GEN',11,18],['Reu','GEN',11,20],
 ['Serug','GEN',11,22],['Nacor','GEN',11,24],['Taré','GEN',11,26],['Abraham','GEN',11,27],
 ['Isaac','GEN',21,3],['Jacob (Israel)','GEN',25,26],['Judá','GEN',29,35],['Fares','GEN',38,29],
 ['Hezrón','RUT',4,18],['Ram','RUT',4,19],['Aminadab','RUT',4,19],['Naasón','RUT',4,20],
 ['Salmón','RUT',4,20],['Booz','RUT',4,21],['Obed','RUT',4,21],['Isaí','RUT',4,22],
 ['David','RUT',4,22],['Salomón','2SA',12,24],['Roboam','1KI',11,43],['… reyes de Judá …','MAT',1,7],
 ['Josías','MAT',1,10],['Jeconías','MAT',1,11],['Salatiel','MAT',1,12],['Zorobabel','MAT',1,12],
 ['…','MAT',1,13],['Jacob','MAT',1,15],['José, esposo de María','MAT',1,16],['Jesús, el Cristo','MAT',1,16],
];
const GENEALOGY_BRANCHES=[
 ['Los 12 hijos de Jacob (las tribus de Israel)','Rubén · Simeón · Leví · Judá · Dan · Neftalí · Gad · Aser · Isacar · Zabulón · José · Benjamín','GEN',35,23],
 ['Hijos de Abraham','Ismael (de Agar) · Isaac (de Sara) · hijos de Cetura','GEN',25,1],
 ['Hijos de José en Egipto','Manasés y Efraín, bendecidos por Jacob','GEN',48,5],
 ['La línea de Leví (sacerdotes)','Leví → Coat → Amram → Moisés y Aarón','EXO',6,16],
];
function showGenealogy(){
  extraScreen('🌳 Genealogías',`<p class="muted">La línea de Adán a Jesús según Génesis, Rut y Mateo 1. Toca un nombre para leer su versículo.</p>
   <div class="genealogy">${GENEALOGY.map(([n,b,c,v],i)=>`
     ${i?'<div class="gen-arrow">↓</div>':''}
     <button class="gen-node ${n.includes('Jesús')?'gen-final':''}" data-go="${b}|${c}|${v}">${n} <small>${refName(b,c,v)}</small></button>`).join('')}
   </div>
   <h3>Ramas importantes</h3>
   ${GENEALOGY_BRANCHES.map(([t,d,b,c,v])=>`<div class="result" data-go="${b}|${c}|${v}"><b>${t}</b><br>${d}<br><span class="muted">${refName(b,c,v)}</span></div>`).join('')}`);
  document.querySelectorAll('#extraView [data-go]').forEach(el=>el.onclick=()=>{
    const[b,c,v]=el.dataset.go.split('|');goRef(b,Number(c),Number(v));});
}

// ---------- Viajes de Pablo ----------
// [viaje, [[ciudad,x,y,ref,nota],...]] coordenadas sobre mapa esquemático 100x100
const PAUL_TRIPS=[
 ['Primer viaje (~46-48 d.C.)',[
   ['Antioquía',62,30,'ACT 13:1','La iglesia lo envía con Bernabé'],
   ['Salamina (Chipre)',48,42,'ACT 13:5','Predican en las sinagogas'],
   ['Pafos',38,46,'ACT 13:6','El procónsul Sergio Paulo cree'],
   ['Perge',30,34,'ACT 13:13','Juan Marcos se regresa'],
   ['Antioquía de Pisidia',28,26,'ACT 13:14','Sermón en la sinagoga'],
   ['Iconio',36,22,'ACT 14:1','Muchos creen; otros se oponen'],
   ['Listra',38,28,'ACT 14:8','Sana a un cojo; luego lo apedrean'],
   ['Derbe',46,26,'ACT 14:20','Hacen muchos discípulos'],
 ]],
 ['Segundo viaje (~49-52 d.C.)',[
   ['Antioquía',62,30,'ACT 15:36','Sale con Silas'],
   ['Listra',38,28,'ACT 16:1','Se une Timoteo'],
   ['Troas',18,14,'ACT 16:8','Visión del varón macedonio'],
   ['Filipos',24,6,'ACT 16:12','Lidia cree; terremoto en la cárcel'],
   ['Tesalónica',20,10,'ACT 17:1','Tres sábados en la sinagoga'],
   ['Berea',18,14,'ACT 17:10','Escudriñan las Escrituras'],
   ['Atenas',22,22,'ACT 17:16','Discurso en el Areópago'],
   ['Corinto',20,28,'ACT 18:1','Año y medio enseñando'],
   ['Éfeso',32,26,'ACT 18:19','Visita breve'],
 ]],
 ['Tercer viaje (~53-57 d.C.)',[
   ['Antioquía',62,30,'ACT 18:23','Recorre Galacia y Frigia'],
   ['Éfeso',32,26,'ACT 19:1','Dos años; disturbio de Demetrio'],
   ['Macedonia',22,8,'ACT 20:1','Exhorta a las iglesias'],
   ['Grecia (Corinto)',20,28,'ACT 20:2','Tres meses; escribe Romanos'],
   ['Troas',18,14,'ACT 20:7','Eutico cae y revive'],
   ['Mileto',30,30,'ACT 20:17','Despedida de los ancianos de Éfeso'],
   ['Tiro',56,44,'ACT 21:3','Los discípulos le advierten'],
   ['Cesarea',52,52,'ACT 21:8','Agabo profetiza su prisión'],
   ['Jerusalén',56,60,'ACT 21:17','Es arrestado en el templo'],
 ]],
 ['Viaje a Roma (~59-62 d.C.)',[
   ['Cesarea',52,52,'ACT 25:11','Apela al César'],
   ['Sidón',54,40,'ACT 27:3','Le permiten visitar amigos'],
   ['Mira (Licia)',28,34,'ACT 27:5','Cambian de barco'],
   ['Creta',14,40,'ACT 27:7','Tormenta en el mar'],
   ['Malta',6,44,'ACT 28:1','Naufragio; sana al padre de Publio'],
   ['Siracusa',10,36,'ACT 28:12','Tres días'],
   ['Puteoli',14,26,'ACT 28:13','Encuentra hermanos'],
   ['Roma',16,18,'ACT 28:16','Predica bajo custodia dos años'],
 ]],
];
function showPaulTrips(){
  extraScreen('🧭 Viajes de Pablo',`<p class="muted">Mapa esquemático del Mediterráneo oriental. Elige un viaje y toca cada ciudad. Pellizca con dos dedos para acercar y arrastra para moverte.</p>
   <div class="tabs" id="paulTabs">${PAUL_TRIPS.map(([t],i)=>`<button class="tab ${i===0?'active':''}" data-trip="${i}">${t.split(' (')[0]}</button>`).join('')}</div>
   <div id="paulBody"></div>`);
  const render=i=>{
    document.querySelectorAll('[data-trip]').forEach((el,j)=>el.classList.toggle('active',i===j));
    const[t,stops]=PAUL_TRIPS[i];
    $('paulBody').innerHTML=`<h3>${t}</h3>
     <div class="map-box"><svg viewBox="0 0 100 100" preserveAspectRatio="none">
       <path d="M0,52 Q30,44 52,50 Q78,56 100,48 L100,100 L0,100 Z" fill="rgba(29,78,137,.18)"/>
       <text x="34" y="66" font-size="5" fill="currentColor" opacity=".7">Mar Mediterráneo</text>
       <polyline points="${stops.map(s=>s[1]+','+s[2]).join(' ')}" fill="none" stroke="#e0a100" stroke-width="1.2" stroke-dasharray="2.5 1.8"/>
     </svg>
     ${stops.map(([n,x,y],j)=>`<button class="map-dot paul-dot" style="left:${x}%;top:${y}%" data-stop="${j}" title="${n}"><b>${j+1}</b><span>${n.split(' (')[0]}</span></button>`).join('')}
     </div><div id="paulInfo"></div>
     ${stops.map(([n,,,ref,nota],j)=>`<div class="result" data-stop2="${j}"><b>${j+1}. ${n}</b> — ${nota} <span class="muted">(${ref})</span></div>`).join('')}`;
    const pick=j=>{const[n,,,ref,nota]=stops[j];const[b,cv]=ref.split(' ');const[c,v]=cv.split(':');
      $('paulInfo').innerHTML=`<div class="daily-card"><b>📍 ${n}</b> — ${nota}<br>
       <i>"${escapeHtml(verseText('rv1909',b,Number(c),Number(v))||'')}" — ${refName(b,Number(c),Number(v))}</i><br>
       <button class="update" id="paulGo">Leer ${refName(b,Number(c),Number(v))}</button></div>`;
      $('paulGo').onclick=()=>goRef(b,Number(c),Number(v));
      $('paulInfo').scrollIntoView({behavior:'smooth',block:'center'});};
    document.querySelectorAll('[data-stop]').forEach(el=>el.onclick=()=>pick(Number(el.dataset.stop)));
    document.querySelectorAll('[data-stop2]').forEach(el=>el.onclick=()=>pick(Number(el.dataset.stop2)));
    makeZoomable(document.querySelector('#paulBody .map-box'));
  };
  document.querySelectorAll('[data-trip]').forEach(el=>el.onclick=()=>render(Number(el.dataset.trip)));
  render(0);
}

// ---------- Exportar estudio + Respaldo sin cuenta ----------
function downloadFile(name,content,type){
  const blob=new Blob([content],{type:type||'text/plain;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
function studyData(){
  const favs=favorites.map(k=>{const[b,c,v]=parseKey(k);return{ref:refName(b,c,v),texto:verseText('rv1909',b,c,v)||''};});
  const nts=Object.keys(notes).map(k=>{const[b,c,v]=parseKey(k);return{ref:refName(b,c,v),texto:verseText('rv1909',b,c,v)||'',nota:notes[k]};});
  const hls=Object.keys(highlights).map(k=>{const[b,c,v]=parseKey(k);return{ref:refName(b,c,v),texto:verseText('rv1909',b,c,v)||'',color:highlights[k]};});
  return{favs,nts,hls};
}
function exportStudy(){
  const{favs,nts,hls}=studyData();
  const sec=(t,items,extra)=>`<h2>${t} (${items.length})</h2>`+(items.length?items.map(x=>
    `<div class="v"><b>${escapeHtml(x.ref)}</b><p>“${escapeHtml(x.texto)}”</p>${extra?extra(x):''}</div>`).join(''):'<p>Sin elementos todavía.</p>');
  const html=`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Mi estudio bíblico</title>
<style>body{font-family:Georgia,serif;max-width:760px;margin:32px auto;padding:0 18px;color:#26303e;line-height:1.65}
h1{color:#1D4E89}h2{color:#1D4E89;border-bottom:2px solid #1D4E89;padding-bottom:4px}
.v{background:#f7f3e8;border-left:4px solid #1D4E89;padding:10px 14px;margin:10px 0;border-radius:6px}
.v p{margin:4px 0}.nota{font-style:italic;color:#555}</style></head><body>
<h1>📖 Mi estudio bíblico</h1><p>Exportado desde Biblia Comparativa el ${new Date().toLocaleDateString('es')}.</p>
${sec('⭐ Favoritos',favs)}
${sec('📝 Notas',nts,x=>`<p class="nota">📝 ${escapeHtml(x.nota)}</p>`)}
${sec('🖍️ Resaltados',hls)}
</body></html>`;
  downloadFile('mi-estudio-biblico.html',html,'text/html;charset=utf-8');
  toast('Estudio exportado: abre el archivo en tu navegador o Word.');
}
function exportBackup(){
  const data={app:'Biblia Comparativa',version:APP_VERSION,fecha:new Date().toISOString(),datos:{}};
  for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);
    if(k&&k.startsWith('bc_'))data.datos[k]=localStorage.getItem(k);}
  downloadFile('respaldo-biblia-comparativa.json',JSON.stringify(data,null,2),'application/json');
  toast('Respaldo guardado. Guárdalo donde quieras; no necesitas cuenta.');
}
function importBackup(file){
  const reader=new FileReader();
  reader.onload=()=>{
    try{
      const data=JSON.parse(reader.result);
      if(!data||data.app!=='Biblia Comparativa'||!data.datos)throw new Error('formato');
      let n=0;
      for(const[k,v]of Object.entries(data.datos)){
        if(k.startsWith('bc_')&&typeof v==='string'){localStorage.setItem(k,v);n++;}
      }
      if(!n)throw new Error('vacío');
      toast(`Respaldo restaurado (${n} datos). Recargando…`);
      setTimeout(()=>location.reload(),900);
    }catch(e){toast('Ese archivo no es un respaldo válido de Biblia Comparativa.');}
  };
  reader.readAsText(file);
}
function showExport(){
  const{favs,nts,hls}=studyData();
  extraScreen('💾 Exportar y respaldo',`
   <div class="daily-card"><h3>📄 Exportar mi estudio</h3>
    <p>Descarga un archivo bonito con tus <b>${favs.length} favoritos</b>, <b>${nts.length} notas</b> y <b>${hls.length} resaltados</b>, listo para abrir en el navegador, imprimir o pasar a Word.</p>
    <button class="update" id="expStudy">Exportar mi estudio</button></div>
   <div class="daily-card" style="margin-top:14px"><h3>🛟 Respaldo sin cuenta</h3>
    <p>Guarda todo tu progreso (posición, favoritos, notas, resaltados, recordatorio y ajustes) en un archivo tuyo, sin registrarte en nada. Para recuperarlo en otro celular o PC, impórtalo aquí.</p>
    <button class="update" id="expBackup">Guardar respaldo</button>
    <button id="impBackupBtn">Restaurar respaldo…</button>
    <input type="file" id="impBackup" accept=".json,application/json" hidden></div>`);
  $('expStudy').onclick=exportStudy;
  $('expBackup').onclick=exportBackup;
  $('impBackupBtn').onclick=()=>$('impBackup').click();
  $('impBackup').onchange=e=>{if(e.target.files[0])importBackup(e.target.files[0]);};
}

// ---------- Lectura cronológica ----------
// Orden cronológico tradicional simplificado por bloques de libros
const CHRONO=[
 ['La creación y los patriarcas',['GEN']],
 ['Job (época patriarcal)',['JOB']],
 ['Éxodo y la ley',['EXO','LEV','NUM','DEU']],
 ['Conquista y jueces',['JOS','JDG','RUT']],
 ['Reino unido: Samuel, Saúl, David, Salomón',['1SA','2SA','1CH','PSA','PRO','ECC','SNG']],
 ['Reino dividido y profetas',['1KI','2KI','2CH','OBA','JOL','JON','AMO','HOS','MIC','ISA']],
 ['Judá sola y el exilio',['NAM','ZEP','HAB','JER','LAM','EZK','DAN']],
 ['Regreso del exilio',['EZR','NEH','EST','HAG','ZEC','MAL']],
 ['Vida de Jesús (los Evangelios)',['MAT','MRK','LUK','JHN']],
 ['La iglesia primitiva',['ACT']],
 ['Cartas de Pablo',['GAL','1TH','2TH','1CO','2CO','ROM','EPH','PHP','COL','PHM','1TI','TIT','2TI']],
 ['Cartas generales',['HEB','JAS','1PE','2PE','1JN','2JN','3JN','JUD']],
 ['El fin y la esperanza',['REV']],
];
function chronoChapters(){
  const out=[];
  for(const[bloque,libros]of CHRONO)for(const b of libros)
    for(let c=1;c<=chaptersOf(b);c++)out.push([bloque,b,c]);
  return out;
}
function showChrono(){
  const all=chronoChapters();
  const day=Math.floor((Date.now()-new Date(new Date().getFullYear(),0,0))/86400000);
  const per=Math.ceil(all.length/365);
  const today=all.slice((day-1)*per,day*per);
  const done=store.get('chronoDone',{});
  extraScreen('🗓️ Lectura cronológica',`<p class="muted">La Biblia en el orden en que sucedieron los hechos (orden tradicional simplificado), repartida en 365 días.</p>
   <h3>Hoy · Día ${day} de 365</h3>
   ${today.map(([bloque,b,c])=>`<button class="home-btn" data-go="${b}|${c}"><span class="home-ico">📖</span><span>${bookInfo(b).es} ${c} <small>(${bloque})</small></span><span class="home-arrow">›</span></button>`).join('')}
   <h3>El recorrido completo</h3>
   ${CHRONO.map(([bloque,libros],i)=>`<div class="result" data-bloque="${i}"><b>${i+1}. ${bloque}</b><br>
     <span class="muted">${libros.map(b=>bookInfo(b).es).join(' · ')}</span></div>`).join('')}
   <p class="muted" style="font-size:13px">Toca un bloque para empezar a leerlo desde su primer capítulo.</p>`);
  document.querySelectorAll('#extraView [data-go]').forEach(el=>el.onclick=()=>{
    const[b,c]=el.dataset.go.split('|');goRef(b,Number(c));});
  document.querySelectorAll('[data-bloque]').forEach(el=>el.onclick=()=>{
    const[,libros]=CHRONO[Number(el.dataset.bloque)];goRef(libros[0],1);});
}
