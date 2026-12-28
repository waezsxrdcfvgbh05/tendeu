const $=q=>document.querySelector(q);
const icons={
book:"M12 6C9 3 6 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-4-1-7-1-10 2Zm0 0v15",
layers:"m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5",
pencil:"M14 5l5 5M4 20l4-1 13-13a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 15l-1 6zM12 21h9",
chart:"M5 20v-6m7 6V4m7 16V9",
sun:"M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0",
moon:"M20.5 14A9 9 0 0 1 10 3.5 9.1 9.1 0 1 0 20.5 14z",
save:"M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4",
close:"m6 6 12 12M6 18 18 6",tick:"m4 12 5 5L20 6",
mark:"M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z",
timer:"M9 2h6m-3 5v5l3 2M18 6l2-2M21 13a9 9 0 1 0-18 0 9 9 0 1 0 18 0",
file:"M5 2h9l5 5v15H5zM14 2v6h5M8 12h8m-8 4h6",
phone:"M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm4 17h2",
ticket:"M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4Zm13 2v1m0 3v2m0 3v1M6 10h5m-5 4h3",
bulb:"M9 18h6m-5 3h4M9 15c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7",
pause:"M8 5v14m8 0V5",play:"M7 4v16l13-8z",down:"m6 9 6 6 6-6",
home:"M3 10l9-7 9 7v11h-6v-7H9v7H3z",
list:"M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13"
};
const icon=(name)=>name?`<svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`:'';
const ALL=TOPICS.flatMap(t=>t.quiz);
const main=$('#main'),savedKey='olymp.kz.exam15.v1';
const blank=()=>({last:0,theme:'light',pin:[],hits:{},history:[],quiz:null,exam:null});
let state=blank(), persistent=true, filter='all',toastID,yesFunc,route='',topic=0,sub='',screen='';
try{
 const saved=localStorage.getItem(savedKey);
 if(saved)Object.assign(state,JSON.parse(saved));
}catch(e){persistent=false}
function save(){
 try{localStorage.setItem(savedKey,JSON.stringify(state))}catch(e){persistent=false}
 $('#storage').hidden=persistent;
}
function flash(msg){const bar=$('#snack');bar.innerText=msg;bar.hidden=false;clearTimeout(toastID);toastID=setTimeout(()=>bar.hidden=true,2450)}
function customAsk(title,note,ok,fn){
 const pop=$('#popup');
 pop.innerHTML=`<h3 id="popTitle">${title}</h3><p>${note}</p><div class="row">${btn('Бас тарту','cancel','')}${btn(ok,'yes','primary')}</div>`;
 yesFunc=fn;pop.showModal();
}
function math(s){
 return s.replace(/\$([^$]+)\$/g,(_,tex)=>katex.renderToString(tex,{throwOnError:true,strict:false}));
}
function fitMath(){
 for(const el of document.querySelectorAll('.formula,.eq,.eq .hole.open')){
  if(!el.clientWidth)continue;
  const k=el.querySelector(':scope > .katex');if(!k)continue;
  k.classList.remove('flow-math');k.style.fontSize='';
  const available=el.clientWidth-parseFloat(getComputedStyle(el).paddingLeft)*2;
  const natural=Math.max(k.scrollWidth,k.getBoundingClientRect().width);
  if(natural>available)k.style.fontSize=Math.max(.72,parseFloat(getComputedStyle(k).fontSize)/parseFloat(getComputedStyle(el).fontSize)*available/natural*.97)+'em';
  if(k.scrollWidth>available+2){k.style.fontSize='.88em';k.classList.add('flow-math')}
 }
}
window.addEventListener('resize',fitMath);
document.fonts?.ready.then(fitMath);
document.addEventListener('toggle',fitMath,true);
function printAll(){
 closeFiles();
 let paper=document.createElement('div');paper.id='printout';
 paper.innerHTML=TOPICS.map(t=>`<article><h2>№${t.id}. ${t.title}</h2><p>${t.prompt}</p>${t.sections.map((s,i)=>block(t,i,'print')).join('')}${notes(t)}</article>`).join('');
 document.body.append(paper);window.print();paper.remove();
}
function padded(n){return String(n).padStart(2,'0')}
function clock(ms){const s=Math.floor(ms/1000);return (s>=3600?padded(Math.floor(s/3600))+':':'')+padded(Math.floor(s/60)%60)+':'+padded(s%60)}
function shuffled(ar){let a=ar.slice();for(let i=a.length-1;i>0;i--){let k=Math.floor(Math.random()*(i+1));[a[i],a[k]]=[a[k],a[i]]}return a}
function btn(t,act,cl='primary',ic='',attrs=''){return `<button class="btn ${cl}" data-act="${act}" ${attrs}>${icon(ic)}${t}</button>`}
function link(t,to,cl='btn',ic=''){return `<a class="${cl}" href="#${to}">${icon(ic)}${t}</a>`}
function wrap(s){return `<div class="top">${s}</div>`}
function label(n){return '№'+n+' сұрақ'}
const lastExam=id=>state.history.find(x=>x.id===id);
const passed=id=>{let p=lastExam(id);return !!p&&p.marks.slice(0,4).every(m=>m===2)&&!p.hint};
const classified=id=>TOPICS[id-1].quiz.filter(q=>state.hits[q.id]?.right).length;
const mistakes=()=>ALL.filter(q=>state.hits[q.id]&&!state.hits[q.id].right).map(q=>q.id);
function track(n,max){return `<div class="track"><i style="width:${100*n/max}%"></i></div>`}
function pin(id){
 const has=state.pin.includes(id),txt=has?'Таңдаулыдан алып тастау':'Таңдаулыға қосу';
 return `<button class="square pin" data-act="pin:${id}" title="${txt}" aria-label="№${id}. ${txt}" aria-pressed="${has}">${icon('mark')}</button>`;
}
function applyTheme(){
 const dark=state.theme==='dark';
 document.documentElement.classList.toggle('dark',dark);
 $('#mode').innerHTML=icon(dark?'sun':'moon');
 $('#mode').title=dark?'Жарық режим':'Қараңғы режим';
 $('#mode').setAttribute('aria-label',$('#mode').title);
 $('meta[name=theme-color]').content=dark?'#101223':'#f6f7fb';
}
// Keep the navigation and its highlight mounted when the page content changes.
const activeTab='#nav a[aria-current]';
let navAnimation=null;
function placeIndicator(animate=false){
 const indicator=$('.nav-indicator'),target=$(activeTab),bar=$('#nav');
 if(!target||!indicator)return;
 const box=target.getBoundingClientRect(),root=bar.getBoundingClientRect();
 if(!box.width||!box.height)return;
 // Sample the visible position before interrupting a previous selection.
 const from=animate&&motionOK()?indicator.getBoundingClientRect():null;
 navAnimation?.cancel();
 navAnimation=null;
 Object.assign(indicator.style,{
  left:(box.left-root.left-bar.clientLeft)+'px',top:(box.top-root.top-bar.clientTop)+'px',
  width:box.width+'px',height:box.height+'px'
 });
 bar.classList.add('has-indicator');
 if(!from?.width)return;
 const dx=from.left+from.width/2-box.left-box.width/2;
 if(Math.abs(dx)<.5)return;
 const stretch=Math.min(Math.abs(dx)*.16,box.width*.22);
 const frame=(x,w,h)=>({transform:`translate3d(${x}px,0,0) scale(${w/box.width},${h})`});
 navAnimation=indicator.animate([
  frame(dx,from.width,from.height/box.height),
  frame(dx/2,(from.width+box.width)/2+stretch,.96),
  frame(0,box.width,1)
 ],{duration:Math.min(410,285+Math.abs(dx)*.22),easing:'cubic-bezier(.28,.08,.14,1)'});
}
function initMenu(){
 const nav=[['home','book','Теория'],['problems','file','Есептер'],['practice','layers','Жаттығу'],['exam','pencil','Емтихан'],['results','chart','Нәтиже']];
 const bar=$('#nav');
 bar.innerHTML='<span class="nav-indicator" aria-hidden="true"></span>'+
  nav.map(([id,i,t])=>`<a href="#${id}">${icon(i)}${t}</a>`).join('');
 const align=()=>placeIndicator(false);
 if(window.ResizeObserver){
  const observer=new ResizeObserver(align);
  observer.observe(bar);
  document.querySelectorAll('#nav a').forEach(a=>observer.observe(a));
 }else window.addEventListener('resize',align);
 window.matchMedia?.('(prefers-reduced-motion: reduce)').addEventListener?.('change',align);
 $('#savebtn').innerHTML=icon('save');
 $('#files').innerHTML=`<button data-act="print">${icon('file')}15 теорияны басып шығару</button><button data-act="printwork">${icon("file")}30 есепті басып шығару</button><button data-act="printhacks">${icon("bulb")}30 лайфхакты басып шығару</button>`+(location.protocol==='file:'?`<button data-act="local">${icon('phone')}Офлайн нұсқа ашық</button>`:`<a href="./Olymp-hacks.pdf" download>${icon("save")}30 лайфхак · PDF</a><a href="./index.html" download="Olimpiada.html">${icon('phone')}Офлайн нұсқа · HTML</a>`);
}
function menu(){
 const current=screen==='topic'?'home':screen;
 const next=$('#nav a[href="#'+current+'"]'),previous=$(activeTab);
 if(!next||previous===next)return;
 previous?.removeAttribute('aria-current');
 next.setAttribute('aria-current','page');
 placeIndicator(!!previous);
}
function closeFiles(){$('#files').hidden=true;$('#savebtn').setAttribute('aria-expanded','false')}
function graph(){
 return `<svg class="graph" viewBox="0 0 620 280" aria-hidden="true">
 <defs>
 <pattern id="net" width="36" height="36" x="202" y="221" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" fill="none" stroke="white" opacity=".19"/></pattern>
 <linearGradient id="fill" x1="0" x2="1" y2="1"><stop stop-color="#affffd" stop-opacity=".58"/><stop offset="1" stop-color="#90ffd6" stop-opacity=".18"/></linearGradient>
 </defs>
 <rect width="620" height="280" fill="url(#net)"/>
 <path d="M202 221L382 41Q292 221 202 221" fill="url(#fill)"/>
 <g fill="none" stroke="#e5eeff" stroke-width="1.6"><path d="M30 221H575l-9-4m9 4-9 4M202 280V9l-4 9m4-9 4 9"/>
 <path d="M202 41H382V221" stroke-dasharray="5 5" opacity=".7"/></g>
 
 <path d="M2 -1.2Q202 443.2 402 -1.2" stroke="#72f4df" stroke-width="3.7" fill="none"/>
 <path d="M143 280L423 0" stroke="#ffda87" stroke-width="3"/>
 <g stroke="white" stroke-width="2" fill="#067682"><circle cx="202" cy="221" r="5"/><circle cx="382" cy="41" r="5"/></g>
 <g font-family="Georgia,serif" font-size="21" font-style="italic" fill="white">
 <text x="174" y="22">y</text><text x="555" y="247">x</text><text x="182" y="247">0</text><text x="377" y="247">1</text><text x="181" y="48">1</text>
 <text x="245" y="116" fill="#ffe4a2" font-size="26">y = x</text>
 <text x="415" y="69" fill="#98ffee" font-size="26">y = x²</text>
 <text x="287" y="166" font-size="20">S</text>
 <text x="417" y="173" font-size="27">S = 1 / 6</text></g></svg>`;
}
function trig(id){
 const tan=id===5,f=[Math.sin,Math.cos,Math.tan][id-3],name=['sin','cos','tg'][id-3];
 const axis=(n)=>['−2π','−π','0','π','2π'][n+2];
 const points=Array.from({length:801},(_,i)=>{
  const x=(i-400)*Math.PI/200, v=f(x);
  if(Math.abs(v)>2.15)return '';
  return (i===0||Math.abs(f(x-Math.PI/200))>2.15?'M':'L')+(240+(i-400)*.55).toFixed(2)+' '+(128-50*v).toFixed(2)
 }).join('');
 return `<div class="trig">
 <svg role="img" aria-label="${name} x функциясының графигі" viewBox="0 0 480 246">
 <g stroke="currentColor" opacity=".15">${Array.from({length:9},(_,i)=>`<path d="M${20+i*55} 18V234"/>`).join('')}<path d="M16 78H464M16 178H464"/></g>
 <path d="M8 128H474l-7-4m7 4-7 4M240 238V6l4 7m-4-7-4 7" stroke="currentColor" fill="none"/>
 <g fill="currentColor" font-size="14"><text x="463" y="116">x</text><text x="248" y="17">y</text><text x="222" y="73">1</text><text x="213" y="195">−1</text>
 ${[-2,-1,0,1,2].map(i=>`<text text-anchor="middle" x="${i*110+240+(i===0?-10:0)}" y="148">${axis(i)}</text>`).join('')}</g>
 ${tan?[75,185,295,405].map(x=>`<path d="M${x} 18V234" stroke-dasharray="4 4" stroke="var(--red)"/>`).join(''):''}
 <path stroke="var(--a)" stroke-width="2.8" fill="none" d="${points}"/>
 <path id="guide" stroke="var(--green)" stroke-dasharray="4 3" stroke-width="2" fill="none"/><circle id="spot" r="5.5" fill="var(--green)" stroke="var(--panel)" stroke-width="2"/>
 </svg><label>Бұрышты өзгерт <input id="angle" type="range" min="-24" max="24" value="3" aria-label="Бұрыш, π/12 қадамымен"></label>
 <output id="coords" aria-live="polite"></output>${tan?'<p class="small">Қызыл үзік сызықтар — тік асимптоталар. Графиктің тік ауқымы шектеулі.</p>':''}</div>`
}
function initPlot(){
 const input=$('#angle');if(!input)return;
 const id=topic, fn=[Math.sin,Math.cos,Math.tan][id-3];
 const draw=()=>{
  const a=Number(input.value),x=240+110*a/12,v=fn(Math.PI*a/12),y=128-50*v;
  const undef=id===5&&Math.abs(a)%12===6;
  const val=undef?'анықталмаған':Number(v.toFixed(3)).toLocaleString('kk-KZ');
  const gcd=(a,b)=>b?gcd(b,a%b):a,d=gcd(Math.abs(a),12),num=Math.abs(a)/d,den=12/d;
  const label=!a?'0':(a<0?'−':'')+(num>1?num:'')+'π'+(den>1?'/'+den:'');
  $('#coords').textContent='x = '+label+'  ('+(a*15)+'°)   ·   '+['sin','cos','tg'][id-3]+' x '+(undef?'':'≈ ')+val;
  $('#spot').setAttribute('visibility',undef||Math.abs(v)>2.15?'hidden':'visible');
  $('#spot').setAttribute('cx',x);$('#spot').setAttribute('cy',undef?128:y);
  $('#guide').setAttribute('d',undef?'':`M${x} 128V${Math.min(235,Math.max(20,y))}${Math.abs(v)<=2.15?'H240':''}`);
 };
 input.oninput=draw;draw();
}
function tile(t){
 const done=passed(t.id);
 return `<article class="tile"><a href="#topic/${t.id}"><span class="eyebrow ${done?'done':''}">${done?icon('tick'):('№'+t.id)}<span class="wide">${done?'№'+t.id+' меңгерілді':'сұрақ'}</span></span><h3>${t.title}</h3><span class="formula">${math(t.formula)}</span></a>${pin(t.id)}</article>`;
}
function home(){
 let topics=TOPICS.filter(t=>filter==='all'||state.pin.includes(t.id));
 const resume=state.last&&TOPICS[state.last-1];
 return `<section class="hero">${graph()}<h1>Олимпиадалық<br>есептерді шешу</h1>
 <div class="heroStats">${TOPICS.length} сұрақ <i class="sep"></i> <a href="#problems">30 есеп</a> <i class="sep"></i> ${ALL.length} жаттығу</div>
 <div class="row">${link('30 лайфхак',hackLink(1),'btn','bulb')}
 ${link('Есептер','problems','btn ghost','file')}
 ${btn(state.exam?'Билетке оралу':'Билет алу','random','ghost','ticket')}</div></section>
 ${resume?link('Теорияны жалғастыру · №'+state.last,'topic/'+state.last,'textlink continueTheory','book'):''}
 <section aria-label="Тақырыптар"><div class="heading"><h2>Тақырыптар</h2><div class="chooser">
 <button data-act="filter:all" aria-pressed="${filter==='all'}">Барлығы</button><button data-act="filter:pin" aria-pressed="${filter==='pin'}">${icon('mark')}Таңдаулы${state.pin.length?' · '+state.pin.length:''}</button></div></div>
 ${topics.length?`<div class="tiles">${topics.map(tile).join('')}</div>`:`<div class="card stack"><h3>Таңдаулы тақырып жоқ</h3><p>Қайталағың келген сұрақтың жанындағы бетбелгіні бас.</p>${btn('Барлық сұрақтар','filter:all','secondary')}</div>`}</section>`;
}
let holes=[];
function openHole(n){return `<button class="hole open" data-act="hole:${n}" aria-label="Жауапты қайта жасыру">${math(holes[n])}</button>`}
function closedHole(n){return `<button class="hole" data-act="hole:${n}" aria-label="${n+1}-бос орындағы жауапты ашу">···</button>`}
function hole(t){holes.push(t);return closedHole(holes.length-1)}
function block(t,i,mode='full'){
 const s=t.sections[i];
 const content=s.lines.map(line=>{
   if(line.eq)return `<div class="eq">${mode==='hide'?hole(line.eq):math(line.eq)}</div>`;
   return '<p>'+math(line.p.replace(/\*([^*]+)\*/g,(_,term)=>mode==='hide'?hole(term):term))+'</p>'
 }).join('');
 return `<section class="reader"><h3>${s.title}</h3>${content}${[3,4,5].includes(t.id)&&i===3&&mode==='full'?trig(t.id):''}${mode==='rate'?rating(t,i):''}</section>`
}
function notes(t){return `<aside class="callout info"><b>Есте сақта</b><p>${math(t.note)}</p></aside>`}
function read(t){
 state.last=t.id;
 if(state.exam?.stage==='write'&&state.exam.id===t.id&&!state.exam.hint){
  state.exam.hint=true;flash('Үлгі жауапты аштың. Теория көмекпен жазылды деп белгіленеді.');
 }
 save();holes=[];
 const mode=['hide','cue'].includes(sub)?sub:'full';
 return wrap(`<div class="subhead">${link('Тақырыптар','home','textlink back','list')}<div class="flex">${pin(t.id)}<span class="eyebrow">${label(t.id)}</span></div></div>
 <div class="titleBlock"><h1>${t.title}</h1><div class="qprompt">${t.prompt}</div><p class="small citation">Емтихан материалы · ${t.page}-бет</p></div>
 <div class="studybar"><div class="chooser">${[['full','Толық жауап'],['hide','Жаттау'],['cue','Тірек сөздер']].map(([n,txt])=>`<a href="#topic/${t.id}/${n}" ${mode===n?'aria-current="page"':''}>${txt}</a>`).join('')}</div>
 ${btn('Осы сұрақпен билет алу','write:'+t.id,'primary','pencil')}</div>
 <div class="stack">
 ${mode==='full'?`<aside class="callout"><b class="flex">${icon('bulb')}Негізгі ой</b>${math(t.easy)}</aside>`:''}
 ${mode==='hide'?`<div class="callout stack"><p>Жасырын сөзді не формуланы алдымен қағазға жаз. Тексеру үшін бос орынды түрт.</p><div class="row">${btn('Бәрін ашу','allholes','sm')}<span class="small" id="opened"></span></div></div>`:''}
 ${mode==='cue'?`<p class="callout">Төрт тірек сөзге сүйеніп, жауабыңды қағазға түсір. Қиналған бөлімді түртіп, үлгісін көр.</p>${t.cues.map((cue,i)=>`<details class="card cueBox"><summary><span class="cue"><b>${i+1}</b>${cue}</span>${icon('down')}</summary>${block(t,i)}</details>`).join('')}`:
 `<div class="card">${t.sections.map((s,i)=>block(t,i,mode)).join('')}</div>`}
 ${mode==='full'?notes(t):''}
 </div>
 <div class="actions readend">${btn('Жаттығу · 4 тапсырма' ,'quiz:'+t.id,'secondary','layers') }${btn('Осы сұрақпен билет алу','write:'+t.id,'primary','pencil')}</div>
 <div class="row space readend">${link('Барлық сұрақтар','home','textlink','book')}${t.id<TOPICS.length?link('Келесі сұрақ · №'+(t.id+1),'topic/'+(t.id+1),'textlink'):link('Емтиханға өту','exam','textlink','ticket')}</div>`);
}
function updateHoles(){
 if(!$('#opened'))return;
 let n=document.querySelectorAll('.hole.open').length;
 $('#opened').innerText=n+' / '+holes.length+' ашылды';
 $('[data-act="allholes"]').textContent=n===holes.length?'Бәрін жасыру':'Бәрін ашу';
}
function options(type){
 return `<div class="card tasklist">${TOPICS.map(t=>`<button class="listbtn" data-act="${type}:${t.id}"><span class="num">${padded(t.id)}</span><b>${t.title}</b><span class="small">${type==='quiz'?classified(t.id)+' / 4':passed(t.id)?icon('tick'):icon('pencil')}</span></button>`).join('')}</div>`
}
function practice(){
 let miss=mistakes(),pending=state.quiz&&state.quiz.step<state.quiz.todo.length;
 return wrap(`<div class="titleBlock"><h1>Жаттығу</h1><p>Алдымен өз жауабыңды ойла. Нұсқаны таңдаған соң түсіндірмесі ашылады.</p></div>
 ${pending?`<div class="callout" style="margin-bottom:16px">${link('Жаттығуды жалғастыру · '+(state.quiz.step+1)+' / '+state.quiz.todo.length,'practice/session','textlink','play')}</div>`:''}
 <div class="card stack"><h3>Барлық тақырып бойынша</h3>
 <div class="row">${btn('Аралас жаттығу · '+ALL.length,'quiz:0','primary','layers') }${miss.length?btn('Қателерді қайталау · '+miss.length,'wrongs','secondary'):''}</div></div>
 <div class="heading"><h2>Тақырыпты таңда</h2><span class="small">Соңғы дұрыс жауаптар</span></div>${options('quiz')}`)
}
function startQuiz(ids,id,kind=''){
 if(!ids.length)return;
 const todo=shuffled(ids).map(n=>({n,options:shuffled([0,1,2])}));
 state.quiz={todo,id,kind,step:0,choices:[]};save();go('practice/session');
}
function activeQuiz(){
 const r=state.quiz;
 if(!r)return practice();
 let nr=r.step,total=r.todo.length;
 const missed=r.todo.filter((x,j)=>r.choices[j]!==0).map(x=>x.n);
 if(nr>=total){
  return wrap(`<div class="card stack"><span class="eyebrow">Жаттығу аяқталды</span><h1>${missed.length?'Қателерді қайталап көр':'Барлығы дұрыс!'}</h1>
  <div class="bigresult">${total-missed.length} / ${total}</div><p>Дұрыс жауаптар саны</p>${track(total-missed.length,total)}
  <div class="row">${missed.length?btn('Қателерді қайталау · '+missed.length,'repeat','primary'):btn('Билет алу',r.id?'write:'+r.id:'random','primary','pencil')}
  ${link('Басқа жаттығу','practice')}${link('Нәтиже','results','textlink','chart')}</div></div>
  ${missed.length?`<div class="heading"><h2>Қайталауға арналған сұрақтар</h2></div><div class="stack">${missed.map(n=>`<div class="card stack"><b>${math(ALL[n].q)}</b><p class="purple">${math(ALL[n].answers[0])}</p><p>${math(ALL[n].why)}</p>${link('№'+(1+Math.floor(n/4))+' теорияны оқу','topic/'+(1+Math.floor(n/4)),'textlink','book')}</div>`).join('')}</div>`:''}`);
 }
 const item=r.todo[nr],q=ALL[item.n],chosen=r.choices[nr],replied=chosen!==undefined;
 return wrap(`<div class="subhead">${link('Жаттығулар','practice','textlink back','layers')}<b>${nr+1} / ${total}</b></div>
 <div class="card">${track(nr+Number(replied),total)}
 <div style="margin-top:20px" class="small">№${1+Math.floor(item.n/4)} сұрақ · ${TOPICS[Math.floor(item.n/4)].title}</div>
 <h2 class="task">${math(q.q)}</h2>
 ${item.options.map((a,i)=>`<button class="option ${replied?(a===0?'good':chosen===a?'bad':''):''}" data-act="choose:${a}" ${replied?'disabled':''}><span class="num">${'ABC'[i]}</span><span class="text">${math(q.answers[a])}</span>${replied?(a===0?icon('tick'):a===chosen?icon('close'):''):''}</button>`).join('')}
 ${replied?`<div class="callout feedback ${chosen===0?'good':'bad'}" role="status"><strong>${chosen===0?'Дұрыс!':'Дұрыс жауап — '+math(q.answers[0])}</strong><p>${math(q.why)}</p></div><div class="actions">${btn(nr===total-1?'Нәтижені көру':'Келесі тапсырма','nextq','primary right')}</div>`:''}</div>`);
}
function pickAnswer(a){
 const r=state.quiz,j=r.step;
 if(r.choices[j]!==undefined||!r.todo[j])return;
 let n=r.todo[j].n;
 r.choices[j]=a;
 state.hits[n]={right:a===0,tries:1+(state.hits[n]?.tries||0)};
 save();render(false);
 const b=$('[data-act=nextq]');if(b){b.focus({preventScroll:true});if(b.getBoundingClientRect().bottom>window.innerHeight-85)b.scrollIntoView({block:'center'})}
}
function examIntro(){
 const left=state.deck?.length||0;
 return wrap(`<div class="titleBlock"><h1>Жазбаша емтихан</h1><p>Үш тапсырманы қағазға орында. Соңында үлгімен салыстырып, өзіңді 100 балдық шкаламен бағала.</p></div>
 <div class="card paperIntro"><div class="row space"><h2>Кездейсоқ билет</h2><span class="eyebrow">100 балл</span></div>
 ${['Теория сұрағы','1-деңгей · №1–15','2-деңгей · №16–30'].map((title,i)=>`<div class="drawLine"><b class="num">${i+1}</b><strong>${title}</strong><span class="small">${[20,30,50][i]} балл</span></div>`).join('')}
 <p style="margin-top:1em">Бір айналымда 15 билет бар. Сұрақтар мен есептер қайталанбайды.</p>
 ${btn(left?'Билет алу · '+(16-left)+' / 15':'Билет алу','random','primary','ticket')}</div>
 <details class="card cueBox readend"><summary>Теория сұрағын таңдау${icon('down')}</summary>
 <p class="small" style="margin:12px 0">Таңдаған сұрағыңа әр деңгейден бір есеп қосылады. Бұл билет негізгі айналымға кірмейді.</p>${options('write')}</details>`)
}
function startExam(id,retry){
 if(state.exam){
  if(!id||id===state.exam.id){go('exam');return}
  customAsk('Басқа билет ашылсын ба?','Аяқталмаған билеттің уақыты мен бағалары өшеді.','Жаңа билет',()=>{state.exam=null;startExam(id)});return
 }
 let position=0;
 if(!id){
  if(!state.deck?.length){
   state.workDeck=null;
   state.deck=shuffled(TOPICS.map(t=>t.id));
   if(state.deck[0]===state.history[0]?.id)state.deck.reverse();
  }
  position=16-state.deck.length;id=state.deck.shift();
 }
 const draw=()=>[0,15].map(offset=>shuffled(TOPICS.map(t=>t.id+offset)));
 if(position&&!state.workDeck)state.workDeck=draw();
 const problems=retry|| (position?state.workDeck:draw()).map(level=>level.shift());
 state.exam={id,position,problems,help:[false,false],start:Date.now(),spent:0,marks:Array(6).fill(null),hint:false,stage:'write'};
 save();go('exam');
}
function reviewActions(e){
 const n=e.marks.filter(m=>m!==null).length;
 return `<div class="row space readend"><span class="small" aria-live="polite">${n} / ${e.marks.length} бөлім бағаланды</span>${btn('Нәтижені сақтау','submit','primary','tick',n===e.marks.length?'':'disabled')}</div>`
}
function elapsed(e){return e.spent+(e.start?Math.max(0,Date.now()-e.start):0)}
function tick(){const el=$('#timer');if(el&&state.exam)el.textContent=clock(elapsed(state.exam))}
function rating(t,i){
 const e=state.exam,mark=e.marks[i];
 const title=i<4?math(t.sections[i].check):'Шешу жолын негіздеп, дұрыс жауап алдым · '+(i===4?30:50)+' балл';
 return `<div class="check"><b>${title}</b><div class="marks" role="group" aria-label="${i+1+'-бөлім'} бағасы">${['Толық','Жартылай','Жазбадым'].map((tag,k)=>`<button data-act="rate:${i}:${2-k}" class="${mark===2-k?['good','warm','bad'][k]:''}" aria-pressed="${mark===2-k}">${tag}</button>`).join('')}</div></div>`;
}
function exam(){
 const e=state.exam;
 if(!e)return examIntro();
 const t=TOPICS[e.id-1],writing=e.stage==='write';
 const time=`<div class="clock">${icon('timer')}<span id="timer">${clock(elapsed(e))}</span>${writing?`<button aria-label="${e.start?'Уақытты тоқтата тұру':'Жалғастыру'}" class="square" data-act="pause">${icon(e.start?'pause':'play')}</button>`:''}</div>`;
 const name=e.position?'Билет · '+e.position+' / 15':'Жаттығу билеті';
 const header=`<div class="paperHead"><h1>${writing?name:'Билетті тексеру'}</h1>${time}</div>`;
 if(writing){
  const cues=e.hint?`<div class="callout"><b>Теорияның тірек сөздері</b><p>${t.cues.join(' · ')}</p><span class="small">Теория көмекпен жазылды деп белгіленеді.</span></div>`:
   `<button class="textlink hintLink" data-act="hint">${icon('bulb')}Тірек сөздер</button>`;
return wrap(header+(e.start?`<section class="card paperPart"><div class="paperTitle"><b class="eyebrow">№${e.id} сұрақ</b><span class="small">Теория · 20 балл</span></div><h2>${t.prompt}</h2>${cues}</section>${examWork(e,false)}
   <div class="paperActions">${btn('Жазып болдым · Тексеру','finish','primary','tick')}</div>`:
   `<div class="card ticket stack"><h2>Уақыт тоқтатылды</h2>${btn('Жалғастыру','pause','primary','play')}</div>`)+
   `<div class="row space readend"><span class="small">Уақыт шектелмейді.</span><button data-act="leave" class="textlink">Билетті жабу</button></div>`);
 }
 return wrap(header+`<div class="titleBlock"><h2>${t.title}</h2><p>Жазған жауабыңды үлгімен салыстыр. Әр бөлімнен бір баға таңда.${e.problems?" Теорияның әр бөлігі 5 балл. Жартылай орындалған тапсырмаға балдың жартысы беріледі.":""}</p></div>
 <div class="card">${t.sections.map((s,j)=>block(t,j,'rate')).join('')}</div>
 ${examWork(e,true)}<div id="reviewActions">${reviewActions(e)}</div><button class="textlink readend" data-act="leave">Билетті жабу</button>`)
}
function summary(){
 const e=state.history[0];if(!e)return examIntro();
 const t=TOPICS[e.id-1],n=e.marks.filter(m=>m===2).length;
 return wrap(`<div class="card stack"><b class="eyebrow">Билет нәтижесі</b><h1>${t.title}</h1>
 <div class="bigresult">${gradeText(e)}</div><p>${e.problems?'Өзіндік баға':'Толық жазылған бөлімдер'} · ${clock(e.spent)} · ${assisted(e)?'Көмекпен':'Көмексіз'}</p>
 ${e.problems?`<h3>Теория · ${e.marks.slice(0,4).reduce((sum,m)=>sum+2.5*m,0).toLocaleString('kk-KZ')} / 20</h3>`:''}
 ${t.sections.map((s,i)=>`<div class="scoreLine"><span>${s.title}</span><b class="badge">${['Жазбадым','Жартылай','Толық'][e.marks[i]]}</b></div>`).join('')}
 ${examLinks(e)}<div class="row">${btn('Келесі билет','random','primary','ticket')}${btn('Қайта жазу','retry','secondary')}${link('Жауапты оқу','topic/'+e.id,'textlink','book')}${link('Нәтиже','results','textlink','chart')}</div></div>`)
}
function ticketHistory(){
 return state.history.length?`<details class="card readend"><summary>Соңғы билеттер</summary>${state.history.slice(0,10).map(e=>`<div class="drawLine"><a href="#topic/${e.id}">№${e.id}. ${TOPICS[e.id-1].title}</a><span class="small">${gradeText(e)} · ${clock(e.spent)}${assisted(e)?' · көмекпен':''}</span></div>`).join('')}</details>`:'';
}
function results(){
 const mastery=TOPICS.filter(t=>passed(t.id)).length, correct=ALL.filter(q=>state.hits[q.id]?.right).length, wrong=mistakes().length;
 const tries=state.history.length;
 const weak=TOPICS.filter(t=>lastExam(t.id)&&!passed(t.id));
 return wrap(`<div class="titleBlock"><h1>Нәтиже</h1><p>Теорияны меңгеру үшін төрт бөлімді де көмексіз толық жаз.</p></div>
 <div class="tally"><div class="card"><b>${mastery} / ${TOPICS.length}</b><span class="small">Меңгерілді</span></div><div class="card"><b>${correct} / ${ALL.length}</b><span class="small">Дұрыс жауап</span></div><div class="card"><b>${tries}</b><span class="small">Жазылған билет</span></div></div>
 ${ticketHistory()}
 ${state.history.some(e=>e.problems)?`<details class="card readend paperHistory"><summary>Есептер бойынша соңғы бағалар</summary>${PROBLEMS.map(p=>{
 const e=state.history.find(item=>item.problems?.includes(p.id));
 if(!e)return '';
 const i=e.problems.indexOf(p.id);
 return `<div class="scoreLine">${link('№'+p.id+' · '+p.title,workLink(p.id),'textlink')}<b class="badge">${e.marks[4+i]*(i?25:15)} / ${i?50:30}${e.help[i]?' · көмекпен':''}</b></div>`
 }).join('')}</details>`:''}
 ${wrong||weak.length?`<div class="card stack" style="margin-top:16px"><h3>Қайталауға қалды</h3><div class="row">${wrong?btn('Қате жауаптар · '+wrong,'wrongs','secondary','layers'):''}${weak.map(t=>link('№'+t.id+' тірек сөздер','topic/'+t.id+'/cue','btn sm','book')).join('')}</div></div>`:''}
 <div class="heading"><h2>Теория бойынша</h2></div>
 <div class="card tasklist">${TOPICS.map(t=>{
  let h=lastExam(t.id),count=classified(t.id);
  return `<div class="statline"><a href="#topic/${t.id}">№${t.id}. ${t.title}</a>
   <div class="row space small" style="margin-top:8px"><span>Жаттығу · ${count}/4</span>${h?`<span class="badge ${passed(t.id)?'good':'warm'}">Толық · ${h.marks.slice(0,4).filter(n=>n===2).length}/4 ${h.hint?' · көмекпен':''} · ${clock(h.spent)}</span>`:'<span>Билет жазылмады</span>'}</div>${track(count,4)}
   ${h?h.marks.slice(0,4).map((m,j)=>m<2?`<p class="small">${m===0?'Жазылмады':'Жартылай'} · ${t.cues[j]}</p>`:'').join(''):''}
  </div>`;
 }).join('')}</div>
 <p class="small" style="margin-top:15px">Теория бойынша соңғы баға мен жаттығудың соңғы жауабы есепке алынады. Нәтижелер осы браузерде сақталады.</p>
 <div class="row readend">${link('Жаттығуға өту','practice','btn primary','layers') }${link('Билет жазу','exam','btn','pencil')}
 ${tries||Object.keys(state.hits).length?'<button class="textlink right" data-act="reset">Нәтижені өшіру</button>':''}</div>`);
}
function go(s){if(location.hash==='#'+s)render();else location.hash=s}
// Animate only newly presented content. Timer ticks and local updates stay still.
const motionOK=()=>window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches && typeof main.animate==='function';
const activeChoice='.chooser :is([aria-current],[aria-pressed=true])';
function captureFlow(){
 if(!motionOK())return null;
 const rect=q=>$(q)?.getBoundingClientRect();
 return {route,screen,filterKey:$('.chooser [aria-pressed=true]')?.dataset.act,
  choice:rect(activeChoice),progress:rect('.top .track i')?.width};
}
function slideTab(old,selector){
 const node=$(selector);
 if(!old||!node)return;
 const box=node.getBoundingClientRect(),dx=old.left-box.left+(old.width-box.width)/2;
 if(!box.width||Math.abs(dx)<1)return;
 node.style.setProperty('--dx',dx+'px');
 node.style.setProperty('--ratio',old.width/box.width);
 node.classList.add('flow-tab');
}
function flowIn(before,top){
 if(!before)return;
 const ease='cubic-bezier(.18,.84,.22,1)';
 const lift=(node,dy,delay=0)=>node?.animate([{opacity:0,translate:'0 '+dy+'px'},{opacity:1,translate:'0 0'}],
  {duration:360,delay,easing:ease,fill:'backwards'});
 if(before.screen===screen)slideTab(before.choice,activeChoice);
 if(screen==='home'){
  if(top){
   const hero=$('.hero');
   hero.classList.add('arriving');
   lift(hero,12);
  }
  if(top||before.filterKey!=='filter:'+filter){
   document.querySelectorAll('.tiles .tile').forEach((card,i)=>{
    if(i<12)lift(card,16,Math.min(i*26,155));
   });
  }
  return;
 }
 if(!top){
  const bar=$('.top .track i');
  if(bar&&before.progress!=null&&$('.feedback')){
   const w=bar.getBoundingClientRect().width;
   bar.style.transformOrigin='left';
   if(w)bar.animate([{scale:before.progress/w+' 1'},{scale:'1 1'}],
     {duration:420,easing:ease});
   lift($('.option.good .ic'),5);
  }
  return;
 }
 if(screen==='topic'&&before.route.split('/')[1]===String(topic)&&before.screen==='topic'){
  lift($('.studybar + .stack'),8);
 }else{
  lift($('.top'),before.screen==='home'?18:10);
  document.querySelectorAll('.tally .card,.option').forEach((node,i)=>lift(node,8,i*32));
 }
}
function render(top=true){
 const before=captureFlow();
 route=location.hash.substring(1)||'home';
 const parts=route.split('/');screen=parts[0];topic=Number(parts[1]);sub=parts[2];
 if(!['home','topic','problems','practice','exam','results'].includes(screen)||screen==='topic'&&(!Number.isInteger(topic)||!TOPICS[topic-1]))screen='home';
 menu();closeFiles();
 const content=screen==='problems'?problem(parts):screen==='topic'?read(TOPICS[topic-1]):screen==='practice'?parts[1]==='session'?activeQuiz():practice():screen==='exam'?(parts[1]==='result'&&!state.exam?summary():exam()):screen==='results'?results():home();
 main.innerHTML=content;initPlot();fitMath();
 document.title=(screen==='topic'?TOPICS[topic-1].title:({problems:'Есептер',home:'Олимпиадалық есептерді шешу',practice:'Жаттығу',exam:'Жазбаша емтихан',results:'Нәтиже'})[screen])+' · Олимпиада';
 updateHoles();
 if(top){main.focus({preventScroll:true});window.scrollTo(0,0)}
 flowIn(before,top);
}
function action(key,el){
 const [a,v,b]=key.split(':'),n=+v;
 switch(a){
 case 'jump':$('.answer')?.scrollIntoView({block:'center'});break;
 case 'printwork':printWork();break;
 case 'printhacks':printWork(true);break;
 case 'print':printAll();break;
 case 'theme':state.theme=state.theme==='light'?'dark':'light';applyTheme();save();break;
 case 'files':$('#files').hidden=!$('#files').hidden;$('#savebtn').setAttribute('aria-expanded',String(!$('#files').hidden));break;
 case 'local':flash('Теория мен есептерді интернетсіз оқи аласың.');break;
 case 'pin':
  if(state.pin.includes(n))state.pin=state.pin.filter(i=>i!==n);else state.pin.push(n);
  save();flash(state.pin.includes(n)?'Таңдаулыға қосылды':'Таңдаулыдан алынды');
  if(screen==='home')render(false);else el.outerHTML=pin(n);
  if(motionOK())$('[data-act="pin:'+n+'"] .ic')?.animate([{transform:'scale(.65)'},{transform:'scale(1.26)'},{transform:'scale(1)'}],{duration:340,easing:'ease-out'});
  break;
 case 'filter':filter=v;render(false);break;
 case 'hole':el.outerHTML=el.classList.contains('open')?closedHole(n):openHole(n);updateHoles();fitMath();break;
 case 'allholes':{
  const show=document.querySelectorAll('.hole.open').length<holes.length;
  document.querySelectorAll('.hole').forEach((node,i)=>node.outerHTML=show?openHole(i):closedHole(i));updateHoles();fitMath();break
 }
 case 'quiz':startQuiz((n?TOPICS[n-1].quiz:ALL).map(x=>x.id),n);break;
 case 'wrongs':startQuiz(mistakes(),0,'missed');break;
 case 'repeat':{
  const q=state.quiz;startQuiz(q.todo.filter((x,i)=>q.choices[i]!==0).map(x=>x.n),q.id);break
 }
 case 'choose':pickAnswer(n);break;
 case 'nextq':if(state.quiz.step<state.quiz.choices.length){state.quiz.step++;save();render()}break;
 case 'write':startExam(n);break;
 case 'random':startExam(0);break;
 case 'pause':{
   const e=state.exam;if(e.start){e.spent=elapsed(e);e.start=0}else e.start=Date.now();save();render(false);break
 }
 case 'hint':state.exam.hint=true;save();render(false);break;
 case 'finish':{
   let e=state.exam;e.spent=elapsed(e);e.start=0;e.stage='check';save();render();break;
 }
 case 'retry':{
   const h=state.history[0];if(h)startExam(h.id,h.problems);break;
 }
 case 'rate':{
   const e=state.exam;
   if(!e||e.stage!=='check'||![0,1,2].includes(+b))break;
   e.marks[n]=+b;save();
   el.closest('.check').outerHTML=rating(TOPICS[e.id-1],n);
   $('#reviewActions').innerHTML=reviewActions(e);
   $('[data-act="'+key+'"]')?.focus({preventScroll:true});
   break;
 }
 case 'submit':if(state.exam?.stage==='check'&&state.exam.marks.every(m=>m!==null)){
  const entry=Object.assign({},state.exam,{when:Date.now()});
  state.history.unshift(entry);state.exam=null;save();go('exam/result')
 }break;

case 'leave':customAsk('Билетті жабасың ба?','Осы билетке жұмсаған уақыт пен бағалар сақталмайды.','Жабу',()=>{state.exam=null;save();go('exam')});break;
 case 'reset':customAsk('Нәтижелерді өшіресің бе?','Жаттығу жауаптары мен бағалар өшіп, билет айналымы жаңадан басталады. Таңдаулы тақырыптар сақталады.','Өшіру',()=>{state.hits={};state.quiz=null;state.history=[];state.deck=[];state.workDeck=null;save();render()});break;
 case 'yes':$('#popup').close();if(yesFunc)yesFunc();yesFunc=null;break;
 case 'cancel':$('#popup').close();yesFunc=null;break;
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');
 if(!e.target.closest('#savebtn'))closeFiles();
 if(el&&!el.disabled)action(el.dataset.act,el);
 if(e.target.closest('a[href="#home"]')&&filter!=='all'){filter='all';if(screen==='home')render(false);}
 if(e.target.closest('#nav a[aria-current]')&&e.target.closest('a').hash===location.hash)window.scrollTo(0,0);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeFiles()});
window.addEventListener('hashchange',()=>render());
window.addEventListener('pageshow',tick);setInterval(tick,500);
if('scrollRestoration' in history)history.scrollRestoration='manual';
save();applyTheme();initMenu();render();
