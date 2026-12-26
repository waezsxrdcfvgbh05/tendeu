"""Run python3 make_pdf.py to rebuild HTML and the two XeLaTeX handouts."""
from build import problems, Path
from tempfile import TemporaryDirectory
import subprocess, shutil, os
PRE=r'''\documentclass[11pt,a4paper]{article}
\usepackage[margin=18mm,top=16mm,bottom=15mm]{geometry}
\usepackage{fontspec,graphicx,amsmath,amssymb,xcolor,hyperref}
\setmainfont{Noto Sans}
\definecolor{Ink}{HTML}{182342}\definecolor{Blue}{HTML}{4240B6}
\definecolor{Mint}{HTML}{E1F7F1}\definecolor{Teal}{HTML}{076457}
\definecolor{Lilac}{HTML}{EFEEFF}\definecolor{Slate}{HTML}{506178}
\hypersetup{pdftitle={Комплекстік талдау. 30 есеп},colorlinks=true,linkcolor=Blue}
\pagestyle{empty}\setlength{\parindent}{0pt}
\setlength{\fboxsep}{8pt}\raggedright
\newcommand{\band}[2]{\par\colorbox{#1}{\parbox{\dimexpr\linewidth-2\fboxsep}{#2}}\par}
\newcommand{\topline}[1]{\textcolor{Blue}{\textbf{Талдау}}\hspace{10pt}\textcolor{Slate}{Комплекстік талдау}\hfill{\small\color{Blue}#1}\par\vspace{5pt}{\color{Blue}\hrule height 1pt}\vspace{13pt}}
\newcommand{\footline}[1]{\vfill{\color{Slate}\hrule}\vspace{6pt}{\color{Slate}\fontsize{8.4}{11}\selectfont М. Б. Тулегенова, У. К. Койлышов. Комплекс айнымалы функциялар теориясы және амалдық есептеу. 2017.\par\vspace{3pt}\textbf{#1}\hfill\thepage\par}}
\newcommand{\expr}[1]{\par\vspace{5pt}{\centering\color{Blue}$\displaystyle #1$\par}}
\newsavebox{\workbox}
\newcommand{\renderwork}{\par\ifdim\dimexpr\ht\workbox+\dp\workbox\relax>0.915\textheight
\makebox[\linewidth][c]{\resizebox*{!}{0.915\textheight}{\usebox{\workbox}}}\else\usebox{\workbox}\fi\par}
\begin{document}\color{Ink}
'''
def full(p):
    n=p['id']
    title='№'+str(n)+'. '+p['title']
    out=r'\pdfbookmark[1]{'+title+'}{n'+str(n)+'}\n'
    # Keep the final checks together with the longer calculations on page two.
    cut=len(p['steps'])//2 + (n in (9,14,15,16,17,23,25))
    for part,(start,end) in enumerate([(0,cut),(cut,len(p['steps']))],1):
        out+=r'\begin{lrbox}{\workbox}\begin{minipage}{\linewidth}\raggedright'
        out+=r'\topline{'+str(1+(n>15))+'-деңгей    /    '+('Есеп шарты' if part==1 else 'Шешімнің жалғасы')+'}\n'
        out+=r'{\fontsize{16}{21}\selectfont\bfseries '+title+r'\par}\vspace{9pt}'+'\n'
        if part==1:
            out+=r'\band{Lilac}{'+p['prompt']+r'\expr{'+p['eq']+'}}\n'
            if p['note']:
                out+=r'\vspace{8pt}{\small\color{brown!80!black}\textbf{Ескерту.} '+p['note']+r'\par}'+'\n'
            out+=r'\vspace{10pt}\textbf{\color{Blue}Неден бастаймыз?} '+p['idea']+r'\par'+'\n'
        for i,s in enumerate(p['steps'][start:end],start+1):
            out+=r'\vspace{11pt}{\color{Blue}\textbf{'+str(i)+'. '+s['title']+r'}}\par\vspace{3pt}'+s['p']+r'\par'+'\n'
            for eq in s['eqs']:out+=r'\expr{'+eq+'}\n'
        if part==2:
            out+=r'\vspace{12pt}\band{Mint}{\color{Teal}\textbf{Жауабы}\expr{'+p['answer']+'}}\n'
            out+=r'\vspace{11pt}\textbf{\color{Blue}Өзіңді тексер.} '+p['check']+r'\par\vspace{4pt}'+p['why']+r'\par'+'\n'
        out+=r'\end{minipage}\end{lrbox}\renderwork\footline{'+p['cite']+r'}\newpage'+'\n'
    return out
def key(group):
    out=r'\topline{Жауаптар   /   №'+str(group[0]['id'])+'–'+str(group[-1]['id'])+'}\n'
    for p in group:
        out+=r'\begin{minipage}{\linewidth}\textbf{\color{Blue}№'+str(p['id'])+r'}\quad{\small\textbf{'+p['title']+r'}}\hfill{\footnotesize\color{Slate}'+p['cite']+r'}\expr{'+p['answer']+r'}\end{minipage}\par\vspace{7pt}{\color{Lilac}\hrule height 1.5pt}\vfill'+'\n'
    return out+r'\footline{Комплекстік талдау   /   Жауаптар}\newpage'+'\n'
for name,body in [('KT-30',''.join(map(full,problems))),('KT-answers',''.join(key(problems[i:i+10]) for i in range(0,30,10)))]:
    with TemporaryDirectory() as tmp:
        file=Path(tmp,'print.tex')
        file.write_text(PRE+body+r'\end{document}')
        for _ in range(2):
            r=subprocess.run(['xelatex','-halt-on-error','-interaction=batchmode','print.tex'],cwd=tmp,env=dict(os.environ,XDG_CACHE_HOME=tmp,TEXMFVAR=tmp),stdout=subprocess.PIPE,stderr=subprocess.PIPE)
            log=Path(tmp,'print.log').read_text()
            if r.returncode:raise RuntimeError(log[-1400:])
        print(name,'\n'.join(x for x in log.splitlines() if 'Overfull' in x or 'Missing character' in x or 'Output written' in x))
        shutil.copyfile(Path(tmp,'print.pdf'),Path(name+'.pdf'))
