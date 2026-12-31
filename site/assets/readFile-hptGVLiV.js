import{h}from"./build-KOLD-acJ.js";const f={amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" ",ndash:"-",mdash:"-",rsquo:"'",lsquo:"'",ldquo:'"',rdquo:'"',copy:""},x=e=>e.replace(/&(#x?[\da-f]+|\w+);/gi,(n,t)=>t[0]==="#"?String.fromCodePoint(/^#x/i.test(t)?parseInt(t.slice(2),16):Number(t.slice(1))):f[t.toLowerCase()]??n),g=e=>x(e).replace(/[ \t]+/g," ").replace(/ ?\n ?/g,`
`).replace(/\n{3,}/g,`

`).trim(),y=e=>g(e.replace(/<(script|style|head)[\s\S]*?<\/\1>/gi,"").replace(/\s+/g," ").replace(/<\/(p|div|li|h\d|tr|section|article)>/gi,`

`).replace(/<br\s*\/?>/gi,`
`).replace(/<[^>]+>/g," "));function $(e){const n=e.split(`
`)[0],t=/\t/.test(n)?"	":/;/.test(n)?";":",",r=c=>{const s=[];let i="",u=!1;for(const l of c)l==='"'?u=!u:l===t&&!u?(s.push(i.trim()),i=""):i+=l;return[...s,i.trim()]},o=e.replace(/\r/g,"").split(`
`).filter(c=>c.trim()).map(r),a=o[0]??[];return o.slice(1).map(c=>c.map((s,i)=>s?`${a[i]?`${a[i]}: `:""}${s}`:"").filter(Boolean).join(". ")).join(`

`)}async function b(e,n){const t=new DataView(e),r=new Uint8Array(e);let o=r.length-22;for(;o>=0&&t.getUint32(o,!0)!==101010256;)o--;if(o<0)return;let a=t.getUint32(o+16,!0);const c=t.getUint16(o+10,!0);for(let s=0;s<c&&t.getUint32(a,!0)===33639248;s++){const i=t.getUint16(a+28,!0);if(new TextDecoder().decode(r.subarray(a+46,a+46+i))===n){const l=t.getUint16(a+10,!0)===8,w=t.getUint32(a+20,!0),p=t.getUint32(a+42,!0),d=p+30+t.getUint16(p+26,!0)+t.getUint16(p+28,!0),m=r.slice(d,d+w);return l?new Response(new Blob([m]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text():new TextDecoder().decode(m)}a+=46+i+t.getUint16(a+30,!0)+t.getUint16(a+32,!0)}}const U=e=>g(e.split("</w:p>").map(n=>[...n.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:(tab|br)\/?>/g)].map(t=>t[1]??" ").join("")).join(`
`));async function q(e){var t;const n=((t=/\.(\w+)$/.exec(e.name))==null?void 0:t[1].toLowerCase())??(e.type==="text/plain"?"txt":"");try{if(["txt","md","markdown","text"].includes(n))return(await e.text()).replace(/^#+ /gm,"");if(["csv","tsv"].includes(n))return $(await e.text());if(["html","htm"].includes(n))return y(await e.text());if(n==="docx"){const r=await b(await e.arrayBuffer(),"word/document.xml");return r?U(r):void 0}}catch{return}}function j(e){const n=e.account;return[{name:"Price list.csv",text:e.products.filter(r=>r.price>0).map(r=>`${r.name}: $${r.price.toLocaleString("en-US")}${r.about?`. ${r.about}`:""}`).join(`

`)},{name:"Hours and address.txt",text:`${h(e)}

We are at ${n.street}, ${n.town}, ${n.state} ${n.zip}. The phone is ${n.phone}, and the email is ${n.email}.`},{name:"Paying and changing.txt",text:`You can pay by card, check, cash or bank transfer. Every bill has a link, and you can pay right from your phone.

An appointment can be moved or cancelled until the evening before. Write back to the text you got, or call.

If something isn't right, tell us within a week, and we make it right.`}]}export{x as l,j as o,b as p,q as r};
