# -*- coding: utf-8 -*-
# 以 DAY1 学生版 HTML 为模板，换入 DAY3 幻灯片数据，产出 DAY3 学生版。
import json
BOOK='/Users/cuiqq/Desktop/AI教学/板书'
DATA=BOOK+'/_src/day3_student.json'
TPL =BOOK+'/DAY1板书-学生版.html'
OUT =BOOK+'/DAY3板书-学生版.html'
slides=json.load(open(DATA,encoding='utf-8'))
html=open(TPL,encoding='utf-8').read()
A='const SLIDES=' ; B=';\nconst ACC='
i=html.index(A)+len(A); j=html.index(B)
head,tail=html[:i],html[j:]
def swap(s):
    return (s.replace('DAY 1','DAY 3')
             .replace('DAY1 学生板书','DAY3 学生板书')
             .replace('DAY1 板书','DAY3 板书'))
head,tail=swap(head),swap(tail)
slides_js=json.dumps(slides,ensure_ascii=False).replace('</','<\\/')
out=head+slides_js+tail
open(OUT,'w',encoding='utf-8').write(out)
from collections import Counter
assert 'DAY 1' not in out,'DAY 1 残留'
assert out.count('</script>')==1,'</script> 转义遗漏,闭合标签=%d'%out.count('</script>')
print('写入:',OUT,'·',len(slides),'页 ·',len(out.encode('utf-8'))//1024,'KB')
print('类型:',dict(Counter(s['type'] for s in slides)))
print('分节:',dict(Counter(s['section'] for s in slides)))
print('校验: 无 DAY 1 残留 ✓ · </script> 仅 1 ✓')
