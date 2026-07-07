# -*- coding: utf-8 -*-
# 以 DAY1 学生版 HTML 为模板，换入 DAY2 幻灯片数据，产出 DAY2 学生版。
import json, sys
BOOK = '/Users/cuiqq/Desktop/AI教学/板书'
DATA = BOOK + '/_src/day2_student.json'
TPL  = BOOK + '/DAY1板书-学生版.html'
OUT  = BOOK + '/DAY2板书-学生版.html'

slides = json.load(open(DATA, encoding='utf-8'))
html = open(TPL, encoding='utf-8').read()

A = 'const SLIDES='
B = ';\nconst ACC='
i = html.index(A) + len(A)
j = html.index(B)
head, tail = html[:i], html[j:]

# 仅在模板部分替换 DAY 标识，避免动到即将插入的 DAY2 数据
def swap(s):
    return (s.replace('DAY 1', 'DAY 2')
             .replace('DAY1 学生板书', 'DAY2 学生板书')
             .replace('DAY1 板书', 'DAY2 板书'))
head, tail = swap(head), swap(tail)

# 关键：JSON 里若含 </script>（Three.js/GSAP CDN 原文）会提前关闭 HTML script 块。
# 在 JS 字符串上下文里 <\/ 等价于 </，但不会被 HTML 解析为闭合标签。
slides_js = json.dumps(slides, ensure_ascii=False).replace('</', '<\\/')
out = head + slides_js + tail
open(OUT, 'w', encoding='utf-8').write(out)

from collections import Counter
print('DAY2 学生版写入:', OUT)
print('页数:', len(slides), '· 大小', len(out.encode('utf-8'))//1024, 'KB')
print('类型分布:', dict(Counter(s['type'] for s in slides)))
# 校验：模板残留 DAY 1？
assert 'DAY 1' not in out, 'DAY 1 残留在输出中！'
print('校验: 无 DAY 1 残留 ✓')
