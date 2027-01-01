const s=(...n)=>({step:i=>n.includes(i.kind)?null:i}),t=(n,...i)=>({step:d=>n[d.kind]?{id:d.id,kind:"task",label:"Add a task",text:n[d.kind]}:i.includes(d.kind)?null:d});export{t as b,s as w};
