function f(p,$){const s=$.map(a=>a.map(n=>`"${n.replace(/"/g,'""')}"`).join(",")).join(`
`),t=document.createElement("a");t.href=URL.createObjectURL(new Blob([s],{type:"text/csv"})),t.download=`${p}.csv`,t.click(),URL.revokeObjectURL(t.href)}function h(p,$,s){const t=e=>e.replace(/\u2013/g,"-").replace(/[^\x20-\x7e]/g,"").replace(/[\\()]/g,"\\$&"),a=[];for(let e=0;e<Math.max(1,s.length);e+=46)a.push(s.slice(e,e+46));const n=["<< /Type /Catalog /Pages 2 0 R >>",`<< /Type /Pages /Kids [${a.map((e,c)=>`${4+c*2} 0 R`).join(" ")}] /Count ${a.length} >>`,"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];a.forEach((e,c)=>{const l=`BT /F1 16 Tf 48 748 Td (${t($)}) Tj /F1 10 Tf 0 -26 Td ${e.map(d=>`(${t(d)}) Tj 0 -14.500 Td`).join(" ")} ET`;n.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5+c*2} 0 R >>`,`<< /Length ${l.length} >>
stream
${l}
endstream`)});let o=`%PDF-1.4
`;const g=n.map((e,c)=>{const l=o.length;return o+=`${c+1} 0 obj
${e}
endobj
`,l}),i=o.length;o+=`xref
0 ${n.length+1}
0000000000 65535 f 
${g.map(e=>`${String(e).padStart(10,"0")} 00000 n 
`).join("")}trailer
<< /Size ${n.length+1} /Root 1 0 R >>
startxref
${i}
%%EOF`;const r=document.createElement("a");r.href=URL.createObjectURL(new Blob([o],{type:"application/pdf"})),r.download=`${p}.pdf`,r.click(),URL.revokeObjectURL(r.href)}export{h as a,f as s};
