# -*- coding: utf-8 -*-
# 以 DAY1 学生版 HTML 为模板，换入「可视化三板斧」幻灯片数据 + 定制品牌文案。
import json
BOOK = '/Users/cuiqq/Desktop/AI教学/板书'
DATA = BOOK + '/_src/axes_slides.json'
TPL  = BOOK + '/DAY1板书-学生版.html'
OUT  = BOOK + '/可视化三板斧-板书.html'

slides = json.load(open(DATA, encoding='utf-8'))
html = open(TPL, encoding='utf-8').read()

# 换 SLIDES 数组（锚点：const SLIDES= ... ;\nconst ACC=）
A = 'const SLIDES='
B = ';\nconst ACC='
i = html.index(A) + len(A)
j = html.index(B)
head, tail = html[:i], html[j:]

# 品牌文案替换（只在模板部分）
def swap(s):
    return (s.replace('<title>DAY 1 板书 · 学生版 · Q1 AI Workshop</title>',
                      '<title>可视化三板斧 · 技能详解板书 · Q1 AI Workshop</title>')
             .replace('Q1 AI WORKSHOP · <b>DAY 1</b> · 板书',
                      'Q1 AI WORKSHOP · <b>可视化三板斧</b> · 技能详解')
             .replace('<h2>DAY 1 学生板书 · 目录</h2>',
                      '<h2>可视化三板斧 · 技能详解 · 目录</h2>'))
head, tail = swap(head), swap(tail)

# 关键：代码里的 </script> 会提前闭合 HTML script 块；<\/ 在 JS 字符串里等价。
slides_js = json.dumps(slides, ensure_ascii=False).replace('</', '<\\/')
out = head + slides_js + tail
open(OUT, 'w', encoding='utf-8').write(out)

from collections import Counter
assert 'DAY 1' not in out, 'DAY 1 品牌残留！'
assert out.count('</script>') == 1, '疑似 </script> 转义遗漏，实际闭合标签数=%d' % out.count('</script>')
print('写入:', OUT, '·', len(slides), '页 ·', len(out.encode('utf-8'))//1024, 'KB')
print('类型:', dict(Counter(s['type'] for s in slides)))
print('分节:', dict(Counter(s['section'] for s in slides)))
print('校验: 无 DAY 1 残留 ✓ · </script> 闭合标签仅 1 个 ✓')
