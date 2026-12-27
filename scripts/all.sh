#!/bin/sh
# Every check, one after the other, two at a time, on the show's day. Results: $OUT/<name>.txt and $OUT/_done (name, 0 = right, seconds). CHECKS="a b c" runs only these.
# Three at a time make the talking ones fail for want of time, not for a mistake: run a red one again by itself before you believe it. These start several programs of their own, so only one of
# them at a time (AT_ONCE=1): booth by-name cases days-big field-big fits guess leads made senses steps troubles visit visitors walk. `close` is for the form, while `FORM` (modules/close/offer.ts) is on; `here` for what stands there now.
unset ONLY; cd "$(dirname "$0")/.." || exit 1; OUT=${OUT:-/tmp/checks}; mkdir -p "$OUT"; : > "$OUT/_done"; export OUT TZ=America/New_York NODE_OPTIONS="--import $PWD/scripts/lib/showday.mjs"
for c in ${CHECKS:-$(ls scripts/check-*.mjs | sed 's#.*/check-##; s#\.mjs##' | grep -v '^sell$\|^show$\|^close$')}; do echo "$c"; done | xargs -P"${AT_ONCE:-2}" -I{} sh -c 's=$(date +%s); case {} in quick|store) unset NODE_OPTIONS;; esac; timeout 1200 env -u OUT node scripts/check-{}.mjs > "$OUT/{}.txt" 2>&1; echo "{} $? $(( $(date +%s) - s ))" >> "$OUT/_done"'
echo "ALL $(awk '$2!=0{print $1}' "$OUT/_done" | tr '\n' ' ')" >> "$OUT/_done"
