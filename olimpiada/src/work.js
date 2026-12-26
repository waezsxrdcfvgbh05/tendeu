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
function workList(level){
 const group=PROBLEMS.slice((level-1)*15,level*15);
 return `<section><div class="row space"><h1>Есептер</h1><div class="row">${location.protocol==='file:'?btn('Басып шығару','printwork','sm','file'):`<a class="btn sm secondary" download href="./Olymp-30.pdf">${icon('save')}Толық PDF</a><a class="btn sm secondary" download href="./Olymp-answers.pdf">${icon('save')}Жауаптар PDF</a>`}</div></div>
 <div class="heading levels"><div class="chooser">${[1,2].map(i=>`<a href="#problems/${i}" ${level===i?'aria-current="page"':''}>${i}-деңгей · №${i===1?'1–15':'16–30'}</a>`).join('')}</div><span class="small">15 есеп · ${level===1?30:50} балл</span></div>
 <div class="workgrid">${group.map(p=>`<a class="card problemCard" href="#${workLink(p.id)}">
 <h3 class="cue"><b>${p.id}</b>${p.title}</h3>${formula(p.eq)}
 <span class="row space small"><span>${p.steps.length} қадам</span><span class="purple">Шешімін көру →</span></span></a>`).join('')}</div>
 <p class="small citation">${refBook}</p></section>`;
}
function problem(parts){
 const p=PROBLEMS[Number(parts[2])-1];
 if(!p)return workList(parts[1]==='2'?2:1);
 const num=p.id,level=num>15?2:1,base=workLink(num),mode=parts[3]==='try'?'try':'full';
 const e=state.exam;
 if(mode!=='try'&&e?.stage==='write'&&e.problems?.includes(num)&&!e.help[level-1]){
  e.help[level-1]=true;save();flash('Шешімді аштың. Бұл есеп көмекпен орындалды деп белгіленеді.');
 }
 const other=PROBLEMS[pairs[num-1]-1];
 return wrap(`<div class="subhead">${link('Есептер','problems/'+level,'textlink back','list')}<span class="eyebrow">${level}-деңгей · ${level===1?30:50} балл</span></div>
 <div class="titleBlock"><h1>№${num}. ${p.title}</h1><div class="small">${p.cite} · ${p.steps.length} қадам</div></div>
 <div class="card paperPart">${given(p)}</div>
 <div class="studybar"><div class="chooser">${[['full','Толық шешім'],['try','Өзім шығарам']].map(([id,t])=>`<a href="#${base}/${id}" ${mode===id?'aria-current="page"':''}>${t}</a>`).join('')}</div></div>
 <div class="stack">${mode==='try'?`<div class="callout stack"><p>Есепті қағазға шығарып көр. Дайын болғанда жауабыңды шешіммен салыстыр.</p>${link('Шешімін ашу',base,'btn primary','book')}</div>`:
 `<div class="row space"><h2>Шешу жолы</h2><button class="textlink" data-act="jump">Жауапқа өту ↓</button></div>${errata(p)}<div class="card">${steps(p)}</div>${answer(p)}${link('Ұқсас есеп · №'+other.id+'. '+other.title,workLink(other.id),'textlink','layers')}`}</div>
 ${source(p)}
 <div class="row space readend">${num>1?link('← №'+(num-1),workLink(num-1),'btn secondary'):''}
 ${num<30?link('Келесі есеп · №'+(num+1)+' →',workLink(num+1),'btn primary'):link('Билет алу','exam','btn primary','ticket')}</div>`)
}
function printWork(){
 closeFiles();
 const paper=document.createElement('div');paper.id='printout';
 paper.innerHTML=PROBLEMS.map(p=>`<article><h2>№${p.id}. ${p.title}</h2>${given(p)}${errata(p)}${steps(p)}${answer(p)}${source(p)}</article>`).join('');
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
