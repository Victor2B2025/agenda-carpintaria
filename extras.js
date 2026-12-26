document.body.insertAdjacentHTML('beforeend','<dialog id="ex"><div id="exc"></div><p><button onclick="ex.close()">Fechar</button></p></dialog>');
$('header').insertAdjacentHTML('beforeend','<button data-t="cli">Clientes</button><button data-t="rel">Relatórios</button><button data-t="mat">Materiais</button>');
const show=h=>{$('#exc').innerHTML=h;$('#ex').showModal()};
const sum=l=>money(l.reduce((a,j)=>a+(+j.valor||0),0));
const tools={
cli(){const g={};jobs.forEach(j=>(g[j.cliente.trim().toLowerCase()+'|'+(j.fone||'').replace(/\D/g,'')]||=[]).push(j));
 show('<h2>Clientes</h2>'+(Object.values(g).map(l=>`<details class="box"><summary><b>${esc(l[0].cliente)}</b> ${esc(l[0].fone)} (${l.length})</summary><p>Total: ${sum(l)}</p>${l.map(j=>`<p>${br(j.data)} · ${esc(j.tipo)} · ${money(j.valor)} · ${esc(j.status)} · ${esc(j.pago||'Pendente')}</p>`).join('')}</details>`).join('')||'<p>Nenhum cliente ainda.</p>'))},
rel(){const a=jobs.filter(j=>j.data.startsWith(String(y)));
 const table=(t,key)=>{const g={};a.forEach(j=>(g[key(j)]||=[]).push(j));return `<h3>${t}</h3><table width="100%"><tr><th align="left"></th><th>Total</th><th>Pago</th><th>Pendente</th></tr>${Object.entries(g).map(([k,l])=>`<tr><td>${esc(k)}</td><td>${sum(l)}</td><td>${sum(l.filter(j=>j.pago==='Pago'))}</td><td>${sum(l.filter(j=>j.pago!=='Pago'))}</td></tr>`).join('')}</table>`};
 show(`<h2>Faturamento ${y}</h2><p>Total agendado no ano: ${sum(a)}</p>`+table('Por mês',j=>M[+j.data.slice(5,7)-1])+table('Por tipo',j=>j.tipo))},
mat(){show(`<h2>Cálculo de material</h2><p>Com 10% de sobra.</p>
<h3>Rodapé</h3><div class="form"><label>Perímetro (m)<input id="rp" type="number"></label><label>Vãos de portas (m)<input id="rv" type="number" value="0"></label><label>Barra (m)<input id="rb" type="number" value="2.4"></label></div><b id="rr"></b>
<h3>Deck</h3><div class="form"><label>Comprimento (m)<input id="dc" type="number"></label><label>Largura (m)<input id="dl" type="number"></label><label>Largura da tábua (cm)<input id="dt2" type="number" value="10"></label><label>Folga (mm)<input id="df" type="number" value="5"></label><label>Tábua (m)<input id="db2" type="number" value="3"></label></div><b id="dr"></b>`);
 $('#exc').oninput=()=>{const v=i=>+$('#'+i).value||0;
  const r=Math.max(0,v('rp')-v('rv'))*1.1;$('#rr').textContent=r&&v('rb')>0?`${r.toFixed(1)} m = ${Math.ceil(r/v('rb'))} barras`:'';
  const w=v('dt2')/100+v('df')/1000,d=w>0?v('dc')*v('dl')/w*1.1:0;$('#dr').textContent=d&&v('db2')>0?`${d.toFixed(1)} m lineares = ${Math.ceil(d/v('db2'))} tábuas`:''}}};
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{$('#exc').oninput=null;tools[b.dataset.t]()});

const card0=card;
card=j=>card0(j).replace('<button data-a="edit">',`<span>${j.pago==='Pago'?'✅ Pago':'⏳ Pendente'}</span><a class="btn" data-x="orc">Orçamento PDF</a><a class="btn" data-x="rec">Recibo PDF</a><a class="btn" data-x="msg">Confirmar no WhatsApp</a><button data-a="edit">`);
function pdf(j,rec){
 if(rec&&j.pago!=='Pago'){$('#note').textContent='Marque o serviço como Pago (em Editar) antes de gerar o recibo.';return}
 const d=new jspdf.jsPDF(),t=rec?'Recibo':'Orçamento';d.setFontSize(20);d.text(t,20,22);d.setFontSize(12);
 const txt=[`Cliente: ${j.cliente}`,`Telefone: ${j.fone||'-'}`,`Endereço: ${j.end||'-'}`,`Serviço: ${j.tipo}`,`Data do serviço: ${br(j.data)}`,j.med?`Medidas: ${j.med}`:'',`Valor: ${money(j.valor)}`,'',rec?`Recebi de ${j.cliente} o valor acima pelo serviço descrito.`:'Orçamento válido por 15 dias.','',`Emitido em ${br(T)}`,'','Assinatura: ______________________'].join('\n');
 d.text(d.splitTextToSize(txt,170),20,38);d.save(`${t}-${j.cliente}.pdf`);
}
$('#list').addEventListener('click',e=>{const a=e.target.closest('[data-x]');if(!a)return;const j=jobs.find(x=>x.id===a.parentNode.dataset.id);
 if(a.dataset.x!=='msg')return pdf(j,a.dataset.x==='rec');
 let n=(j.fone||'').replace(/\D/g,'');if(n.length===10||n.length===11)n='55'+n;
 window.open(`https://wa.me/${n}?text=${encodeURIComponent(`Olá, ${j.cliente}! Confirmando: ${j.tipo} em ${br(j.data)} às ${j.ini}${j.end?', no endereço '+j.end:''}. Valor: ${money(j.valor)}. Podemos confirmar?`)}`,'_blank','noopener')});


if(SUPABASE_URL&&SUPABASE_KEY){
 const sb=window.sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY),urls={},ok=r=>{if(r.error)throw r.error;return r.data};
 const old=jobs;jobs=[];ready=false;$('#rs').hidden=true;render();
 src=f=>f.startsWith('data:')?f:urls[f]||'';
 const sign=async p=>{if(p.length)ok(await sb.storage.from('fotos').createSignedUrls(p,86400)).forEach(u=>urls[u.path]=u.signedUrl)};
 db={doc:path=>{const id=path.split('/')[1];return{
  set:async dados=>ok(await sb.from('servicos').upsert({id,dados})),
  delete:async()=>{const f=jobs.filter(j=>j.id===id).flatMap(j=>[...(j.fotos||[]),...(j.depois||[])]).filter(x=>!x.startsWith('data:'));ok(await sb.from('servicos').delete().eq('id',id));if(f.length)await sb.storage.from('fotos').remove(f)}}}};
 assets={upload:async blob=>{const p=crypto.randomUUID()+'.jpg';ok(await sb.storage.from('fotos').upload(p,blob,{contentType:'image/jpeg'}));await sign([p]);return{id:p}}};
 const load=async()=>{try{
   const l=ok(await sb.from('servicos').select('*')).map(r=>({...r.dados,id:r.id}));
   await sign(l.flatMap(j=>[...(j.fotos||[]),...(j.depois||[])]).filter(f=>!f.startsWith('data:')));
   jobs=l;ready=true;localStorage.setItem('cache',JSON.stringify(l));$('#note').textContent='Sincronizado.';
  }catch(e){try{jobs=JSON.parse(localStorage.getItem('cache'))||[]}catch(x){}ready=false;$('#note').textContent='Sem conexão com a nuvem: somente consulta.'}
  render()};
 $('header').insertAdjacentHTML('beforeend','<button id="up" hidden>Enviar serviços deste aparelho</button><button id="out">Sair</button>');
 $('#up').onclick=async()=>{try{for(const j of old)if(!jobs.some(x=>x.id===j.id))await put(j);$('#up').hidden=true}catch(e){$('#note').textContent='Falha ao enviar. Tente de novo.'}};
 $('#out').onclick=async()=>{await sb.auth.signOut();localStorage.removeItem('cache');location.reload()};
 document.body.insertAdjacentHTML('beforeend','<dialog id="login"><h2>Entrar</h2><form class="form"><label class="w">E-mail<input name="email" type="email" required></label><label class="w">Senha<input name="password" type="password" required></label><button class="p w">Entrar</button><p class="w" role="alert"></p></form></dialog>');
 const L=$('#login'),enter=async()=>{L.close();await load();$('#up').hidden=!ready||!old.some(j=>!jobs.some(x=>x.id===j.id))};
 L.oncancel=e=>e.preventDefault();
 L.querySelector('form').onsubmit=async e=>{e.preventDefault();const{error}=await sb.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)));if(error)L.querySelector('p').textContent='Não foi possível entrar. Confira e-mail, senha e internet.';else enter()};
 sb.auth.getSession().then(({data})=>data.session?enter():L.showModal());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ready)load()});
}else render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
