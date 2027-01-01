/* Iskanje filmov po naslovu, igralcu ali vsebini in podatki o predlaganih filmih (Wikipedija in Wikipodatki, brez računa in ključa) */
const ISCI=(()=>{
const api=(l,p)=>fetch(`https://${l}.wikipedia.org/w/api.php?`+new URLSearchParams({action:'query',format:'json',formatversion:'2',origin:'*',...p})).then(r=>r.json()).then(r=>((r.query||{}).pages||[]).sort((a,b)=>(a.index||0)-(b.index||0))).catch(()=>[]);
const gol=t=>t.replace(/ \([^)]*\)$/,''),leto=d=>+(/\b(?:18|19|20)\d\d\b/.exec(d||'')||[0])[0],low=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
/* vrne seznam {w: članek ali prazno, n: naslov, sl: slovenski naslov, y: leto} */
async function najdi(q){
  q=q.replace(/["*:\/\\~!()[\]{}|]/g,' ').replace(/\s+/g,' ').trim();if(q.length<3)return[];
  const z=/\p{L}{3,}$/u.test(q)?q+'*':q;
  const[a,b,c]=await Promise.all([
    api('en',{generator:'prefixsearch',gpslimit:'20',gpssearch:q,prop:'description'}),
    api('en',{generator:'search',gsrlimit:'6',gsrsearch:'hastemplate:"Infobox film" '+z,prop:'description'}),
    api('sl',{generator:'search',gsrlimit:'6',gsrsearch:'hastemplate:"Infopolje Film" '+z,prop:'description|langlinks',lllang:'en',lllimit:'50'})]);
  const E=p=>({w:p.title,n:gol(p.title),sl:'',y:leto(p.description)||leto(p.title)}),L=p=>{const e=(p.langlinks||[])[0];return{w:e?e.title:'',n:e?gol(e.title):gol(p.title),sl:gol(p.title),y:leto(p.description)||leto(p.title)}};
  const A=a.filter(p=>/\b(18|19|20)\d\d\b.*\bfilm\b/i.test(p.description||'')&&!/soundtrack|series|season|festival|award/i.test(p.description)).slice(0,4).map(E),C=c.map(L),k=low(q),out=[],seen={};
  for(const x of[...C.filter(x=>low(x.sl).includes(k)),...A,...b.map(E),...C]){const i=x.w||x.n,o=seen[i];if(o){o.sl=o.sl||x.sl;o.y=o.y||x.y}else out.push(seen[i]=x)}
  return out.slice(0,8)}
/* filmom z oznako w dopolni naslov, leto, dolžino, opis, sliko in povezavo na IMDb */
async function podatki(F){F=F.filter(m=>m.w&&!m.ok);
  for(let i=0;i<F.length;i+=20){const part=F.slice(i,i+20),P=await api('en',{titles:part.map(m=>m.w).join('|'),prop:'description|extracts|pageprops|pageimages|langlinks',exintro:'1',explaintext:'1',exsentences:'3',exlimit:'20',lllang:'sl',lllimit:'50',pithumbsize:'480',pilicense:'any',pilimit:'50',ppprop:'wikibase_item'});
    await Promise.all(part.map(async m=>{const p=P.find(p=>p.title===m.w);if(!p||p.missing)return;m.ok=1;
      const en=gol(p.title),sl=(p.langlinks||[])[0],t=sl?gol(sl.title):en;let d=(p.extract||'').trim();if(d.length>330)d=d.slice(0,330).replace(/\s\S*$/,'')+' …';
      m[0]=t;m[1]=low(t)===low(en)?'':en;m[2]=leto(p.description)||leto(p.title)||leto(d);m[9]=d;m.img=p.thumbnail?p.thumbnail.source:'';
      const q=(p.pageprops||{}).wikibase_item;if(!q)return;
      const g=async f=>{try{const r=await(await fetch(`https://www.wikidata.org/w/api.php?action=wbgetclaims&format=json&origin=*&entity=${q}&property=${f}`)).json();return r.claims[f][0].mainsnak.datavalue.value}catch{return null}};
      const ig=async()=>{try{const u='https://www.wikidata.org/w/api.php?format=json&origin=*&action=',c=await(await fetch(`${u}wbgetclaims&entity=${q}&property=P161`)).json(),k=c.claims.P161.slice(0,4).map(x=>x.mainsnak.datavalue.value.id),e=(await(await fetch(`${u}wbgetentities&props=labels&languages=en|sl|mul&ids=${k.join('|')}`)).json()).entities;return k.map(i=>{const l=e[i].labels;return(l.sl||l.en||l.mul||{}).value}).filter(Boolean).join(', ')}catch{return''}};const[id,min,cast]=await Promise.all([g('P345'),g('P2047'),ig()]);m[8]=cast;if(/^tt\d+$/.test(id||''))m[6]=id.slice(2);if(min&&/Q7727$/.test(min.unit))m[3]=Math.round(+min.amount)||0}))}}
return{najdi,podatki}})();
