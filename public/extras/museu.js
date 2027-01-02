(async()=>{
const e=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n;};
const porta=document.getElementById('museu-entrada');
porta.onpointermove=v=>{const r=porta.getBoundingClientRect();porta.style.setProperty('--x',v.clientX-r.left+'px');porta.style.setProperty('--y',v.clientY-r.top+'px');};
try{const r=await (await fetch('/api/ranking')).json();
const L=(r.selecoes||[]).map(s=>({...s,copas:(s.copas||0)+(s.julesRimet||0)})).filter(s=>s.copas>0).sort((a,b)=>b.copas-a.copas||b.ultimaConquista-a.ultimaConquista);
if(!L.length)return;
const total=L.reduce((s,x)=>s+x.copas,0);
for(const [v,n] of [[total,'Copas conquistadas'],[L.length,'Seleções campeãs'],[L[0].copas,'Recorde: '+L[0].nome]]){const p=e('div','placa');p.append(e('strong',null,v),e('span',null,n));document.getElementById('museu-numeros').append(p);}
const obs=new IntersectionObserver(l=>l.forEach(x=>x.isIntersecting&&x.target.classList.add('vista')),{threshold:.2});
for(const s of L){const v=e('article','vitrine');if(s.bandeira){const i=e('img');i.src=s.bandeira;i.alt='';v.append(i);}
 v.append(e('div','tacas','🏆'.repeat(Math.min(s.copas,10))),e('div',null,s.copas===1?'1 título':s.copas+' títulos'));if(s.julesRimet)v.append(e('small',null,`inclui ${s.julesRimet} Jules Rimet`));
 v.append(e('div','base',s.nome));document.getElementById('museu-campeoes').append(v);obs.observe(v);}
}catch{}
})();
