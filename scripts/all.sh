#!/bin/sh
# Every check, one after the other, two at a time, on the show's day. Results: $OUT/<name>.txt and $OUT/_done (name, 0 = right, seconds). ONLY="a b c" runs only these.
# (ONLY goes no further than here: some checks read a word of that name themselves, and then they'd check nothing.)
# Three at a time make the talking ones fail for want of time, not for a mistake: run a red one again by itself before you believe it.
cd "$(dirname "$0")/.." || exit 1; OUT=${OUT:-/tmp/checks}; mkdir -p "$OUT"; : > "$OUT/_done"; export OUT TZ=America/New_York NODE_OPTIONS="--import $PWD/scripts/lib/showday.mjs"
for c in ${ONLY:-$(ls scripts/check-*.mjs | sed 's#.*/check-##; s#\.mjs##' | grep -v '^sell$\|^show$')}; do echo "$c"; done | xargs -P"${AT_ONCE:-2}" -I{} sh -c 's=$(date +%s); [ {} = quick ] && unset NODE_OPTIONS; env -u ONLY timeout 1200 node scripts/check-{}.mjs > "$OUT/{}.txt" 2>&1; echo "{} $? $(( $(date +%s) - s ))" >> "$OUT/_done"'
echo "ALL $(awk '$2!=0{print $1}' "$OUT/_done" | tr '\n' ' ')" >> "$OUT/_done"
