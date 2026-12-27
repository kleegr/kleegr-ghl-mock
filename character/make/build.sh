set -e; cd /home/user/char; D=dist; rm -rf $D; mkdir -p $D
node_modules/.bin/esbuild src/app.js --bundle --minify --format=iife --target=es2019 --outfile=$D/character.js --log-level=warning
cp mesh/{hands,gloves,man,light}.bin mesh/patch.json $D/; cp cap/{black,dark,gloss,glove,gold,hair,purple,skin,soft,velvet,white}.webp $D/; cp src/glass.webp $D/; cp voice/man.json $D/voice-man.json; cp voice/light.json $D/voice-light.json
python3 - <<'P'
import base64,os
D='dist/'; js=open(D+'character.js').read()
common=['glass.webp','patch.json','light.bin']+[c+'.webp' for c in 'black dark gloss glove gold hair purple skin soft velvet white'.split()]
for look,name,fs in(('man','Look 1, the man from the office',['hands.bin','man.bin','voice-man.json']),('light','Look 2, the living light',['gloves.bin','voice-light.json'])):
    data=','.join('"%s":"%s"'%(f,base64.b64encode(open(D+f,'rb').read()).decode()) for f in common+fs)
    open(D+name+'.html','w').write('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>%s</title><style>body{margin:0;padding:8px;background:#fff}</style></head><body><div id="k"></div><script>globalThis.KC_DATA={%s}</script><script>%s</script><script>KleegrCharacter.mount(document.getElementById("k"),{look:"%s"})</script></body></html>'%(name,data,js.replace('</script','<\\/script'),look))
P
ls -la $D | awk '{print $5,$9,$10,$11,$12,$13,$14}'
