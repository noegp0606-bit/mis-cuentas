// Versión independiente: guarda todo en el propio móvil (localStorage), sin servidor ni cuenta.
{
const KEY='mis-cuentas-v1';
const read=()=>JSON.parse(localStorage.getItem(KEY)||'{}');
const subs=new Set();
const emit=f=>{const o=read();f({docs:Object.entries(o).map(([id,d])=>({id,data:()=>d})),metadata:{fromCache:false}})};
const write=fn=>{const o=read();fn(o);localStorage.setItem(KEY,JSON.stringify(o));subs.forEach(emit)};
const col={doc:id=>({set:async d=>write(o=>{o[id]=d}),delete:async()=>write(o=>{delete o[id]})}),onSnapshot:f=>{subs.add(f);emit(f)}};
addEventListener('storage',e=>{if(e.key===KEY)subs.forEach(emit)});
const save=async({filename,data})=>{
 const file=new File([data],filename,{type:'text/csv'});
 if(navigator.canShare?.({files:[file]})){try{return await navigator.share({files:[file]})}catch(e){if(e.name==='AbortError')return;}}
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
window.claude={use:async n=>({db:{collection:()=>col},user:{id:async()=>'local'},downloads:{save}})[n]??null};
// Lee el CSV que exporta la propia app y añade solo lo que falta
const cells=t=>{const R=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=x}else if(x==='"')q=true;else if(x===';'){r.push(c);c=''}else if(x==='\n'){r.push(c);R.push(r);r=[];c=''}else if(x!=='\r')c+=x}if(c||r.length){r.push(c);R.push(r)}return R};
const sig=m=>[m.date,m.t,m.amount,m.cat,m.note].join('|');
window.importCSV=text=>{
 const R=cells(text.replace(/^\ufeff/,''));
 if((R.shift()||[]).join(';')!=='Fecha;Tipo;Categoría;Importe;Moneda;Nota')throw Error('formato');
 const clean=s=>s.replace(/^'(?=[=+\-@])/,'');
 const rows=R.filter(r=>r.length>=6).map(r=>({kind:'mov',date:r[0],t:r[1]==='Ingreso'?'i':'g',cat:clean(r[2])||'Otros',amount:Math.abs(Math.round(parseFloat(r[3].replace(',','.'))*100)),note:clean(r[5])}));
 if(rows.some(m=>!/^\d{4}-\d\d-\d\d$/.test(m.date)||!(m.amount>0)))throw Error('formato');
 let n=0;write(o=>{const have={};for(const d of Object.values(o))if(d.kind==='mov')have[sig(d)]=(have[sig(d)]||0)+1;
  rows.forEach((m,i)=>{if(have[sig(m)]>0){have[sig(m)]--;return}o['c'+Date.now().toString(36)+'-'+i]={...m,at:Date.now()-i};n++})});
 return{n,skip:rows.length-n}};
navigator.storage?.persist?.();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
}
