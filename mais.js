const lucro=j=>(+j.valor||0)-(+j.material||0)-(+j.transporte||0)-(+j.ajudante||0);
const imgs=l=>(l||[]).map(f=>`<img alt="Foto" width="120" src="${esc(src(f))}">`).join('');
const card1=card;
card=j=>card1(j).replace('<div class="bar" data-id',`<p>Custos: ${money((+j.valor||0)-lucro(j))} · Lucro: <b>${money(lucro(j))}</b></p>${j.depois?.length?`<p>Depois:</p><div class="bar">${imgs(j.depois)}</div>`:''}<div class="bar" data-id`);
const rel0=tools.rel;
tools.rel=()=>{rel0();const g={};jobs.filter(j=>j.data.startsWith(String(y))).forEach(j=>(g[j.data.slice(5,7)]||=[]).push(j));
 $('#exc').insertAdjacentHTML('beforeend','<h3>Lucro por mês (valor menos custos)</h3>'+Object.keys(g).sort().map(k=>`<p>${M[k-1]}: <b>${money(g[k].reduce((a,j)=>a+lucro(j),0))}</b></p>`).join(''))};

let pend=null,pedidos=[],emp={};
const open0=openForm,put0=put;
openForm=j=>{pend=null;open0(j)};
put=async j=>{
 if($('#dlg').open){j.depois=[...(edit?.depois||[])];for(const f of $('#fotos2').files)j.depois.push(await photo(f))}
 await put0(j);
 if(pend&&$('#dlg').open){const id=pend;pend=null;await sb.from('pedidos').delete().eq('id',id);loadPed()}
};

const btn=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;$('header').append(b);return b};
btn('Portfólio',()=>show('<h2>Antes e depois</h2>'+(jobs.filter(j=>j.status==='Concluído'&&j.depois?.length).map(j=>`<div class="box"><h3>${esc(j.tipo)} · ${M[+j.data.slice(5,7)-1]} ${j.data.slice(0,4)}</h3><p>Antes</p>${imgs(j.fotos)}<p>Depois</p>${imgs(j.depois)}</div>`).join('')||'<p>Conclua um serviço e adicione fotos do depois.</p>')));

try{emp=JSON.parse(localStorage.getItem('empresa'))||{}}catch(e){}
btn('Minha empresa',()=>{
 show(`<h2>Dados para o PDF</h2><form class="form" id="ef">${[['nome','Nome'],['fone','Telefone'],['doc','CNPJ (opcional)'],['end','Endereço']].map(([k,l])=>`<label>${l}<input name="${k}" value="${esc(emp[k])}"></label>`).join('')}<label class="w">Logo<input type="file" id="logo" accept="image/*"></label><button class="p w">Salvar</button><p class="w" id="em" role="status"></p></form>`);
 $('#ef').onsubmit=async e=>{e.preventDefault();
  try{const n={...emp,...Object.fromEntries(new FormData(e.target))},f=$('#logo').files[0];
   if(f){const b=await createImageBitmap(f),k=Math.min(1,400/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);n.logo=c.toDataURL('image/png');n.r=c.height/c.width}
   if(window.sb){const r=await sb.from('empresa').upsert({id:1,dados:n});if(r.error)throw r.error}
   emp=n;localStorage.setItem('empresa',JSON.stringify(n));$('#em').textContent='Salvo.';
  }catch(x){$('#em').textContent='Não foi possível salvar.'}};
});
pdf=(j,rec)=>{
 if(rec&&j.pago!=='Pago'){$('#note').textContent='Marque o serviço como Pago antes de gerar o recibo.';return}
 const d=new jspdf.jsPDF(),t=rec?'Recibo':'Orçamento';let h=20;
 if(emp.logo){const w=Math.min(40,30/emp.r);d.addImage(emp.logo,'PNG',20,12,w,w*emp.r);h=50}
 d.setFontSize(16);d.text(emp.nome||'Carpintaria',20,h);d.setFontSize(10);
 const info=d.splitTextToSize([emp.fone,emp.doc&&'CNPJ: '+emp.doc,emp.end].filter(Boolean).join('  |  '),170);d.text(info,20,h+6);h+=12+info.length*5;
 d.setDrawColor(59,91,253);d.line(20,h,190,h);d.setFontSize(18);d.text(t,20,h+12);d.setFontSize(12);
 d.text(d.splitTextToSize([`Cliente: ${j.cliente}`,`Endereço: ${j.end||'-'}`,`Serviço: ${j.tipo}`,`Data do serviço: ${br(j.data)}`,j.med?`Medidas: ${j.med}`:'',`Valor: ${money(j.valor)}`,'',rec?`Recebi de ${j.cliente} o valor acima pelo serviço descrito.`:'Orçamento válido por 15 dias.','',`Emitido em ${br(T)}`,'','Assinatura: ______________________'].join('\n'),170),20,h+24);
 d.save(`${t}-${j.cliente}.pdf`)};

async function loadPed(){
 const r=await sb.from('pedidos').select('*').order('criado');
 if(r.error){$('#note').textContent='Não foi possível ler os pedidos. Execute o novo arquivo SQL.';return}
 pedidos=r.data;bp.textContent=`Pedidos (${pedidos.length})`;
}
let bp;
if(window.sb){
 bp=btn('Pedidos',async()=>{await loadPed();
  show('<h2>Pedidos de orçamento</h2>'+(pedidos.map((p,i)=>{const d=p.dados;return `<div class="box"><h3>${esc(d.cliente)} · ${esc(d.tipo)}</h3><p>${esc(d.fone)}<br>${esc(d.end)}<br>${esc(d.obs)}</p>${imgs(safe(d.fotos))}<div class="bar"><button data-ok="${i}">Agendar</button><button data-no="${i}">Recusar</button></div></div>`}).join('')||'<p>Nenhum pedido novo.</p>'))});
 const safe=l=>(Array.isArray(l)?l:[]).filter(f=>/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(f)).slice(0,3);
 $('#exc').onclick=async e=>{const {ok,no}=e.target.dataset;
  if(ok!==undefined){const p=pedidos[ok],d=p.dados;$('#ex').close();openForm({data:sel,ini:'08:00',fim:'12:00',status:'Agendado',cliente:String(d.cliente||''),fone:String(d.fone||''),end:String(d.end||''),tipo:String(d.tipo||''),obs:String(d.obs||''),fotos:safe(d.fotos)});pend=p.id;$('#dt').textContent='Agendar pedido'}
  if(no!==undefined){if(!e.target.dataset.sure){e.target.dataset.sure=1;e.target.textContent='Confirmar recusa';return}await sb.from('pedidos').delete().eq('id',pedidos[no].id);$('#ex').close();loadPed()}};
 btn('Copiar link para cliente',async()=>{const u=new URL('pedido.html',location.href).href;try{await navigator.clipboard.writeText(u);$('#note').textContent='Link copiado: '+u}catch(e){$('#note').textContent=u}});
 const start=async()=>{loadPed();const r=await sb.from('empresa').select('dados').eq('id',1).maybeSingle();if(r.data)emp=r.data.dados};
 sb.auth.onAuthStateChange((e,s)=>{if(s)setTimeout(start)});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ready)loadPed()});
}
render();
