"""Rebuild HTML and all three XeLaTeX handouts, or just HTML and the A5 guide with --hacks."""
from build import problems, Path
from tempfile import TemporaryDirectory
import subprocess, shutil, os, argparse
PRE=r'''\documentclass[11pt,a4paper]{article}
\usepackage[margin=18mm,top=16mm,bottom=15mm]{geometry}
\usepackage{fontspec,graphicx,amsmath,amssymb,xcolor,hyperref}
\setmainfont{Noto Sans}
\definecolor{Ink}{HTML}{182342}\definecolor{Blue}{HTML}{135F74}
\definecolor{Mint}{HTML}{E1F7F1}\definecolor{Teal}{HTML}{076457}
\definecolor{Lilac}{HTML}{EBF5FD}\definecolor{Slate}{HTML}{506178}
\hypersetup{pdftitle={Олимпиадалық есептерді шешу. 30 есеп},colorlinks=true,linkcolor=Blue}
\pagestyle{empty}\setlength{\parindent}{0pt}
\setlength{\fboxsep}{8pt}\raggedright
\newcommand{\band}[2]{\par\colorbox{#1}{\parbox{\dimexpr\linewidth-2\fboxsep}{#2}}\par}
\newcommand{\topline}[1]{\textcolor{Blue}{\textbf{Олимпиада}}\hspace{10pt}\textcolor{Slate}{Олимпиадалық есептерді шешу}\hfill{\small\color{Blue}#1}\par\vspace{4pt}{\color{Blue}\hrule height 1pt}\vspace{10pt}}
\newcommand{\footline}[1]{\vfill{\color{Slate}\hrule}\vspace{6pt}{\color{Slate}\fontsize{8.4}{11}\selectfont «Олимпиадалық есептерді шешу» емтихан материалы бойынша. 4-курс.\par\vspace{3pt}\textbf{#1}\hfill\thepage\par}}
\newcommand{\expr}[1]{\par\vspace{4pt}{\centering\color{Blue}$\displaystyle #1$\par}}
\newsavebox{\workbox}
\newcommand{\renderwork}{\par\ifdim\dimexpr\ht\workbox+\dp\workbox\relax>0.915\textheight
\makebox[\linewidth][c]{\resizebox*{!}{0.915\textheight}{\usebox{\workbox}}}\else\resizebox{\linewidth}{!}{\usebox{\workbox}}\fi\par}
\begin{document}\color{Ink}
'''
def full(p):
    n=p['id']
    out=r'\pdfbookmark[1]{№'+str(n)+'. '+p['title']+'}{n'+str(n)+'}\n'
    width='1.24' if n in (16,27) else ('1.1' if n in (17,18,19,22,23,24,25,28,29,30) else '')
    out+=r'\begin{lrbox}{\workbox}\begin{minipage}{'+width+r'\linewidth}\raggedright\topline{'+str(1+(n>15))+'-деңгей    /    '+p['cite']+'}\n'
    out+=r'{\fontsize{17}{22}\selectfont\bfseries №'+str(n)+'. '+p['title']+r'\par}\vspace{10pt}'+'\n'
    out+=r'\band{Lilac}{'+p['prompt']+r'\expr{'+p['eq']+'}}\n'
    if p['note']:
        out+=r'\vspace{8pt}{\small\color{brown!80!black}\textbf{Ескерту.} '+p['note']+r'\par}'+'\n'
    for i,s in enumerate(p['steps'],1):
        out+=r'\vspace{10pt}{\color{Blue}\textbf{'+str(i)+'. '+s['title']+r'}}\par\vspace{3pt}'+s['p']+r'\par'+'\n'
        for eq in s['eqs']:out+=r'\expr{'+eq+'}\n'
    out+=r'\vspace{14pt}\band{Mint}{\color{Teal}\textbf{Жауабы}\hfill$\displaystyle '+p['answer']+r'$\hfill\mbox{}}'
    return out+r'\end{minipage}\end{lrbox}\renderwork\footline{'+p['cite']+r'}\newpage'+'\n'
def key(group):
    out=r'\topline{Жауаптар   /   №'+str(group[0]['id'])+'–'+str(group[-1]['id'])+'}\n'
    for p in group:
        out+=r'\begin{minipage}{\linewidth}\textbf{\color{Blue}№'+str(p['id'])+r'}\quad{\small\textbf{'+p['title']+r'}}\hfill{\footnotesize\color{Slate}'+p['cite']+r'}\expr{'+p['answer']+r'}\end{minipage}\par\vspace{7pt}{\color{Lilac}\hrule height 1.5pt}\vfill'+'\n'
    return out+r'\footline{Олимпиадалық есептерді шешу   /   Жауаптар}\newpage'+'\n'
def shortcut(p):
    n, h = p['id'], p['hack']
    level = 1 if n <= 15 else 2
    page = r'https://waezsxrdcfvgbh05.github.io/tendeu/olimpiada/\#problems/'+str(level)+'/'+str(n)
    out = [
        r'\pdfbookmark[1]{№'+str(n)+'. '+h['title']+'}{hack'+str(n)+'}',
        r'\topline{'+str(level)+'-деңгей    /    '+p['cite']+'}',
        r'\begin{lrbox}{\workbox}\begin{minipage}{\linewidth}\raggedright',
        r'{\fontsize{15}{19}\selectfont\bfseries №'+str(n)+'. '+h['title']+r'\par}\vspace{9pt}',
        r'\band{Lilac}{\raggedright '+p['prompt']+r'\expr{'+p['eq']+'}}',
        r'\vspace{10pt}\textcolor{Blue}{\textbf{Идея.}} '+h['hint']+r'\par',
    ]
    for i,step in enumerate(h['parts'],1):
        out.append(r'\vspace{9pt}\textcolor{Blue}{\textbf{'+str(i)+r'.}}\enspace '+step['p']+r'\par')
        out.extend(r'\expr{'+eq+'}' for eq in step['eqs'])
    out.extend([
        r'\vspace{11pt}\band{Mint}{\raggedright\color{Teal}\textbf{Есте сақта.} '+h['tip']+'}',
        r'\end{minipage}\end{lrbox}\renderwork',
        r'\vfill{\color{Slate}\hrule}\vspace{6pt}{\small\href{'+page+r'}{\textbf{Толық шешімді ашу}}\hfill\color{Slate}\thepage\, /\, 30\par}\newpage'
    ])
    return '\n'.join(out)+'\n'

def make(name,body,pre=PRE):
    with TemporaryDirectory() as tmp:
        file=Path(tmp,'print.tex')
        file.write_text(pre+body+r'\end{document}')
        for _ in range(2):
            r=subprocess.run(['xelatex','-halt-on-error','-interaction=batchmode','print.tex'],cwd=tmp,env=dict(os.environ,XDG_CACHE_HOME=tmp,TEXMFVAR=tmp),stdout=subprocess.PIPE,stderr=subprocess.PIPE)
            log=Path(tmp,'print.log').read_text()
            if r.returncode:raise RuntimeError(log[-1400:])
        print(name,'\n'.join(x for x in log.splitlines() if 'Overfull' in x or 'Missing character' in x or 'Output written' in x))
        shutil.copyfile(Path(tmp,'print.pdf'),Path(name+'.pdf'))

if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--hacks', action='store_true', help='Rebuild only HTML and the A5 guide')
    if not parser.parse_args().hacks:
        make('Olymp-30',''.join(map(full,problems)))
        make('Olymp-answers',''.join(key(problems[i:i+10]) for i in range(0,30,10)))
    guide = (PRE.replace('11pt,a4paper','12pt,a5paper')
                .replace('margin=18mm,top=16mm,bottom=15mm','margin=10mm')
                .replace('Олимпиадалық есептерді шешу. 30 есеп','Олимпиада. 30 есепке арналған лайфхактар')
                .replace('Олимпиадалық есептерді шешу','30 лайфхак')
                .replace('linkcolor=Blue','linkcolor=Blue,urlcolor=Blue')
                .replace('0.915','0.887'))
    make('Olymp-hacks',''.join(map(shortcut,problems)),guide)
