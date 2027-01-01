/* Napovednik izbranega filma: video poiščemo po številki IMDb (Cinemeta, nato KinoCheck), predvaja ga YouTube; brez računa in ključa */
const NAP=(()=>{
const box=()=>document.getElementById('trl'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const js=async u=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch(u,{signal:c.signal});return r.ok?await r.json():null}catch{return null}finally{clearTimeout(t)}};
const gol=t=>t.replace(/ \((?:19|20)\d\d\)$/,''),nm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/&/g,'and').replace(/[^\p{L}\p{N}]/gu,'');
const CM='https://v3-cinemeta.strem.io/';
/* številka IMDb; če je v seznamu ni, jo poiščemo po izvirnem naslovu in letu */
async function stevilka(m){if(m[6])return'tt'+m[6];const t=gol(m[1]||m[0]),r=await js(`${CM}catalog/movie/top/search=${encodeURIComponent(t)}.json`),
  x=((r||{}).metas||[]).find(x=>nm(x.name||'')===nm(t)&&(!m[2]||Math.abs(parseInt(x.releaseInfo)-m[2])<2));return x?x.imdb_id||x.id:''}
/* izbrisani videi imajo namesto sličice 120 pik široko nadomestno sliko */
const ziv=id=>new Promise(k=>{const i=new Image();i.onload=()=>k(i.naturalWidth>120);i.onerror=()=>k(false);setTimeout(()=>k(true),5000);i.src=`https://i.ytimg.com/vi/${id}/mqdefault.jpg`});
async function videi(m){const id=await stevilka(m);if(!id)return[];
  const r=await js(`${CM}meta/movie/${id}.json`);let V=(((r||{}).meta||{}).trailers||[]).map(t=>t.source);
  const cist=async V=>{V=[...new Set(V)].filter(v=>/^[\w-]{11}$/.test(v||'')).slice(0,4);const z=await Promise.all(V.map(ziv));return V.filter((_,i)=>z[i])};
  V=await cist(V);if(V.length)return V;
  const k=await js(`https://api.kinocheck.com/movies?imdb_id=${id}&language=en`);return cist([((k||{}).trailer||{}).youtube_video_id])}
const isci=m=>'https://www.youtube.com/results?search_query='+encodeURIComponent([gol(m[1]&&!m[4].includes('s')?m[1]:m[0]),m[2]||'',m[4].includes('s')?'film napovednik':'trailer'].filter(Boolean).join(' '));
let zdaj=null;
function narisi(m,V,n){const b=box(),a=(u,t)=>`<a class="im" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`;
  b.innerHTML=`<b>Napovednik: ${esc(m[0])}</b>`+(V.length?`<iframe src="https://www.youtube-nocookie.com/embed/${V[n]}?playsinline=1&rel=0" title="Napovednik: ${esc(m[0])}" style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px;background:#000" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><div class="top" style="flex-wrap:wrap">${a('https://www.youtube.com/watch?v='+V[n],'Odpri na YouTubu')}${V.length>1?'<button type="button" class="link">Drug video</button>':''}</div>`:`<p>Videa nisem našel sam.</p>${a(isci(m),'Poišči ga na YouTubu')}`);
  const d=b.querySelector('button');if(d)d.onclick=()=>narisi(m,V,(n+1)%V.length)}
/* pokaže napovednik; če je film isti kot prej, videa ne prekinemo */
async function pokazi(m){m=m||null;if(m===zdaj)return;zdaj=m;const b=box();b.hidden=!m;b.innerHTML=m?'<p>Iščem napovednik …</p>':'';if(!m)return;const V=await videi(m);if(zdaj===m)narisi(m,V,0)}
return{pokazi,videi}})();
