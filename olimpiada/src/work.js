const refBook='«Олимпиадалық есептерді шешу» · 4-курс емтиханы.';
const pairs=[2,1,26,5,6,7,8,9,7,11,10,13,14,13,20,17,16,19,18,15,22,23,22,25,24,27,26,30,14,28];
const workLink=id=>'problems/'+(id>15?2:1)+'/'+id;
const formula=tex=>'<div class="eq">'+math('$\\displaystyle '+tex+'$')+'</div>';
const source=p=>`<p class="small citation">${refBook} <b>${p.cite}</b></p>`;
const given=p=>`<p class="qprompt">${math(p.prompt)}</p>${formula(p.eq)}`;
const errata=p=>p.note?`<aside class="callout warm"><b>Ескерту</b><p>${math(p.note)}</p></aside>`:'';
function steps(p){
 return p.steps.map((s,i)=>`<section class="reader"><h3 class="cue"><b>${i+1}</b>${s.title}</h3><p>${math(s.p)}</p>${s.eqs.map(formula).join('')}</section>`).join('');
}
const answer=p=>`<aside class="callout info answer"><b>Жауабы</b>${formula(p.answer)}</aside>`;
const hackLink=id=>workLink(id)+'/hack';
const hint=p=>`<aside class="callout hackHint">
 <h2 class="row">${icon('bulb')}${p.hack.title}</h2><p>${math(p.hack.hint)}</p></aside>`;
function shortcut(p){
 const lines=p.hack.parts.map((s,i)=>`<div class="quickStep"><span class="num">${i+1}</span><div><p>${math(s.p)}</p>${s.eqs.map(formula).join('')}</div></div>`).join('');
 return `${hint(p)}<div class="card quickSteps">${lines}<aside class="tip"><b>Есте сақта</b><p>${math(p.hack.tip)}</p></aside></div>`;
}
function solution(p,mode){
 const id=p.id;
 if(mode==='try'){
  const writing=state.exam?.stage==='write'&&state.exam.problems?.includes(id);
  return `<div class="callout stack"><p>Есепті қағазға шығарып көр. Дайын болғанда жауабыңды шешіммен салыстыр.</p>
  ${writing?'':`<details class="tryHint"><summary>Алғашқы қадамға көмек${icon('down')}</summary><p>${math(p.hack.hint)}</p></details>`}
  <div class="row">${link('Толық шешім',workLink(id),'btn primary','book')}${link('Лайфхак',hackLink(id),'btn secondary','bulb')}</div></div>`;
 }
 const quick=mode==='hack';
 const content=quick?`${shortcut(p)}${id===28?'':errata(p)}`:
  `<a class="callout hackPreview" href="#${hackLink(id)}">${icon('bulb')}<span><b>Лайфхак</b>${p.hack.title}</span><span aria-hidden="true">→</span></a>
   <div class="row space"><h2>Шешу жолы</h2><button class="textlink" data-act="jump">Жауапқа өту ↓</button></div>${errata(p)}<div class="card">${steps(p)}</div>`;
 const other=PROBLEMS[pairs[id-1]-1];
 return `${content}${answer(p)}
  ${quick?link('Толық шешім · '+p.steps.length+' қадам',workLink(id),'textlink','book'):''}
  ${link('Ұқсас есеп · №'+other.id+'. '+other.title,quick?hackLink(other.id):workLink(other.id),'textlink','layers')}`;
}
function workList(level){
 const group=PROBLEMS.slice((level-1)*15,level*15);
 return `<section><div class="row space"><h1>Есептер</h1><div class="row problemFiles">${location.protocol==='file:'?btn('Басып шығару','printwork','sm','file')+btn('Лайфхактар','printhacks','sm','bulb'):`<a class="btn sm secondary" download href="./Olymp-hacks.pdf">${icon('save')}Лайфхактар PDF</a><a class="btn sm secondary" download href="./Olymp-30.pdf">${icon('save')}Толық PDF</a><a class="btn sm secondary" download href="./Olymp-answers.pdf">${icon('save')}Жауаптар PDF</a>`}</div></div>
 <div class="heading levels"><div class="chooser">${[1,2].map(i=>`<a href="#problems/${i}" ${level===i?'aria-current="page"':''}>${i}-деңгей · №${i===1?'1–15':'16–30'}</a>`).join('')}</div><span class="small">15 есеп · ${level===1?30:50} балл</span></div>
 <div class="workgrid">${group.map(p=>`<article class="card problemCard">
 <h3 class="cue"><b>${p.id}</b><a href="#${workLink(p.id)}">${p.title}</a></h3>${formula(p.eq)}
 <div class="row space small"><a class="hackLink" aria-label="№${p.id} · Лайфхак" href="#${hackLink(p.id)}">${icon('bulb')}Лайфхак</a><span class="purple">${p.steps.length} қадам →</span></div></article>`).join('')}</div>
 <p class="small citation">${refBook}</p></section>`;
}
function problem(parts){
 const p=PROBLEMS[Number(parts[2])-1];
 if(!p)return workList(parts[1]==='2'?2:1);
 const num=p.id,level=num>15?2:1,base=workLink(num),mode=['try','hack'].includes(parts[3])?parts[3]:'full';
 const e=state.exam;
 if(mode!=='try'&&e?.stage==='write'&&e.problems?.includes(num)&&!e.help[level-1]){
  e.help[level-1]=true;save();flash('Шешімді аштың. Бұл есеп көмекпен орындалды деп белгіленеді.');
 }
 const next=id=>workLink(id)+(mode==='full'?'':'/'+mode);
 return wrap(`<div class="subhead">${link('Есептер','problems/'+level,'textlink back','list')}<span class="eyebrow">${level}-деңгей · ${level===1?30:50} балл</span></div>
 <div class="titleBlock"><h1>№${num}. ${p.title}</h1><div class="small">${p.cite} · ${mode==='hack'?p.hack.parts.length:p.steps.length} қадам</div></div>
 <div class="card paperPart">${given(p)}</div>
 <div class="studybar"><div class="chooser">${[['full','Толық шешім'],['hack','Лайфхак'],['try','Өзім шығарам']].map(([id,t])=>`<a href="#${base}/${id}" ${mode===id?'aria-current="page"':''}>${t}</a>`).join('')}</div></div>
 <div class="stack">${solution(p,mode)}</div>
 ${source(p)}
 <div class="row space readend">${num>1?link('← №'+(num-1),next(num-1),'btn secondary'):''}
 ${num<30?link('Келесі есеп · №'+(num+1)+' →',next(num+1),'btn primary'):link('Билет алу','exam','btn primary','ticket')}</div>`)
}
function printWork(quick=false){
 closeFiles();
 const paper=document.createElement('div');paper.id='printout';
 paper.innerHTML=PROBLEMS.map(p=>`<article><h2>№${p.id}. ${p.title}</h2>${given(p)}${quick?shortcut(p):errata(p)+steps(p)}${answer(p)}${source(p)}</article>`).join('');
 document.body.append(paper);window.print();paper.remove();
}
const partsOf=e=>(e.problems||[]).map(id=>PROBLEMS[id-1]);
function examWork(e,review){
 return partsOf(e).map((p,i)=>`<section class="card paperPart readend"><div class="paperTitle"><b class="eyebrow">№${p.id} есеп</b><span class="small">${i+1}-деңгей · ${i?50:30} балл</span></div>
 ${given(p)}${e.help[i]?'<p class="small">Көмекпен орындалды</p>':''}
 ${review?`<div class="stack readend">${answer(p)}<details class="cueBox"><summary>Шешу жолы · ${p.cite}${icon('down')}</summary>${errata(p)}${steps(p)}</details></div>${rating(null,4+i)}`:''}</section>`).join('')
}
function points(e){
 return e.marks.reduce((sum,m,i)=>sum+m*(i<4?2.5:i===4?15:25),0).toLocaleString('kk-KZ');
}
function gradeText(e){
 return e.problems?points(e)+' / 100':e.marks.filter(m=>m===2).length+' / 4';
}
const assisted=e=>e.hint||e.help?.some(Boolean);
function examLinks(e){
 return partsOf(e).map((p,i)=>`<div class="scoreLine">${link('№'+p.id+' · '+p.title,workLink(p.id),'textlink')}<b class="badge">${e.marks[4+i]*(i?25:15)} / ${i?50:30}${e.help[i]?' · көмекпен':''}</b></div>`).join('');
}
