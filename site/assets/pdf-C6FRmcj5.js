const B=(t,s,n)=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([s],{type:n})),a.download=t,a.click(),setTimeout(()=>URL.revokeObjectURL(a.href),2e3)},F=t=>t.map(s=>s.map(n=>`"${n.replace(/"/g,'""')}"`).join(",")).join(`
`),j=t=>t.replace(/[^\x20-\x7e]/g,"").replace(/([\\()])/g,"\\$1");function x(t,s,n,a){const c=Math.max(1,Math.ceil(n.length/40)),$=[],l=[],o=e=>{l.push($.join("").length+9),$.push(`${l.length} 0 obj
${e}
endobj
`)},g=(e,r,i)=>{let p=36;return e.map((u,f)=>{const d=a[f],m=j(u).slice(0,Math.floor(d/4.6)),R=`BT /${i?"B":"F"} 9 Tf ${p} ${r} Td (${m}) Tj ET
`;return p+=d,R}).join("")};o("<< /Type /Catalog /Pages 2 0 R >>"),o(`<< /Type /Pages /Count ${c} /Kids [${Array.from({length:c},(e,r)=>`${5+r*2} 0 R`).join(" ")}] >>`),o("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"),o("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");for(let e=0;e<c;e++){const r=`BT /B 16 Tf 36 742 Td (${j(t)}) Tj ET
${g(s,714,!0)}0.8 w 36 706 m 576 706 l S
${n.slice(e*40,e*40+40).map((i,p)=>g(i,690-p*16,!1)).join("")}`;o(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${6+e*2} 0 R /Resources << /Font << /F 3 0 R /B 4 0 R >> >> >>`),o(`<< /Length ${r.length} >>
stream
${r}
endstream`)}const h=$.join(""),T=`%PDF-1.4
`;return`${T}${h}xref
0 ${l.length+1}
0000000000 65535 f 
${l.map(e=>`${String(e).padStart(10,"0")} 00000 n 
`).join("")}trailer << /Size ${l.length+1} /Root 1 0 R >>
startxref
${T.length+h.length}
%%EOF`}export{F as c,x as p,B as s};
