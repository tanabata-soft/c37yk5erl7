let works=[];const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// スタブ（採番時に登録された未公開作品）: 表紙がなく公開日もない作品。
// URLは採番時に確定済みだが、リンク先はまだ公開されていない（空／404でもよい）。
const isStub=w=>!w.cover&&!w.publishedDate;
// スタブ（採番とトークンのみ作成済み）の表示状態は「作成中」に統一する。
// catalog.json の status（制作中）は変えず表示側で変換し、公開済み作品の状態表示はそのまま残す。
const displayStatus=w=>isStub(w)?'作成中':w.status;
function keyDate(w){return w.publishedDate||''}
function sorted(list){const s0=$('sort').value;const s=['order-desc','order-asc','order','newest','oldest','title','author'].includes(s0)?s0:'order-desc';const a=[...list];const byOrder=(x,y)=>x.orderNo.localeCompare(y.orderNo);
 if(s==='order-asc'||s==='order')a.sort(byOrder);
 else if(s==='newest')a.sort((x,y)=>keyDate(y).localeCompare(keyDate(x))||y.orderNo.localeCompare(x.orderNo));
 else if(s==='oldest')a.sort((x,y)=>keyDate(x).localeCompare(keyDate(y))||byOrder(x,y));
 else if(s==='order-desc')a.sort((x,y)=>y.orderNo.localeCompare(x.orderNo));
 else if(s==='title')a.sort((x,y)=>x.title.localeCompare(y.title,'ja')||byOrder(x,y));
 else if(s==='author')a.sort((x,y)=>x.author.localeCompare(y.author,'ja')||y.orderNo.localeCompare(x.orderNo));
 return a;}
function coverHtml(w,cls){if(isStub(w))return `<div class="${cls} cover-ph" role="img" aria-label="表紙は作成中です"><span class="cover-ph-icon">📖</span><span>作成中</span></div>`;
 return `<img class="${cls}" loading="lazy" src="${esc(w.cover)}" alt="${esc(w.title)} の表紙" onerror="this.style.visibility='hidden'">`;}
function linkHtml(w){if(isStub(w))return `<a class="open stub-link" href="${esc(w.url)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">作品ページ（作成中）</a><p class="stub-note">まだ公開されていません。リンク先は空（404）の場合があります。</p>`;
 return `<a class="open" href="${esc(w.url)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">作品ページを開く</a>`;}
function render(){const q=$('search').value.trim().toLowerCase(),af=$('authorFilter').value,sf=$('statusFilter').value;
 const f=works.filter(w=>(!af||w.author===af)&&(!sf||displayStatus(w)===sf)&&(!q||(w.title+' '+w.author+' '+w.description+' '+w.orderNo+' '+displayStatus(w)).toLowerCase().includes(q)));
 const list=sorted(f);$('count').textContent=`全${works.length}作品／表示${list.length}件`;$('empty').hidden=list.length>0;
 $('list').innerHTML=list.map(w=>`<article class="card${isStub(w)?' stub':''}" data-order="${esc(w.orderNo)}" tabindex="0">${coverHtml(w,'card-cover')}<div><h2>${esc(w.title)}${isStub(w)?' <span class="badge">作成中</span>':''}</h2><p class="meta">${esc(w.orderNo)} ・ ${esc(w.author)} ・ ${esc(displayStatus(w))}${w.publishedDate?` ・ ${esc(w.publishedDate)}`:''}</p><p class="desc">${esc(w.description)}</p>${linkHtml(w)}</div></article>`).join('');
 document.querySelectorAll('.card').forEach(c=>{c.addEventListener('click',()=>showDetail(c.dataset.order));c.addEventListener('keydown',e=>{if(e.key==='Enter')showDetail(c.dataset.order)})});}
function fillFilters(){const authors=[...new Set(works.map(w=>w.author))].sort((a,b)=>a.localeCompare(b,'ja'));const stats=[...new Set(works.map(w=>displayStatus(w)))].sort();
 const av=$('authorFilter').value,sv=$('statusFilter').value;
 $('authorFilter').innerHTML='<option value="">著者：すべて</option>'+authors.map(a=>`<option ${a===av?'selected':''}>${esc(a)}</option>`).join('');
 $('statusFilter').innerHTML='<option value="">状態：すべて</option>'+stats.map(a=>`<option ${a===sv?'selected':''}>${esc(a)}</option>`).join('');}
function showDetail(order){const w=works.find(x=>x.orderNo===order);if(!w)return;const stub=isStub(w);
 $('detailBody').innerHTML=`${coverHtml(w,'detail-cover')}<h2>${esc(w.title)}${stub?' <span class="badge">作成中</span>':''}</h2><p class="meta">${esc(w.orderNo)} ・ ${esc(w.author)} ・ ${esc(displayStatus(w))}${w.publishedDate?` ・ 公開日 ${esc(w.publishedDate)}`:''}</p><p>${esc(w.description)}</p><p>${stub?linkHtml(w):`<a class="open" href="${esc(w.url)}" target="_blank" rel="noopener">作品ページを開く</a>`}</p><p class="meta">${esc(w.url)}</p>`;$('detail').showModal();}
async function load(){try{const r=await fetch('catalog.json');const d=await r.json();works=d.works||[];}catch(e){works=[];$('updateMsg').textContent='カタログを読み込めませんでした。通信状態を確認してください。';}fillFilters();render();}
$('updateBtn').addEventListener('click',async()=>{const btn=$('updateBtn');btn.disabled=true;$('updateMsg').textContent='更新を確認しています…';
 try{const r=await fetch('catalog.json?ts='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;const d=await r.json();const known=new Set(works.map(w=>w.orderNo));const fresh=(d.works||[]).filter(w=>!known.has(w.orderNo));works=d.works||[];fillFilters();render();
  $('updateMsg').textContent=fresh.length?`${fresh.length}件の新しい作品を追加しました`:'新しい作品はありませんでした';}
 catch(e){$('updateMsg').textContent='更新を確認できませんでした（オフラインの可能性があります）。';}finally{btn.disabled=false;}});
['search','authorFilter','statusFilter','sort'].forEach(id=>$(id).addEventListener('input',render));
$('closeDetail').addEventListener('click',()=>$('detail').close());
if(self.APP_VERSION){$('appVersion').textContent='v'+self.APP_VERSION;$('appVersionFooter').textContent='books-trial 作品一覧 v'+self.APP_VERSION;}
load();
