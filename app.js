{
const T=TEXTOS, $=s=>document.querySelector(s), vista=$('#vista');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const leer=(k,d)=>{try{return JSON.parse(localStorage.getItem('novena-'+k))??d}catch{return d}};
const guardar=(k,v)=>{try{localStorage.setItem('novena-'+k,JSON.stringify(v));return true}catch{return false}};
let letra=leer('letra',1), paso=0, diaAbierto=0;

/* Fecha en Colombia. 0 = aún no empieza, 1 a 9 = día de novena, 10 = ya pasó */
function diaHoy(){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Bogota',month:'numeric',day:'numeric'}).formatToParts(new Date()).map(x=>[x.type,+x.value]));
  if(p.month===1&&p.day<=12)return 10;
  if(p.month!==12||p.day<16)return 0;
  return Math.min(p.day-15,10);
}

const PASOS=[
 {t:'Oración para todos los días',k:'todos',i:'Se reza tres veces el Gloria',r:['gloria']},
 {t:'Consideración'},
 {t:'Oración a la Santísima Virgen',k:'virgen',i:'Se reza tres veces el Avemaría',r:['ave']},
 {t:'Oración a san José',k:'jose',i:'Se reza un Padrenuestro, un Avemaría y un Gloria',r:['padre','ave','gloria']},
 {t:'Gozos'},
 {t:'Oración al Niño Jesús',k:'nino',i:'Se reza un Padrenuestro, un Avemaría y un Gloria',r:['padre','ave','gloria']}];

/* ---------- Ilustración ---------- */
const CASAS=[[330,236,.86],[218,232,.86],[106,240,.88],[56,330,1],[176,336,1],[296,332,1],[338,432,1.14],[212,432,1.14],[84,440,1.14]];
const COLORES=['#1f7a8c','#d9a520','#7b3f8c','#2e8b57','#c2415a','#2f5fa8','#d9702b','#1f7a8c','#7b3f8c'];
const palma=(x,y,h)=>`<path d="M${x} ${y}V${y-h}" stroke="#d8d3bd" stroke-width="3"/><g transform="translate(${x} ${y-h})" stroke="#2c5a33" stroke-width="3.4" fill="none" stroke-linecap="round"><path d="M0 0Q-9-12-19-3M0 0Q9-12 19-3M0 0Q-13-3-16 9M0 0Q13-3 16 9M0 0Q-3-14-9-17M0 0Q3-14 9-17"/></g>`;
const casa=(i,hoy)=>{const[x,y,s]=CASAS[i],on=hoy>i;return `<a class="casa${on?' prendida':''}" href="#dia-${i+1}" aria-label="Día ${T.dias[i].n}, ${16+i} de diciembre${on?', casita encendida':''}"><g transform="translate(${x} ${y}) scale(${s})">
<ellipse class="halo" cy="-14" rx="46" ry="34" fill="url(#halo)"/><rect class="toque" x="-35" y="-58" width="70" height="62" rx="6" fill="transparent"/>
<path d="M-26-31h52V-5q0 5-5 5h-42q-5 0-5-5z" fill="#fff8e6"/><path d="M-26-8h52v3q0 5-5 5h-42q-5 0-5-5z" fill="${COLORES[i]}"/><path d="M-32-28Q-24-34-20-50Q-18-56-11-56H11Q18-56 20-50Q24-34 32-28Q0-35-32-28z" fill="#b8432a" stroke="#b8432a" stroke-width="5" stroke-linejoin="round"/>
<path d="M-17 0v-14q0-7 6.500-7t6.500 7V0z" fill="${COLORES[i]}"/><circle cx="11" cy="-16" r="8" fill="${COLORES[i]}"/><circle class="ventana" cx="11" cy="-16" r="5.500"/><text y="-36">${16+i}</text></g></a>`};
const maria=`<path d="M-9 0Q-10-22 0-27Q10-22 9 0z" fill="#3b6fb5"/><path d="M-4 0L0-18L4 0z" fill="#f3d9dc"/><circle cy="-24" r="4.6" fill="#c98f68"/><path d="M-6-21Q-6-32 0-32Q6-32 6-21Q4-28 0-28Q-4-28-6-21z" fill="#3b6fb5"/>`;
const jose=`<path d="M-9 0Q-9-24 0-29Q9-24 9 0z" fill="#8a5a2b"/><path d="M-3 0L0-22L3 0z" fill="#d9b25f"/><circle cy="-29" r="4.8" fill="#b97c55"/><path d="M-5-29Q0-19 5-29Q4-23 0-22Q-4-23-5-29zM-5-30Q0-38 5-30z" fill="#3d2716"/><path d="M12 1V-32" stroke="#5c3a1c" stroke-width="2"/>`;
const burro=`<path d="M-17-19h27q5 0 5 6V0h-4v-9h-20V0h-4z" fill="#8c8379"/><path d="M11-17l7-12 9 5-3 5-7 0-3 5z" fill="#8c8379"/><path d="M18-28l-1-9 5 7z" fill="#6e665e"/>`;
const nino=`<g id="nino"><circle cy="-13" r="17" fill="url(#halo)"/><ellipse cx="2" cy="-12" rx="9" ry="4" fill="#fff"/><circle cx="-7" cy="-14" r="4" fill="#dba57f"/></g>`;
function pesebre(hoy){
  const v=hoy>=1&&hoy<=8?CASAS[hoy-1]:null, llego=hoy>=9;
  const lomas=(d,c)=>`<path d="${d}" fill="${c}"/>`;
  let estrellas='';for(let i=0;i<46;i++){const x=(i*173)%1500-550,y=(i*67)%128+6;estrellas+=`<circle cx="${x}" cy="${y}" r="${i%3?1:1.7}"/>`}
  let musgo='';for(let i=0;i<150;i++){const x=(i*197)%1500-550,y=205+(i*89)%410;musgo+=`<path d="M${x} ${y}q2-7 4 0q3-5 4 1"/>`}
  return `<svg viewBox="0 0 400 620" role="group" aria-label="Pesebre con nueve casitas, una por cada día de la novena"><defs><radialGradient id="halo"><stop stop-color="#ffe59a"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient></defs>
<g fill="#fff" opacity=".85">${estrellas}</g>
<g class="estrella" fill="#ffe59a"><path d="M200 98l5 17 17 5-17 5-5 17-5-17-17-5 17-5z"/></g>
${lomas('M-900 205L-700 150L-560 190L-380 128L-230 188L-90 140L20 186L90 138L170 184L262 132L350 180L430 142L560 190L720 130L900 188L1100 145L1300 200V640H-900z','#4a4a78')}
${lomas('M-900 200Q-700 165-500 195T-100 180T200 190T480 172T800 195T1300 180V640H-900z','#2f5d43')}
${palma(30,212,62)}${palma(58,216,44)}${palma(376,206,54)}${palma(-90,214,66)}${palma(-190,210,50)}${palma(490,206,62)}${palma(590,212,46)}
${lomas('M-900 245Q-600 200-300 235T160 205T500 220T900 205T1300 235V640H-900z','#3d6b35')}
${lomas('M-900 330Q-500 275-200 310T200 285T600 300T1300 290V640H-900z','#4b7c3b')}
${lomas('M-900 420Q-500 370-200 405T200 385T600 395T1300 385V640H-900z','#437235')}
<g stroke="#7fa857" stroke-width="1.6" fill="none" opacity=".55">${musgo}</g>
<path d="M440 244C300 252 150 232 60 256C-10 280 0 338 70 344C170 350 290 330 356 350C410 378 400 440 340 444C240 450 130 438 66 456C20 478 40 560 120 584" fill="none" stroke="#e2c48d" stroke-width="15" stroke-linecap="round"/>
<ellipse cx="348" cy="548" rx="46" ry="19" fill="#a9d5dc" stroke="#e8f4ef" stroke-width="3"/><g fill="#fff"><path d="M328 548q8 8 17 0l3-9q-5-3-7 2l-1 4z"/><path d="M372 553q-7 7-15 0l-2-8q4-3 6 2l1 3z"/></g><path d="M348 539l5 2-5 1zM355 545l-5 2 5 1z" fill="#e08a1e"/>
${palma(26,560,92)}
${CASAS.map((_,i)=>casa(i,hoy)).join('')}
<g transform="translate(200 596)"><path d="M-104 4Q-112-40-84-70Q-74-112-30-116Q8-136 42-112Q84-104 92-64Q114-38 104 4z" fill="#7b5a44"/><path d="M-84-70l24 12 30-58M42-112l-8 26 58 22M-104-30l26 6" stroke="#5f4332" stroke-width="3" fill="none"/><path d="M-70 4Q-74-84 0-88Q74-84 70 4z" fill="#3a251c"/><ellipse cy="-22" rx="68" ry="50" fill="url(#halo)" opacity=".55"/><path d="M-70 4q70-13 140 0z" fill="#d8ab4b"/>
<g transform="translate(44 -1) scale(1.1)"><path d="M-16-18h26q6 0 6 6V0H10v-8H-9V0h-7z" fill="#8f4f2a"/><circle cx="-18" cy="-17" r="7" fill="#8f4f2a"/><path d="M-25-22q-3-6 1-8M-12-23q5-5 2-8" stroke="#f1e4c8" stroke-width="2.4" fill="none"/></g>
<g transform="translate(0 2)">${llego?nino:''}<path d="M-16-11h32l-5 9h-22z" fill="#a56d42"/><path d="M-13-2l-4 6M13-2l4 6" stroke="#7a4a2b" stroke-width="3"/><path d="M-17-11q4-5 8 0q4-5 8 0q4-5 8 0q4-5 10 0" stroke="#f0c85e" stroke-width="2.4" fill="none"/></g>
${llego?`<g transform="translate(-27 3) scale(1.25)">${maria}</g><g transform="translate(-52 3) scale(1.25 1.25)">${jose}</g>`:''}</g>
${v?`<g pointer-events="none" transform="translate(${Math.min(v[0]+(v[0]>300?-64:56),350)} ${v[1]+16}) scale(${v[2]*.92})">${burro}<g transform="translate(-2 -16) scale(.8)">${maria}</g><g transform="translate(-27 1)">${jose}</g></g>`:''}
</svg>`}

/* ---------- Vistas ---------- */
/* Algunas páginas llevan un meme; ver familia.js */
function meme(pagina){
  const i=MEMES.findIndex(x=>x.pagina===pagina);if(i<0)return '';
  const{foto,meme:[a,b]}=MEMES[i];
  return `<button type="button" class="meme${i%2?' der':''}" data-foto="${i}" aria-label="Meme familiar. ${esc(a)}, ${esc(b)}. Tocar para ver la foto sin texto"><img src="fotos/${encodeURIComponent(foto)}" alt=""><span class="arr">${esc(a)}</span><span class="aba">${esc(b)}</span></button>`;
}

function inicio(){
  const h=diaHoy(), hoy=h>=1&&h<=9, d=hoy?h:1, D=T.dias[d-1];
  vista.innerHTML=`<div class="arriba"><header class="portada"><h1>Novena de la Familia Rincón</h1>${pesebre(h)}</header>
<div class="entrar"><a class="boton" href="${h===10?'#villancicos':'#dia-'+d}">${h===10?'Cantar un villancico':h===0?'Ver el día primero':'Empezar el día '+D.n}</a></div>
<section class="hoy">${hoy?`<h2>Hoy rezamos el día ${D.n}</h2><p>${15+h} de diciembre. ${D.t}.</p>`
 :h===0?`<h2>Nos reunimos el 16 de diciembre</h2><p>Cada noche se enciende una casita del pesebre.</p>`
 :`<h2>¡Feliz Navidad, familia!</h2><p>Las nueve casitas están encendidas y el Niño ya está en el pesebre.</p>`}</section></div>
<svg class="loma" viewBox="0 0 400 50" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H400V18Q330 52 230 30T0 34z"/></svg>
<section class="camino"><h2>El camino a Belén</h2><ol>${T.dias.map((x,i)=>`<li class="${i+1===h?'es-hoy':i+1<h?'ya':''}"><a href="#dia-${i+1}"><b style="--c:${COLORES[i]}">${16+i}</b><span>${x.t}<small>${i+1===h?'Hoy, día ':'Día '}${x.n}</small></span></a></li>`).join('')}</ol>
<p class="nota">Texto tradicional de fray Fernando de Jesús Larrea, en la adaptación de la Madre María Ignacia.</p></section>`;
}

let bloqueo=null;
async function pantallaActiva(si){try{if(si&&!bloqueo){bloqueo=await navigator.wakeLock.request('screen');bloqueo.onrelease=()=>bloqueo=null}else if(!si&&bloqueo){await bloqueo.release()}}catch{}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&diaAbierto)pantallaActiva(true)});

function rezo(d){
  const D=T.dias[d-1], P=PASOS[paso], fin=paso===PASOS.length;
  const ps=a=>a.map(p=>`<p>${p}</p>`).join('');
  let c='';
  if(fin){
    c=`<div class="fin"><h1>${d===9?'¡Feliz Navidad, familia!':`Terminamos el día ${D.n}`}</h1><p>${d===9?'El Niño ya puede ir al pesebre.':`Mañana seguimos con el día ${T.dias[d].n}, ${T.dias[d].t.charAt(0).toLowerCase()+T.dias[d].t.slice(1)}.`}</p><a class="boton" href="#villancicos">Cantar un villancico</a><a class="boton claro" href="#inicio">Volver al pesebre</a></div>`}
  else if(paso===1)c=`<h1>${D.t}</h1><div class="texto prosa">${ps(D.c)}</div>`;
  else if(paso===4)c=`<h1>Gozos</h1><p>Una persona lee cada estrofa y todos responden.</p><div class="texto"><p class="coro verso">${T.coro}</p>${T.gozos.map((g,i)=>`<div class="estrofa"><p class="verso">${g}</p>${i<T.gozos.length-1?'<p class="responde">¡Ven a nuestras almas! ¡Ven, no tardes tanto!</p>':''}</div>`).join('')}</div>`;
  else c=`<h1>${P.t}</h1><div class="texto prosa">${ps(T[P.k])}</div><div class="rezar"><p>${P.i}</p>${P.r.map(r=>`<details><summary>${T.rezos[r][0]}</summary><p class="texto verso">${T.rezos[r][1]}</p></details>`).join('')}</div>`;
  vista.innerHTML=`<div class="franja"><div><a href="#inicio" aria-label="Salir al pesebre">Salir</a><strong style="text-align:center">Día ${D.n}</strong><button type="button" data-letra="-1" aria-label="Letra más pequeña">A−</button><button type="button" data-letra="1" aria-label="Letra más grande" style="font-size:21px">A+</button></div><div class="velas" role="img" aria-label="Parte ${Math.min(paso+1,6)} de 6">${PASOS.map((_,i)=>`<i class="${i<=paso?'si':''}"></i>`).join('')}</div></div>
<article class="rezo">${meme(`${d}-${paso+1}`)}${c}</article>
<div class="pasos"${fin?' hidden':''}><div><button class="boton claro" type="button" data-ir="-1" ${paso?'':'hidden'}>Anterior</button>${fin?'':`<button class="boton" type="button" data-ir="1">${paso===5?'Terminar':PASOS[paso+1].t}</button>`}</div></div>`;
}

function villancicos(){
  vista.innerHTML=`<header class="cielo"><h1>Villancicos</h1></header><section class="cantos">${T.villancicos.map((v,i)=>`<details class="canto" style="--c:${COLORES[[0,4,3,2][i]]}"><summary>${v.t}</summary><small>${v.a}</small><div class="texto">${v.c?`<p class="verso estribillo">${v.c}</p>`:''}${v.e.map(e=>`<p class="verso">${e}</p>`).join('')}</div></details>`).join('')}
<h2>Para cantar con música</h2><p>Estos se abren en YouTube.</p><div class="bolas">${T.enlaces.map((e,i)=>`<a style="--c:${COLORES[(i*2+1)%9]}" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent('villancico '+e+' letra')}">${e}</a>`).join('')}</div></section>`;
}

/* ---------- Navegación ---------- */
function ruta(){
  const r=location.hash.slice(1)||'inicio', m=r.match(/^dia-([1-9])$/);
  document.body.classList.toggle('rezando',!!m);
  if(m){if(diaAbierto!==+m[1])paso=0;diaAbierto=+m[1];rezo(diaAbierto);pantallaActiva(true)}
  else{diaAbierto=0;pantallaActiva(false);(r==='villancicos'?villancicos:inicio)()}
  document.querySelectorAll('#menu a').forEach(a=>a.hash===(r==='villancicos'?'#villancicos':'#inicio')?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  scrollTo(0,0);
}
addEventListener('hashchange',()=>{ruta();vista.focus({preventScroll:true})});
vista.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.ir){paso=Math.max(0,Math.min(6,paso+ +b.dataset.ir));rezo(diaAbierto);scrollTo(0,0);vista.focus({preventScroll:true})}
  else if(b.dataset.letra){letra=Math.max(.85,Math.min(1.6,letra+b.dataset.letra*.15));document.documentElement.style.setProperty('--letra',letra);guardar('letra',letra)}
  else if(b.dataset.foto){const v=$('#visor');v.querySelector('img').src='fotos/'+encodeURIComponent(MEMES[b.dataset.foto].foto);v.showModal()}
});
$('#visor').addEventListener('click',e=>{if(e.target.tagName!=='IMG')$('#visor').close()});
document.documentElement.style.setProperty('--letra',letra);
ruta();
let ultimo=diaHoy();setInterval(()=>{if(diaHoy()!==ultimo){ultimo=diaHoy();if(!diaAbierto)ruta()}},60000);
if('serviceWorker'in navigator&&location.hostname.endsWith('github.io'))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
