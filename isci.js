/* Iskanje filmov po naslovu, igralcu ali vsebini in podatki o predlaganih filmih (Wikipedija, Wikipodatki in Cinemeta s številkami IMDb; brez računa in ključa) */
const ISCI=(()=>{
/* vsak vir ima največ 6 sekund, da eden ne ustavi drugih */
const js=async u=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),6000);try{const r=await fetch(u,{signal:c.signal});return r.ok?await r.json():{}}catch{return{}}finally{clearTimeout(t)}};
const api=(l,p)=>js(`https://${l}.wikipedia.org/w/api.php?`+new URLSearchParams({action:'query',format:'json',formatversion:'2',origin:'*',...p})).then(r=>((r.query||{}).pages||[]).sort((a,b)=>(a.index||0)-(b.index||0)));
const CM='https://v3-cinemeta.strem.io/',cin=q=>js(`${CM}catalog/movie/top/search=${encodeURIComponent(q)}.json`).then(r=>(r.metas||[]).filter(x=>/^tt\d{5,10}$/.test(x.id||'')&&x.name).map(x=>({id:x.id,w:'',n:String(x.name).replace(/\|/g,' ').slice(0,80),sl:'',y:parseInt(x.releaseInfo)||0})));
const gol=t=>t.replace(/ \([^)]*\)$/,''),leto=d=>+(/\b(?:18|19|20)\d\d\b/.exec(d||'')||[0])[0],low=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,''),st=s=>low(s).replace(/[^\p{L}\p{N}]/gu,'');
/* vrne seznam {id: številka IMDb ali w: članek, n: naslov, sl: slovenski naslov, y: leto} */
async function najdi(q){
  q=q.replace(/["*:\/\\~!()[\]{}|]/g,' ').replace(/\s+/g,' ').trim();if(q.length<2)return[];
  const z=/\p{L}{3,}$/u.test(q)?q+'*':q,nic=Promise.resolve([]),W=q.length>2;
  const[a,b,c,d]=await Promise.all([
    W?api('en',{generator:'prefixsearch',gpslimit:'20',gpssearch:q,prop:'description'}):nic,
    W?api('en',{generator:'search',gsrlimit:'6',gsrsearch:'hastemplate:"Infobox film" '+z,prop:'description'}):nic,
    W?api('sl',{generator:'search',gsrlimit:'6',gsrsearch:'hastemplate:"Infopolje Film" '+z,prop:'description|langlinks',lllang:'en',lllimit:'50'}):nic,cin(q)]);
  const E=p=>({w:p.title,n:gol(p.title),sl:'',y:leto(p.description)||leto(p.title)}),L=p=>{const e=(p.langlinks||[])[0];return{w:e?e.title:'',n:e?gol(e.title):gol(p.title),sl:gol(p.title),y:leto(p.description)||leto(p.title)}};
  const A=a.filter(p=>/\b(18|19|20)\d\d\b.*\bfilm\b/i.test(p.description||'')&&!/soundtrack|series|season|festival|award/i.test(p.description)).slice(0,4).map(E),C=c.map(L),k=st(q),out=[],seen={};
  for(const x of[...C,...A,...b.map(E)]){const i=x.w||x.n,o=seen[i];if(o){o.sl=o.sl||x.sl;o.y=o.y||x.y}else out.push(seen[i]=x)}
  /* najprej ujemanje v naslovu; Cinemeta prenese tudi tipkarske napake, zato njeni prvi trije zadetki ostanejo v vsakem primeru */
  const sc=x=>Math.max(...[x.n,x.sl].map(t=>{t=st(t);return t===k?3:t.startsWith(k)?2:t.includes(k)?1:0})),T=d.filter((x,i)=>i<3||sc(x)).filter(x=>!out.some(o=>st(o.n)===st(x.n)&&(!o.y||!x.y||Math.abs(o.y-x.y)<2)));
  const V=x=>sc(x)||(x===T[0]?.5:0);return[...out,...T].map((x,i)=>[V(x),i,x]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).map(x=>x[2]).slice(0,10)}
/* podatki s Cinemete: ocena IMDb vedno, drugo samo, če še manjka */
const ZV=[[/Animation/,'a'],[/Comedy/,'k'],[/Action|Adventure/,'p'],[/Fantasy|Sci-Fi/,'f'],[/Thriller|Drama|Crime|Mystery|Horror/,'t']];
const kraj=d=>{d=String(d||'').trim();if(d.length<1000)return d;const k=d.slice(0,1000),i=k.lastIndexOf('. ');return i>300?k.slice(0,i+1):k.replace(/\s\S*$/,'')+' …'};
async function dopolni(m,id){const x=(await js(`${CM}meta/movie/${id}.json`)).meta;if(!x)return;m.ok=1;m[6]=id.slice(2);
  if(/^\d(\.\d)?$|^10(\.0)?$/.test(x.imdbRating||''))m[7]=x.imdbRating;m[2]=m[2]||leto(x.releaseInfo);m[3]=m[3]||parseInt(x.runtime)||0;
  if(!m[4]){const g=[].concat(x.genres||x.genre||[]).join();m[4]=ZV.filter(z=>z[0].test(g)).map(z=>z[1]).join('')}
  m[8]=m[8]||[].concat(x.cast||[]).slice(0,4).join(', ');m[9]=m[9]||kraj(x.description);m.img=m.img||(/^https:/.test(x.poster||'')?x.poster:'')}
/* filmom z oznako w dopolni naslov, leto, dolžino, opis, sliko in povezavo na IMDb */
async function podatki(F){F=F.filter(m=>m.w&&!m.ok);const I=F.filter(m=>m.w[0]==='^');F=F.filter(m=>m.w[0]!=='^');const imdb=Promise.all(I.map(m=>dopolni(m,m.w.slice(1))));
  for(let i=0;i<F.length;i+=20){const part=F.slice(i,i+20),P=await api('en',{titles:part.map(m=>m.w).join('|'),prop:'description|extracts|pageprops|pageimages|langlinks',exintro:'1',explaintext:'1',exlimit:'20',lllang:'sl',lllimit:'50',pithumbsize:'480',pilicense:'any',pilimit:'50',ppprop:'wikibase_item'});
    await Promise.all(part.map(async m=>{const p=P.find(p=>p.title===m.w);if(!p||p.missing)return;m.ok=1;
      const en=gol(p.title),sl=(p.langlinks||[])[0],t=sl?gol(sl.title):en,d=kraj(p.extract);
      m[0]=t;m[1]=low(t)===low(en)?'':en;m[2]=leto(p.description)||leto(p.title)||leto(d);m[9]=d;m.img=p.thumbnail?p.thumbnail.source:'';
      const q=(p.pageprops||{}).wikibase_item;if(!q)return;const u='https://www.wikidata.org/w/api.php?format=json&origin=*&action=';
      const g=async f=>{try{return(await js(`${u}wbgetclaims&entity=${q}&property=${f}`)).claims[f][0].mainsnak.datavalue.value}catch{return null}};
      const ig=async()=>{try{const k=(await js(`${u}wbgetclaims&entity=${q}&property=P161`)).claims.P161.slice(0,4).map(x=>x.mainsnak.datavalue.value.id),e=(await js(`${u}wbgetentities&props=labels&languages=en|sl|mul&ids=${k.join('|')}`)).entities;return k.map(i=>{const l=e[i].labels;return(l.sl||l.en||l.mul||{}).value}).filter(Boolean).join(', ')}catch{return''}};
      const[id,min,cast]=await Promise.all([g('P345'),g('P2047'),ig()]);m[8]=cast;if(min&&/Q7727$/.test(min.unit))m[3]=Math.round(+min.amount)||0;if(/^tt\d+$/.test(id||'')){m[6]=id.slice(2);await dopolni(m,id)}}))}
  await imdb}
return{najdi,podatki}})();
