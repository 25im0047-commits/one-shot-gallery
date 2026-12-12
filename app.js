const $=s=>document.querySelector(s),el=(name,text,cls)=>{const n=document.createElement(name);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const local=!!document.body.dataset.local, all='すべて', groups=[all,...(local?[...new Set(library.map(r=>r.group))]:['ソフト','ゲーム','動画','Webデザイン'])];
let group=all,tag=all;
const nav=$('nav'),tags=$('#tags'),list=$('section'),search=$('input'),sort=$('select'),dlg=$('dialog'),player=$('#player');
function filter(container,text,active,action,count){
 const btn=el('button',text);btn.setAttribute('aria-pressed',active);if(count!==undefined)btn.append(el('span',count));btn.onclick=action;container.append(btn)
}
function render(){
 const norm=s=>s.normalize('NFKC').toLowerCase();
 const q=norm(search.value.trim());
 const matches=library.filter(r=>norm([r.title,r.tag,r.group,local?r.credit:''].join(' ')).includes(q));
 nav.replaceChildren();
 for(const g of groups)filter(nav,g,g===group,()=>{group=g;tag=all;render()},matches.filter(r=>g===all||r.group===g).length);
 const subset=matches.filter(r=>group===all||r.group===group);
 tags.replaceChildren();
 if(group==='動画'||group==='公開作品'){
 for(const t of [all,...new Set(library.filter(r=>r.group===group).map(r=>r.tag))])filter(tags,t,t===tag,()=>{tag=t;render()});
 }else tags.textContent=subset.length+' 件';
 const rows=subset.filter(r=>tag===all||r.tag===tag);
 rows.sort((a,b)=>sort.selectedIndex===2?a.title.localeCompare(b.title,'ja'):(sort.selectedIndex===1?1:-1)*a.date.localeCompare(b.date));
 list.replaceChildren();
 if(!rows.length)list.append(el('p','該当する作品はありません。'));
 for(const r of rows){
 const card=el('button',null,'card'),box=el('div',null,'media'),meta=el('small');
 if(!r.missing){
 const img=el('img');img.loading='lazy';img.alt='';img.src=r.poster||'thumb/'+r.id+'.jpg';
 if(r.portrait){const blur=img.cloneNode();blur.className='blur';box.append(blur);img.className='tall'}
 box.append(img);
 }else box.textContent=r.zip?'ZIP':'再生画面を開く';
 if(r.seconds)box.append(el('em','▶ '+Math.floor(r.seconds/60)+':'+String(r.seconds%60).padStart(2,'0')));
 meta.append(el('span',r.group),'·',r.tag,el('time',r.date.replaceAll('-','.')));
 card.append(box,el('b',r.title),meta);card.onclick=()=>{location.hash=r.id};list.append(card)
 }
}
function route(){
 const r=library.find(x=>x.id===location.hash.slice(1));
 player.replaceChildren();
 if(!r){dlg.close();return}
 $('#name').textContent=r.title;
 const link=$('#open');link.href=r.src;link.textContent=r.zip?'ZIPを開く ↗':local||r.group==='動画'?'元ファイル ↗':'別タブで開く ↗';
 const info=$('details');info.hidden=!r.credit;info.open=false;$('pre').textContent=r.credit||'';$('summary').textContent=local?'保存場所':'クレジット';
 if(r.zip){player.append(el('p',r.credit))}
 else if(local||r.group==='動画'){
 const v=el('video');v.controls=true;v.playsInline=true;v.autoplay=true;v.src=r.src;v.onerror=()=>{player.replaceChildren(el('p','このブラウザでは再生できません。元ファイルを開いてください。'))};player.append(v)
 }else{
 const f=el('iframe');f.title=r.title;f.allow='fullscreen; autoplay; gamepad';f.src=r.src;player.append(f);f.onload=()=>f.focus()
 }
 dlg.showModal()
}
function closeItem(){history.replaceState(null,'',location.href.split('#')[0]);route()}
$('#close').onclick=closeItem;dlg.oncancel=closeItem;dlg.onclick=e=>{if(e.target===dlg)closeItem()};
search.oninput=render;sort.onchange=render;window.onhashchange=route;render();route()
