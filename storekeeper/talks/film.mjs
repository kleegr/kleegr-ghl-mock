// node film.mjs film.mp4 name out.mp4 [voice.wav start]... : lays his mouth on the film, driven only by the sound
import {createCanvas,loadImage,ImageData} from '@napi-rs/canvas'; import {spawn,execFileSync} from 'child_process'; import fs from 'fs'; import {Mouth} from './mouth.js'; import {Lips} from './lips.js';
const [,,film,name,out,t0,t1,...v]=process.argv; const P=JSON.parse(fs.readFileSync(name+'.json')), I=await loadImage(name+'.png'); const m=new Mouth(P,I), L=new Lips();
const pr=execFileSync('ffprobe',['-v','error','-select_streams','v','-show_entries','stream=width,height','-of','csv=p=0',film]).toString().trim().split(',').map(Number), [W,H]=pr, A=+t0, B=+t1, SR=24000, S=new Float32Array(Math.ceil((B-A)*SR)+SR);
for(let i=0;i<v.length;i+=2){ const b=execFileSync('ffmpeg',['-v','error','-i',v[i],'-ar',SR,'-ac','1','-f','f32le','-'],{maxBuffer:1e9}); const x=new Float32Array(b.buffer,b.byteOffset,b.length>>2); const o=Math.round(+v[i+1]*SR); for(let j=0;j<x.length&&o+j<S.length;j++) S[o+j]+=x[j]; }
fs.writeFileSync('/tmp/v.f32',Buffer.from(S.buffer));
const dec=spawn('ffmpeg',['-v','error','-ss',A,'-i',film,'-t',B-A,'-r','25','-f','rawvideo','-pix_fmt','rgba','-']), enc=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r','25','-i','-','-f','f32le','-ar',SR,'-ac','1','-i','/tmp/v.f32','-shortest','-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac',out],{stdio:['pipe','inherit','inherit']});
const c=createCanvas(W,H), g=c.getContext('2d'); let buf=[],n=0,len=0,f=0; const size=W*H*4;
for await(const d of dec.stdout){ buf.push(d); len+=d.length; while(len>=size){ const all=Buffer.concat(buf), fr=all.subarray(0,size); buf=[all.subarray(size)]; len-=size; g.putImageData(new ImageData(new Uint8ClampedArray(fr),W,H),0,0);
  let r; for(let k=0;k<2;k++){ const e=Math.round((f/25+(k+1)/50)*SR); r=L.hear(S.subarray(Math.max(0,e-1024),e),SR,1/50); } m.draw(g,A+f/25,r,1/25); f++; if(!enc.stdin.write(Buffer.from(c.data()))) await new Promise(q=>enc.stdin.once('drain',q)); } }
enc.stdin.end(); await new Promise(q=>enc.on('close',q)); console.log(f,'frames');
