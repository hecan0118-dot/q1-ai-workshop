#!/bin/bash
# ============================================================
#  Q1 AI WORKSHOP · Judge Loading Animation
#  纯 bash + ANSI escape，无外部依赖
#  兼容 macOS 默认 Terminal / iTerm (bash 3.2+)
#  总时长约 9-11 秒
# ============================================================

ESC=$'\033'
RESET="${ESC}[0m"
BOLD="${ESC}[1m"

# 颜色帮助函数（256 色前景）
fg() { printf '%s' "${ESC}[38;5;${1}m"; }

# 开场：清屏 + 隐藏光标；退出时恢复光标
printf '%s' "${ESC}[2J${ESC}[H${ESC}[?25l"
trap 'printf "%s" "${ESC}[0m${ESC}[?25h"; echo' EXIT

# ------------------------------------------------------------
# 场景 1 · ASCII 大 logo「Q1 AI WORKSHOP」逐行点亮（紫→品红→青）
# ------------------------------------------------------------
LOGO_01='   ██████╗  ██╗       █████╗  ██╗'
LOGO_02='  ██╔═══██╗███║      ██╔══██╗ ██║'
LOGO_03='  ██║   ██║╚██║      ███████║ ██║'
LOGO_04='  ██║▄▄ ██║ ██║      ██╔══██║ ██║'
LOGO_05='  ╚██████╔╝ ██║      ██║  ██║ ██║'
LOGO_06='   ╚══▀▀═╝  ╚═╝      ╚═╝  ╚═╝ ╚═╝'
LOGO_07='██╗    ██╗ ██████╗ ██████╗ ██╗  ██╗███████╗██╗  ██╗ ██████╗ ██████╗ '
LOGO_08='██║    ██║██╔═══██╗██╔══██╗██║ ██╔╝██╔════╝██║  ██║██╔═══██╗██╔══██╗'
LOGO_09='██║ █╗ ██║██║   ██║██████╔╝█████╔╝ ███████╗███████║██║   ██║██████╔╝'
LOGO_10='██║███╗██║██║   ██║██╔══██╗██╔═██╗ ╚════██║██╔══██║██║   ██║██╔═══╝ '
LOGO_11='╚███╔███╔╝╚██████╔╝██║  ██║██║  ██╗███████║██║  ██║╚██████╔╝██║     '
LOGO_12=' ╚══╝╚══╝  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚═╝     '

# 霓虹渐变色带：紫 → 品红 → 青
NEON_COLORS="93 99 135 171 207 201 200 199 164 128 45 51"

echo
# 第一遍：暗色骨架（未点亮状态）
i=1
while [ $i -le 12 ]; do
  eval "line=\$LOGO_$(printf '%02d' $i)"
  printf '%s%s%s\n' "$(fg 236)" "$line" "$RESET"
  i=$((i+1))
done

# 第二遍：光标回到 logo 顶部，逐行霓虹点亮
printf '%s' "${ESC}[12A"
i=1
for c in $NEON_COLORS; do
  eval "line=\$LOGO_$(printf '%02d' $i)"
  printf '\r%s%s%s%s\n' "$BOLD" "$(fg "$c")" "$line" "$RESET"
  sleep 0.12
  i=$((i+1))
done
printf '\n%s%s        ⚡ T E E N   B O O T C A M P   ·   J U D G E   M O D E ⚡%s\n\n' "$BOLD" "$(fg 219)" "$RESET"
sleep 0.6

# ------------------------------------------------------------
# 场景 2 · SCANNING PROJECT... 矩阵雨扫描（约 2 秒）
# ------------------------------------------------------------
printf '%s%s ▶ SCANNING PROJECT ...%s\n\n' "$BOLD" "$(fg 51)" "$RESET"

MATRIX_CHARS='01<>/\#$%&@*+=?;:^~10110101'
frame=0
while [ $frame -lt 14 ]; do
  row=''
  col=0
  while [ $col -lt 58 ]; do
    r=$((RANDOM % 10))
    idx=$((RANDOM % ${#MATRIX_CHARS}))
    ch=${MATRIX_CHARS:$idx:1}
    if [ $r -lt 1 ]; then
      row="${row}${ESC}[1m${ESC}[38;5;231m${ch}"        # 高亮白：雨头
    elif [ $r -lt 4 ]; then
      row="${row}${ESC}[0m${ESC}[38;5;48m${ch}"          # 亮绿
    elif [ $r -lt 6 ]; then
      row="${row}${ESC}[0m${ESC}[38;5;41m${ch}"          # 中绿
    elif [ $r -lt 8 ]; then
      row="${row}${ESC}[0m${ESC}[38;5;29m${ch}"          # 暗绿
    else
      row="${row}${ESC}[0m${ESC}[38;5;236m."             # 底噪
    fi
    col=$((col+1))
  done
  printf ' %s%s\n' "$row" "$RESET"
  sleep 0.13
  frame=$((frame+1))
done
printf '\n %s%s✔ SCAN COMPLETE — 作品已捕获，无处可逃%s\n\n' "$BOLD" "$(fg 48)" "$RESET"
sleep 0.5

# ------------------------------------------------------------
# 场景 3 · 五维进度条依次充能
# ------------------------------------------------------------
printf '%s%s ▶ CHARGING JUDGMENT MATRIX ...%s\n\n' "$BOLD" "$(fg 213)" "$RESET"

charge_bar() {
  # $1=emoji  $2=标签  $3=颜色  $4=权重
  local emoji="$1" label="$2" color="$3" weight="$4"
  local width=24 step=0
  while [ $step -le $width ]; do
    local bar='' j=0
    while [ $j -lt $width ]; do
      if [ $j -lt $step ]; then bar="${bar}█"; else bar="${bar}░"; fi
      j=$((j+1))
    done
    local pct=$((step * 100 / width))
    printf '\r  %s %s%-10s%s %s%s%s%s %3d%%  %s' \
      "$emoji" "$BOLD" "$label" "$RESET" \
      "$(fg "$color")" "$bar" "$RESET" "$BOLD" "$pct" "$weight"
    sleep 0.018
    step=$((step+1))
  done
  printf '%s\n' "$RESET"
}

charge_bar '🎯' '选题贴合' 199 '(20%)'
charge_bar '📚' '学习掌握' 135 '(20%)'
charge_bar '✅' '完成度'   48  '(25%)'
charge_bar '🎨' '审美体验' 220 '(15%)'
charge_bar '⚙️ ' '技术力'   51  '(20%)'
echo
sleep 0.4

# ------------------------------------------------------------
# 场景 4 · JUDGMENT INCOMING 闪烁三下收尾
# ------------------------------------------------------------
MSG='⚡ J U D G M E N T   I N C O M I N G ⚡'
blink=0
while [ $blink -lt 3 ]; do
  printf '\r        %s%s%s%s' "$BOLD" "$(fg 201)" "$MSG" "$RESET"
  sleep 0.28
  printf '\r%60s' ' '
  sleep 0.18
  blink=$((blink+1))
done
printf '\r        %s%s%s%s\n\n' "$BOLD" "$(fg 51)" "$MSG" "$RESET"
printf '  %s╔══════════════════════════════════════════╗%s\n' "$(fg 135)" "$RESET"
printf '  %s║%s   %sQ1 评审官已就位 · 亮出你的作品吧%s        %s║%s\n' \
  "$(fg 135)" "$RESET" "${BOLD}$(fg 219)" "$RESET" "$(fg 135)" "$RESET"
printf '  %s╚══════════════════════════════════════════╝%s\n' "$(fg 135)" "$RESET"

exit 0
