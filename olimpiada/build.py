from pathlib import Path
import re,json
def src(name): return Path('src',name).read_text()
pages=['51','51','51','52','52','52','53','53–54','54','55','55','55–56','56','56–57','57–58']
topics=[]
for i,chunk in enumerate(src('theory.kk').strip('#\n').split('\n#')):
    header,*lines=chunk.splitlines()
    title,formula,easy,note,prompt=header.split('@')
    sections=[]; quiz=[]
    for line in lines:
        if line.startswith('?'):
            q,a,b,c,why=line[1:].split('@')
            quiz.append(dict(id=i*4+len(quiz),q=q,answers=[a,b,c],why=why))
        else:
            name,check,*items=line.split('@')
            content=[]
            for text in items:
                if re.search('[А-яӘәҢңІіӨөҚқҰұҮүҒғҺһ]',text):
                    content.append(dict(p=text))
                else: content.append(dict(eq=r'$\displaystyle '+text+'$'))
            sections.append(dict(title=name,check=check,lines=content))
    assert len(sections)==len(quiz)==4
    topics.append(dict(id=i+1,title=title,formula='$'+formula+'$',prompt=' '.join(prompt.split()).rstrip('.')+'.',page=pages[i],easy=easy,note=note,sections=sections,cues=[s['title'] for s in sections],quiz=quiz))
assert len(topics)==15
data=json.dumps(topics,ensure_ascii=False)
problems=[]
for i,chunk in enumerate(src('problems.kk').strip('#\n').split('\n#')):
    header,*lines=chunk.splitlines()
    title,cite,prompt,eq,answer,*note=header.split('@')
    steps=[]
    for line in lines:
        name,prose,*eqs=line.split('@')
        steps.append(dict(title=name,p=prose,eqs=eqs))
    assert len(steps)>=5 and len(note)<=1
    problems.append(dict(id=i+1,title=title,cite=cite,prompt=prompt,eq=eq,answer=answer,note=''.join(note),steps=steps))
assert len(problems)==30
work='const PROBLEMS='+json.dumps(problems,ensure_ascii=False)+';\n'+src('work.js')+'\n'
html=src('layout.html').replace('@@STYLE@@',src('style.css')).replace('@@DATA@@',data)+work+src('app.js')+'\n</script>\n</body></html>'
assert '@@' not in src('app.js')
Path('index.html').write_text(html)
