const refBook='М. Б. Тулегенова, У. К. Койлышов. «Комплекс айнымалы функциялар теориясы және амалдық есептеу». Алматы, 2017.';
const related=[1,1,1,1,1,1,11,3,14,6,7,3,13,14,2,1,11,11,1,7,13,2,2,15,14,4,4,5,4,6];
const workLink=id=>'problems/'+(id>15?2:1)+'/'+id;
const formula=tex=>'<div class="eq">'+math('$\\displaystyle '+tex+'$')+'</div>';
const source=p=>`<p class="small citation">${refBook} <b>${p.cite}</b></p>`;
const given=p=>`<p class="qprompt">${math(p.prompt)}</p>${formula(p.eq)}${p.id===4?errata(p):''}`;
const errata=p=>p.note?`<aside class="callout warm"><b>Ескерту</b><p>${math(p.note)}</p></aside>`:'';
function steps(p,short=false){
 return (short?p.brief:p.steps).map((s,i)=>`<section class="reader"><h3 class="cue"><b>${i+1}</b><span>${math(s.title)}</span></h3><p>${math(s.p)}</p>${s.eqs.map(formula).join('')}${short?'':diagram(p.id,i+1)}</section>`).join('');
}
const approach=p=>`<aside class="callout approach"><b class="row">${icon('bulb')}Неден бастаймыз?</b><p>${math(p.idea)}</p></aside>`;
const checkWork=p=>`<aside class="card checkpoint"><b class="eyebrow">Өзіңді тексер</b><p>${math(p.check)}</p>
 <details><summary>Түсіндірмесін көру${icon('down')}</summary><p>${math(p.why)}</p></details></aside>`;
const answer=p=>`<aside class="callout info answer"><b>Жауабы</b>${formula(p.answer)}</aside>`;
function workList(level){
 const group=PROBLEMS.slice((level-1)*15,level*15);
 return `<section><div class="row space"><h1>Есептер</h1><div class="row">${location.protocol==='file:'?btn('Басып шығару','printwork','sm','file'):`<a class="btn sm secondary" download href="./KT-30.pdf">${icon('save')}Толық PDF</a><a class="btn sm secondary" download href="./KT-answers.pdf">${icon('save')}Жауаптар PDF</a>`}</div></div>
 <div class="heading levels"><div class="chooser">${[1,2].map(i=>`<a href="#problems/${i}" ${level===i?'aria-current="page"':''}>${i}-деңгей · №${i===1?'1–15':'16–30'}</a>`).join('')}</div><span class="small">15 есеп · ${level===1?30:50} балл</span></div>
 <div class="workgrid">${group.map(p=>`<a class="card problemCard" href="#${workLink(p.id)}">
 <h3 class="cue"><b>${p.id}</b>${p.title}</h3>${formula(p.eq)}
 <span class="row space small"><span>${p.steps.length} қадам</span><span class="purple">Шешімін көру →</span></span></a>`).join('')}</div>
 <p class="small citation">${refBook}</p></section>`;
}
function problem(parts){
 const p=PROBLEMS[Number(parts[2])-1];
 if(!p)return workList(parts[1]==='2'?2:1);
 const num=p.id,level=num>15?2:1,base=workLink(num),mode=['short','try'].includes(parts[3])?parts[3]:'full';
 const e=state.exam;
 if(mode!=='try'&&e?.stage==='write'&&e.problems?.includes(num)&&!e.help[level-1]){
  e.help[level-1]=true;save();flash('Шешімді аштың. Бұл есеп көмекпен орындалды деп белгіленеді.');
 }
 const topicId=related[num-1];
 return wrap(`<div class="subhead">${link('Есептер','problems/'+level,'textlink back','list')}<span class="eyebrow">${level}-деңгей · ${level===1?30:50} балл</span></div>
 <div class="titleBlock"><h1>№${num}. ${p.title}</h1><div class="small">${p.cite}</div></div>
 <div class="card paperPart">${given(p)}</div>
 <div class="studybar"><div class="chooser">${[['full','Толық шешім'],['short','Қысқаша'],['try','Өзім шығарам']].map(([id,t])=>`<a href="#${base}/${id}" ${mode===id?'aria-current="page"':''}>${t}</a>`).join('')}</div></div>
 <div class="stack">${mode==='try'?`<div class="callout stack"><p>Есепті қағазға шығарып көр. Дайын болғанда жауабыңды шешіммен салыстыр.</p>
 ${e?.stage==='write'&&e.problems?.includes(num)?'':`<details class="firstHint"><summary>Алғашқы қадамға көмек${icon('down')}</summary><p>${math(p.idea)}</p></details>`}
 ${link('Шешімін ашу',base,'btn primary','book')}</div>`:
 `${num!==4?errata(p):''}${mode==='full'?approach(p):''}
 <div class="card worked"><div class="row space workbar"><b class="small">${(mode==='full'?p.steps:p.brief).length} қадам</b>
 <button class="textlink" data-act="toanswer">Жауапқа өту ${icon('down')}</button></div>${steps(p,mode==='short')}</div>
 ${answer(p)}${mode==='full'?checkWork(p):''}${link('Теория · '+TOPICS[topicId-1].title,'topic/'+topicId,'textlink','book')}`}</div>
 ${source(p)}
 <div class="row space readend">${num>1?link('← №'+(num-1),workLink(num-1),'btn secondary'):''}
 ${num<30?link('Келесі есеп · №'+(num+1)+' →',workLink(num+1),'btn primary'):link('Билет алу','exam','btn primary','ticket')}</div>`)
}
function printWork(){
 closeFiles();
 const paper=document.createElement('div');paper.id='printout';
 paper.innerHTML=PROBLEMS.map(p=>`<article><h2>№${p.id}. ${p.title}</h2>${given(p)}${p.id!==4?errata(p):''}${approach(p)}${steps(p)}${answer(p)}
 <p><b>Өзіңді тексер.</b> ${math(p.check)}</p><p>${math(p.why)}</p>${source(p)}</article>`).join('');
 document.body.append(paper);window.print();paper.remove();
}
const partsOf=e=>(e.problems||[]).map(id=>PROBLEMS[id-1]);
function examWork(e,review){
 return partsOf(e).map((p,i)=>`<section class="card paperPart readend"><div class="paperTitle"><b class="eyebrow">№${p.id} есеп</b><span class="small">${i+1}-деңгей · ${i?50:30} балл</span></div>
 ${given(p)}${e.help[i]?'<p class="small">Көмекпен орындалды</p>':''}
 ${review?`<div class="stack readend">${answer(p)}<details class="cueBox"><summary>Шешу жолы · ${p.cite}${icon('down')}</summary>${p.id===4?'':errata(p)}${steps(p)}</details></div>${rating(null,4+i)}`:''}</section>`).join('')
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

// A single scale on both axes keeps distances and the radii of the contours comparable.
function radiusNote(r){
 if(r===1||r===2)return 'Контур '+(r===1?'1':'−2i')+' полюсі арқылы өтеді. Бұл жағдайда кәдімгі контурлық интеграл анықталмайды.';
 return r<1?'Екі полюс те сыртта. Интеграл нөлге тең.':r<2?'Тек 1 нүктесі іште. −2i нүктесі сыртта.':'Екі полюс те іште. Екеуінің де үлесін қосамыз.';
}
function diagram(id,step){
 const at={13:5,20:1,21:2,24:8,26:4,27:3,29:2};
 if(at[id]!==step)return '';
 const compare=id===13||id===21,r=id===13 ? 0.5 : 3;
 const point=(x,y,name,dx=10,dy=-10,ink='var(--red)')=>`<circle cx="${x}" cy="${y}" r="4.7" fill="${ink}"/><text x="${x+dx}" y="${y+dy}">${name}</text>`;
 let region='',marks='',caption='',controls='';
 if(compare){
  region=`<circle class="radiusDisk" r="${r*32}"/>`;
  marks=point(32,0,'1',-4,-12)+point(0,64,'−2i',11,6);
  caption='Бастапқы радиус '+String(r).replace('.',',')+'. Радиусты өзгертіп, №13 пен №21 есептерін салыстыр.';
  controls=`<label>Радиус <output>${String(r).replace('.',',')}</output><input type="range" aria-label="Шеңбер радиусы" min="0.5" max="3.5" step="0.5" value="${r}" class="radiusRange"></label><p class="radiusNote" aria-live="polite">${radiusNote(r)}</p>`;
 }else if(id===20){
  region='<circle r="87" fill="none" stroke-dasharray="4 6" opacity=".4"/><path d="M87 0A87 87 0 0 0 0 -87" stroke-width="4" fill="none"/><path d="m56 -67 13 3 -7 9Z" fill="var(--a)"/>';
  marks=point(87,0,'1',6,20,'var(--green)')+point(0,-87,'i',9,-7,'var(--green)');
  caption='Қозғалыс 1 нүктесінен басталып, i нүктесінде аяқталады. Бұрыш ширек айналымға өседі.';
 }else if(id===24){
  region='<path fill-rule="evenodd" d="M-100 0a100 100 0 1 0 200 0a100 100 0 1 0 -200 0M-50 0a50 50 0 1 0 100 0a50 50 0 1 0 -100 0" stroke-dasharray="5 3"/>';
  marks=point(-100,0,'−2',-23,-9)+point(100,0,'2',6,-11)+point(0,50,'−i',9,16)+point(0,-50,'i',9,-7)+point(75,0,'3/2',-12,23,'var(--green)');
  caption='Жасыл нүкте екі шеңбердің арасында жатыр. Боялған сақинаға шекаралардағы қызыл полюстер кірмейді.';
 }else if(id===26){
  region='<circle r="100"/>';
  marks=point(0,-25*Math.PI,'πi',11,6)+point(0,25*Math.PI,'−πi',11,6)+'<text x="105" y="19">4</text>';
  caption='±πi нүктелері радиусы 4 шеңбердің ішінде. Келесі ±3πi нүктелері шеңберден де, сызбадан да тыс жатыр.';
 }else if(id===27){
  region='<path d="M-110 0A110 110 0 0 1 110 0Z"/><path d="M44 0l-9 -5v10ZM-74 -81l12 -2 -6 -8Z" fill="var(--a)"/>';
  marks=point(-40,-60,'−2+3i',-51,19)+point(-40,60,'−2−3i',-53,18)+'<text x="-122" y="20">−R</text><text x="103" y="20">R</text>';
  caption='Нақты ось бойымен оңға, доғамен солға жүреміз. Тек жоғарғы полюс тұйық контурдың ішінде.';
 }else{
  region='<ellipse rx="118" ry="59"/>';
  marks=point(-59,0,'−1',-10,22)+point(59,0,'1',-4,22)+'<text x="122" y="-10">2</text><text x="-141" y="-10">−2</text><text x="9" y="-66">i</text>';
  caption='Эллипс нақты осьті −2 мен 2 нүктелерінде қиып өтеді. Полюстер −1 мен 1 нүктелерінде, яғни екеуі де іште.';
 }
 return `<figure class="contour"><svg aria-hidden="true" viewBox="-158 -132 316 266">
 <g fill="var(--as)" stroke="var(--a)" stroke-width="2.2">${region}</g>
 <path fill="none" stroke="currentColor" opacity=".58" stroke-width="1.3" d="M-148 0H148l-6 -4m6 4 -6 4M0 122V-126l-4 6m4 -6 4 6"/>
 <g fill="currentColor" font-size="15"><text x="137" y="-10">x</text><text x="10" y="-114">y</text>${compare?'<circle r="2.8"/>':'<text x="-18" y="19">0</text>'}${marks}</g>
 </svg><figcaption>${caption}${controls}</figcaption></figure>`;
}
document.addEventListener('input',e=>{
 if(!e.target.matches('.radiusRange'))return;
 const f=e.target.closest('figure'),r=Number(e.target.value);
 f.querySelector('.radiusDisk').setAttribute('r',r*32);
 f.querySelector('output').value=String(r).replace('.',',');
 f.querySelector('.radiusNote').textContent=radiusNote(r);
});
