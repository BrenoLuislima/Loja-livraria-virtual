/* ===== (Supabase > Project Settings > API) ===== */
const SUPABASE_URL='https://imgnfetapuagqycswkyb.supabase.co';
const SUPABASE_KEY='sb_publishable_IclAdZ5WXK19S89HaK44MQ_NVU1Q2Oq';
/* =============================================================== */

const configured=!SUPABASE_URL.startsWith('COLE');
const sb=configured?supabase.createClient(SUPABASE_URL,SUPABASE_KEY):null;
let S={cfg:{name:'Livraria',whats:'',msg:'Olá! Tenho interesse neste livro:'},books:[],banners:[]};
let user=null,q='',cat='Todos',bi=0,tab='books',edId=null,tmp=null,timer=null,msg='',busy=false,loadErr='';

const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const okImg=s=>typeof s==='string'&&/^https:\/\//.test(s);
const hue=s=>[...String(s)].reduce((a,c)=>a+c.charCodeAt(0),0)*37%360;
const digits=s=>String(s||'').replace(/\D/g,'');
const isAdmin=()=>location.hash==='#admin';

async function load(){
  const [s,b,n]=await Promise.all([
    sb.from('settings').select('*').eq('id',1).maybeSingle(),
    sb.from('books').select('*').order('created_at',{ascending:false}),
    sb.from('banners').select('*').order('position')]);
  loadErr=(s.error||b.error||n.error)?.message||'';
  if(s.data)S.cfg=s.data;
  S.books=b.data||[];S.banners=n.data||[];
  document.title=S.cfg.name;
}

function cover(b){return okImg(b.image_url)?`<img src="${esc(b.image_url)}" alt="Capa de ${esc(b.title)}">`:`<div class="gen" style="--h:${hue(b.title)}"><b>${esc(b.title)}</b><i>${esc(b.author)}</i></div>`}
function waLink(b){const t=`${S.cfg.msg} "${b.title}" de ${b.author} (${money(b.price)}). Ainda está disponível?`;return `https://wa.me/${digits(S.cfg.whats)}?text=${encodeURIComponent(t)}`}

function render(){
  clearInterval(timer);
  if(!configured){$('#app').innerHTML='<div class="wrap" style="padding:40px 16px"><h2>Falta configurar</h2><p>Abra o index.html e cole a URL e a chave do Supabase no começo do script.</p></div>';return}
  $('#app').innerHTML=isAdmin()?admin():store();
  if(!isAdmin())startBanner();
}

function store(){
  const cats=['Todos',...new Set(S.books.map(b=>b.category).filter(Boolean))];
  const list=filtered();
  return `<header class="top"><div class="wrap"><span class="logo" data-act="home">📖 ${esc(S.cfg.name)}</span>
  <input class="search" id="q" placeholder="Buscar por título ou autor" value="${esc(q)}"></div></header>
  <main class="wrap">${loadErr?`<div class="note">Não foi possível carregar os dados: ${esc(loadErr)}</div>`:''}
  ${S.banners.length?`<div class="hero">${S.banners.map((n,i)=>`<div class="slide ${i===bi?'on':''}" style="${okImg(n.image_url)?`background-image:url('${esc(n.image_url)}')`:`background:${esc(n.color||'#2f5d50')}`}"><div class="tx"><h2>${esc(n.title)}</h2><p>${esc(n.subtitle)}</p></div></div>`).join('')}
  ${S.banners.length>1?`<div class="dots">${S.banners.map((_,i)=>`<i class="${i===bi?'on':''}" data-act="bn" data-i="${i}"></i>`).join('')}</div>`:''}</div>`:''}
  <div class="chips">${cats.map(c=>`<button class="chip ${c===cat?'on':''}" data-act="cat" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
  <div class="grid" id="grid">${gridHtml(list)}</div></main>
  <footer><div class="wrap">© ${esc(S.cfg.name)} · Compras pelo WhatsApp</div></footer>`}

const filtered=()=>S.books.filter(b=>(cat==='Todos'||b.category===cat)&&(b.title+' '+b.author).toLowerCase().includes(q.toLowerCase()));
function gridHtml(list){return list.length?list.map(b=>`<article class="card" data-act="open" data-id="${b.id}"><div class="cv">${cover(b)}</div><div class="in"><h3>${esc(b.title)}</h3><small>${esc(b.author)}</small><div class="price">${money(b.price)}</div></div></article>`).join(''):'<div class="empty" style="grid-column:1/-1">Nenhum livro encontrado.</div>'}

function startBanner(){if(S.banners.length>1)timer=setInterval(()=>{bi=(bi+1)%S.banners.length;document.querySelectorAll('.slide').forEach((e,i)=>e.classList.toggle('on',i===bi));document.querySelectorAll('.dots i').forEach((e,i)=>e.classList.toggle('on',i===bi))},5000)}

function openBook(id){const b=S.books.find(x=>x.id===id);if(!b)return;
  const m=document.createElement('div');m.className='modal';m.dataset.act='close';
  m.innerHTML=`<div class="mbox"><button class="x" data-act="close" aria-label="Fechar">×</button><div class="cv">${cover(b)}</div><div><small style="color:var(--mute)">${esc(b.category)}</small><h2 style="font-size:1.6rem">${esc(b.title)}</h2><p style="margin:2px 0 8px;color:var(--mute)">${esc(b.author)}</p><div class="price" style="font-size:1.5rem">${money(b.price)}</div><p>${esc(b.description)}</p><a class="btn wa" target="_blank" rel="noopener" href="${waLink(b)}">💬 Comprar pelo WhatsApp</a><p style="font-size:.85rem;color:var(--mute)">Você será levado ao WhatsApp para combinar pagamento e entrega.</p></div></div>`;
  document.body.appendChild(m)}

/* ---------- Admin ---------- */
function admin(){
  if(!user)return `<div class="wrap" style="padding:40px 16px;max-width:420px"><h2>Entrar</h2>
  <div class="panel"><label>E-mail</label><input id="em" type="email" autocomplete="username"><label>Senha</label><input id="pw" type="password" autocomplete="current-password">
  ${msg?`<div class="note">${esc(msg)}</div>`:''}<div style="margin-top:14px"><button class="btn" data-act="login">Entrar</button></div></div><a href="#">← Voltar à loja</a></div>`;
  const body=tab==='books'?adminBooks():tab==='banners'?adminBanners():adminCfg();
  return `<header class="top"><div class="wrap"><span class="logo">⚙ Administração</span><span style="flex:1"></span><a class="btn alt sm" href="#">Ver loja</a><button class="btn alt sm" data-act="logout">Sair</button></div></header>
  <main class="wrap"><div class="tabs">${[['books','Livros'],['banners','Banners'],['cfg','Configurações']].map(([k,l])=>`<button class="chip ${tab===k?'on':''}" data-act="tab" data-t="${k}">${l}</button>`).join('')}</div>
  ${msg?`<div class="note">${esc(msg)}</div>`:''}${body}</main>`}

function adminBooks(){const b=S.books.find(x=>x.id===edId)||{title:'',author:'',category:'',price:'',description:''};
  return `<div class="panel"><h3>${edId?'Editar livro':'Novo livro'}</h3>
  <label>Título</label><input id="f_t" value="${esc(b.title)}">
  <div class="row2"><div><label>Autor</label><input id="f_a" value="${esc(b.author)}"></div><div><label>Categoria</label><input id="f_c" list="cl" value="${esc(b.category)}"><datalist id="cl">${[...new Set(S.books.map(x=>x.category))].map(c=>`<option value="${esc(c)}">`).join('')}</datalist></div></div>
  <label>Preço (R$)</label><input id="f_p" type="number" step="0.01" min="0" value="${esc(b.price)}">
  <label>Descrição</label><textarea id="f_d" rows="3">${esc(b.description)}</textarea>
  <label>Capa (imagem)</label><input type="file" accept="image/*" data-w="480">
  <div style="margin-top:14px;display:flex;gap:8px"><button class="btn" data-act="saveb" ${busy?'disabled':''}>${edId?'Salvar alterações':'Adicionar livro'}</button>${edId?'<button class="btn alt" data-act="cancel">Cancelar</button>':''}</div></div>
  <div class="panel"><h3>Livros (${S.books.length})</h3>${S.books.map(x=>`<div class="li"><div class="th">${okImg(x.image_url)?`<img src="${esc(x.image_url)}" alt="">`:''}</div><div class="g"><b>${esc(x.title)}</b><small>${esc(x.author)} · ${money(x.price)}</small></div><button class="btn alt sm" data-act="edb" data-id="${x.id}">Editar</button><button class="btn alt sm" data-act="delb" data-id="${x.id}">Excluir</button></div>`).join('')||'<p>Nenhum livro cadastrado ainda.</p>'}</div>`}

function adminBanners(){return `<div class="panel"><h3>Novo banner</h3>
  <label>Título</label><input id="n_t"><label>Subtítulo</label><input id="n_s">
  <label>Imagem (ideal 1600×600)</label><input type="file" accept="image/*" data-w="1400">
  <div style="margin-top:14px"><button class="btn" data-act="addn" ${busy?'disabled':''}>Adicionar banner</button></div></div>
  <div class="panel"><h3>Banners (${S.banners.length})</h3>${S.banners.map((n,i)=>`<div class="li"><div class="th w" style="${okImg(n.image_url)?`background:url('${esc(n.image_url)}') center/cover`:`background:${esc(n.color||'#2f5d50')}`}"></div><div class="g"><b>${esc(n.title)}</b><small>${esc(n.subtitle)}</small></div>${i>0?`<button class="btn alt sm" data-act="upn" data-i="${i}">↑</button>`:''}<button class="btn alt sm" data-act="deln" data-id="${n.id}">Excluir</button></div>`).join('')||'<p>Nenhum banner.</p>'}</div>`}

function adminCfg(){return `<div class="panel"><h3>Configurações da loja</h3>
  <label>Nome da loja</label><input id="c_n" value="${esc(S.cfg.name)}">
  <label>WhatsApp (com país e DDD, só números)</label><input id="c_w" inputmode="numeric" value="${esc(S.cfg.whats)}">
  <label>Mensagem inicial</label><input id="c_m" value="${esc(S.cfg.msg)}">
  <div style="margin-top:14px"><button class="btn" data-act="savec">Salvar</button></div></div>`}

/* ---------- Imagens ---------- */
function shrink(file,w){return new Promise((ok,no)=>{const r=new FileReader();r.onerror=no;r.onload=()=>{const im=new Image();im.onerror=no;im.onload=()=>{const k=Math.min(1,w/im.width),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.toBlob(b=>b?ok(b):no(),'image/jpeg',.82)};im.src=r.result};r.readAsDataURL(file)})}
async function upload(blob){
  const name=Date.now().toString(36)+Math.random().toString(36).slice(2,7)+'.jpg';
  const {error}=await sb.storage.from('images').upload(name,blob,{contentType:'image/jpeg'});
  if(error)throw error;
  return sb.storage.from('images').getPublicUrl(name).data.publicUrl;
}

/* Executa uma alteração, recarrega os dados e mostra o resultado */
async function run(fn,ok){
  busy=true;msg='Salvando…';render();
  try{await fn();await load();msg=ok||'Salvo.'}catch(e){msg='Erro: '+(e.message||e)}
  busy=false;tmp=null;render();
}
const must=r=>{if(r.error)throw r.error;return r};

document.addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;$('#grid').innerHTML=gridHtml(filtered())}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='pw')$('[data-act=login]').click()});
document.addEventListener('change',async e=>{const t=e.target;if(t.type==='file'&&t.files[0]){try{tmp=await shrink(t.files[0],+t.dataset.w||480)}catch(_){tmp=null;msg='Imagem inválida.';render()}}});

document.addEventListener('click',async e=>{
  const el=e.target.closest('[data-act]');if(!el||!sb)return;const a=el.dataset.act,v=id=>$(id).value.trim();
  if(a==='close'){if(e.target===el||el.classList.contains('x'))document.querySelector('.modal')?.remove();return}
  if(a==='open')return openBook(el.dataset.id);
  if(a==='home'){cat='Todos';q='';return render()}
  if(a==='cat'){cat=el.dataset.c;return render()}
  if(a==='bn'){bi=+el.dataset.i;return render()}
  if(a==='tab'){tab=el.dataset.t;edId=null;tmp=null;msg='';return render()}
  if(a==='login'){const {error}=await sb.auth.signInWithPassword({email:v('#em'),password:$('#pw').value});msg=error?'E-mail ou senha incorretos.':'';return render()}
  if(a==='logout'){await sb.auth.signOut();msg='';return}
  if(a==='saveb'){const title=v('#f_t');if(!title){msg='Informe o título.';return render()}
    return run(async()=>{
      const o={title,author:v('#f_a'),category:v('#f_c')||'Geral',price:parseFloat(v('#f_p'))||0,description:v('#f_d')};
      if(tmp)o.image_url=await upload(tmp);
      must(edId?await sb.from('books').update(o).eq('id',edId):await sb.from('books').insert(o));
      edId=null;
    },'Livro salvo. Já está na loja.')}
  if(a==='edb'){edId=el.dataset.id;tmp=null;msg='';scrollTo(0,0);return render()}
  if(a==='cancel'){edId=null;tmp=null;return render()}
  if(a==='delb'){if(el.dataset.ok!=='1'){el.dataset.ok='1';el.textContent='Confirmar?';return}
    return run(async()=>must(await sb.from('books').delete().eq('id',el.dataset.id)),'Livro excluído.')}
  if(a==='addn'){const title=v('#n_t');if(!title&&!tmp){msg='Informe um título ou uma imagem.';return render()}
    return run(async()=>{
      const o={title,subtitle:v('#n_s'),position:Math.max(0,...S.banners.map(b=>b.position||0))+1};
      if(tmp)o.image_url=await upload(tmp);
      must(await sb.from('banners').insert(o));
    },'Banner adicionado.')}
  if(a==='deln'){if(el.dataset.ok!=='1'){el.dataset.ok='1';el.textContent='Confirmar?';return}
    return run(async()=>must(await sb.from('banners').delete().eq('id',el.dataset.id)),'Banner excluído.')}
  if(a==='upn'){const i=+el.dataset.i,x=S.banners[i-1],y=S.banners[i];
    return run(async()=>{must(await sb.from('banners').update({position:i}).eq('id',y.id));must(await sb.from('banners').update({position:i+1}).eq('id',x.id))},'Ordem atualizada.')}
  if(a==='savec')return run(async()=>must(await sb.from('settings').upsert({id:1,name:v('#c_n')||'Minha Livraria',whats:digits(v('#c_w')),msg:v('#c_m')||'Olá! Tenho interesse neste livro:'})),'Configurações salvas.');
});

addEventListener('hashchange',()=>{msg='';render()});
(async()=>{
  if(!configured)return render();
  sb.auth.onAuthStateChange((_,s)=>{const u=s?.user||null;if((u&&u.id)!==(user&&user.id)){user=u;msg='';render()}});
  const {data}=await sb.auth.getSession();user=data.session?.user||null;
  await load();render();
})();
