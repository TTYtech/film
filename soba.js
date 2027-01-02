{
/* Soba v živo: telefoni si prek javnih posrednikov (MQTT in ntfy.sh) izmenjujejo šifrirana sporočila; ključ je koda sobe. */
const BROKERS=window.BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],MV=window.MV||5,NTFY=window.NTFY||'https://ntfy.sh/';
const AB='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',KEY='kaj-bomo-gledali-9',VER='9';
const GN=[['','Vse po malem'],['a','Animirani'],['k','Komedija'],['p','Akcija in pustolovščina'],['f','Fantazija in ZF'],['t','Triler in drama'],['s','Slovenski']];
const Y1=[0,1960,1970,1980,1990,2000,2005,2010,2015,2018,2020,2022,2023,2024,2025,2026],Y2=[0,1969,1979,1989,1999,2004,2009,2014,2017,2019,2021,2022,2023,2024,2025],CN=[[12,'12'],[20,'20'],[30,'30']],MN=[[1,'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.6 7.1.8-5.300 4.800 1.500 7.100L12 17.700 5.700 21.300l1.500-7.100L1.900 9.400 9 8.600z"/></svg>Po oceni'],[3,'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h18v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM2.600 5.900l17.800-3.700.7 3.300L3.300 9.200z"/></svg>Po zvrsti']],MAX=5,NV='Ni šans',NA='To je to!';
/* iz iste serije pride v izbor najprej en sam film */
const SERIES=/^(Kung Fu Panda|Avtomobili|Shrek|Obuti maček|Kako izuriti|Ledena doba|Madagaskar|Svet igrač|Neverjetni|Vrvež|Jaz, baraba|Sam doma|Harry Potter|Paddington|Jumanji|Nazaj v prihodnost|Jurski|Indiana|Misija|Gremo mi|Vaiana|Zootropolis|Ledeno kraljestvo|Ježek Sonic|Spider-Man|Maščevalci|Gospodar prstanov|Dune|Karate Kid|Boter|Vojna zvezd|Ubila bom Billa|Iztrebljevalec|Hobit|Pred (?:son|pol)|Tri barve|Deadpool|Gola pištola|The Naked Gun|Beetlejuice|Sherlock Holmes|Hudičevka|Gladiator|Osmi potnik|Blade Runner|Terminator)/;
/* naslov članka na Wikipediji, kadar ga stran ne najde sama */
const WIKI=window.WIKI||{};
const $=i=>document.getElementById(i),all=(q,f)=>document.querySelectorAll(q).forEach(f),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const clean=s=>s.toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g,''),rid=()=>Math.random().toString(36).slice(2,10);
const fresh=()=>({v:'home',room:'',host:0,f:[0,0,0,1,1],name:'',me:null,P:{},sent:{},go:0,luck:-1,next:'',t:0,nt:{},x:[],g:0});
let S=fresh(),D=[],busy=false,qrOn=false;

const genres=m=>GN.slice(1).filter((_,i)=>m>>i&1);
/* predlogi: lasten naslov dobi začasen zapis za koncem seznama */
const NF=FILMS.length,BY=new Map(),low=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').trim();
/* predlog je #številka filma s seznama, ^številka IMDb|naslov|leto, ~članek na Wikipediji ali prosto besedilo; k je ključ predloga, enak na vseh telefonih */
const add=(k,t,y,w,d)=>{const m=[t,'',y,0,'',0,'','','',d];m.k=k;m.w=w;return FILMS.push(m)-1};
const find=t=>{const q=low(t),e=/^\^(tt(\d{5,10}))\|([^|]+)\|(\d*)$/.exec(t),k=e?e[1]:t[0]==='~'?t:q;if(/^#\d+$/.test(t)&&+t.slice(1)<NF)return+t.slice(1);const i=FILMS.findIndex((m,i)=>i<NF?e?m[6]===e[2]:low(m[0])===q||low(m[1])===q:m.k===k);return i>=0?i:e?add(k,e[3],+e[4],'^'+e[1],''):t[0]==='~'?add(k,t.slice(1).replace(/ \([^)]*\)$/,''),0,t.slice(1),''):add(k,t,0,'','Več o filmu najdeš na IMDb.')};
/* predlogi zamenjajo naključne filme (število ostane, kot ga je izbral ustvarjalec sobe), nato se vse zmeša, da se ne vidi, kaj je predlog */function setD(){const n=CN[S.f[3]][0],r=rng(hash(S.room+'-predlogi'));BY.clear();for(const t of S.x)if(BY.size<n)BY.set(find(t),1);const L=deck(S.room).filter(i=>!BY.has(i));while(L.length+BY.size>n)L.splice(Math.floor(r()*L.length),1);D=[...BY.keys(),...L];for(let i=D.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[D[i],D[j]]=[D[j],D[i]]}}
/* lestvica: do 200 najbolje ocenjenih, po zvrsti in letu izdaje */
const pool=f=>{const g=genres(f[0]).map(x=>x[0]),a=Y1[f[1]],b=Y2[f[2]]||9999;return FILMS.map((_,i)=>i).filter(i=>{const m=FILMS[i];return i<NF&&m[2]>=a&&m[2]<=b&&(f[4]===3?g.some(c=>m[4].includes(c)):m[7])}).sort((a,b)=>FILMS[b][7]-FILMS[a][7]||a-b).slice(0,200)};
const yrs=f=>f[1]&&f[2]?(Y1[f[1]]===Y2[f[2]]?'leto '+Y1[f[1]]:Y1[f[1]]+'–'+Y2[f[2]]):f[1]?'od '+Y1[f[1]]:f[2]?'do '+Y2[f[2]]:'';
/* koda sobe (30 bitov): 6 zvrsti, 2 število, 1 način, 4 leto od, 4 leto do, 13 naključno */
const mkRoom=f=>{let n=(f[4]===3?f[0]|256:0)|f[3]<<6|f[1]<<9|f[2]<<13|(crypto.getRandomValues(new Uint16Array(1))[0]&8191)<<17,s='';for(let i=0;i<6;i++){s+=AB[n&31];n>>=5}return s};
const rdRoom=r=>{if(!/^[A-HJ-NP-Z2-9]{6}$/.test(r))return null;let n=0;for(let i=5;i>=0;i--)n=n<<5|AB.indexOf(r[i]);const f=[n&63,n>>9&15,n>>13&15,n>>6&3,n>>8&1?3:1];return CN[f[3]]&&(f[4]>2)===f[0]>0&&f[2]<Y2.length&&pool(f).length>=5?f:null};
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return(h^h>>>13)>>>0};
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function deck(room){const f=rdRoom(room),p=pool(f),o=[...p],r=rng(hash(room));for(let i=p.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[p[i],p[j]]=[p[j],p[i]]}
  const seen={},a=[],b=[];for(const i of p){const k=(FILMS[i][0].match(SERIES)||[i])[0];(seen[k]?b:a).push(i);seen[k]=1}/* risanke: brez izbrane zvrsti Animirani največ petina izbora */const L=a.concat(b),n=CN[f[3]][0],an=i=>FILMS[i][4].includes('a'),y=L.filter(i=>!an(i));let c=f[0]&1?n:Math.max(Math.floor(n*(.2)),n-y.length);const R=L.filter(i=>!an(i)||c-->0).slice(0,n);return R.sort((a,b)=>o.indexOf(a)-o.indexOf(b))}
/* glasovi: en bit na film, 6 bitov veto, 6 bitov ALFA, ostalo kontrola */
const bits=n=>{const c=Math.ceil((n+17)/5);return[c,c*5-n-12]},chk=(room,v,k)=>BigInt(hash(room+':'+v.toString(36))&(1<<k)-1);
function enc(room,{votes,veto,alfa}){const n=votes.length,[c,k]=bits(n);let v=BigInt(veto+1|alfa+1<<6)<<BigInt(n);votes.forEach((x,i)=>{if(x)v|=1n<<BigInt(i)});v|=chk(room,v,k)<<BigInt(n+12);let s='';for(let i=0;i<c;i++){s+=AB[Number(v&31n)];v>>=5n}return s}
function dec(room,s,n){const[c,k]=bits(n);if(typeof s!=='string'||s.length!==c)return null;let v=0n;for(let i=c-1;i>=0;i--){const x=AB.indexOf(s[i]);if(x<0)return null;v=v<<5n|BigInt(x)}
  const body=v&(1n<<BigInt(n+12))-1n;if(v>>BigInt(n+12)!==chk(room,body,k))return null;const e=Number(body>>BigInt(n)),veto=(e&63)-1,alfa=(e>>6)-1,votes=Array.from({length:n},(_,i)=>Number(body>>BigInt(i)&1n));return veto>=n||alfa>=n||alfa>=0&&!votes[alfa]?null:{votes,veto,alfa}}

/* povezava */
let net=null;
const sha=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const b64=u=>btoa(String.fromCharCode(...u)),un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt());
const online=()=>!!net&&(net.cs.some(c=>c.connected)||!!net.es&&net.es.readyState===1&&!net.bad);
async function seal(N,o){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},N.key,new TextEncoder().encode(JSON.stringify(o)))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);return b64(u)}
async function unseal(N,s){const u=un64(s);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},N.key,u.slice(12))))}
async function connect(){const room=S.room,N=net={cs:[],q:Promise.resolve(),iq:Promise.resolve()};showNet();if(!crypto.subtle)return;
  const[k,t]=await Promise.all([sha('k|'+VER+room),sha('t|'+VER+room)]);if(net!==N)return;
  N.key=await crypto.subtle.importKey('raw',k,'AES-GCM',false,['encrypt','decrypt']);if(net!==N)return;
  N.top='kbg/'+[...t.slice(0,12)].map(x=>x.toString(16).padStart(2,'0')).join('');
  listen(N);if(window.mqtt)for(const u of BROKERS){const c=mqtt.connect(u,{protocolVersion:MV,clean:true,reconnectPeriod:3000,connectTimeout:8000,clientId:'kbg'+rid()+rid()});N.cs.push(c);
    c.on('connect',()=>{c.subscribe(N.top+'/#',{qos:1});for(const k in S.sent)if(net===N)send(N,k,S.sent[k],[c]);showNet()});
    c.on('close',showNet);c.on('error',()=>{});
    c.on('message',async(tp,pl)=>{const key=tp.slice(N.top.length+1);let o=null;if(pl.length)try{o=await unseal(N,pl.toString())}catch{return}if(net===N)recv(key,o)})}
  showNet()}
function send(N,key,o,cs){N.q=N.q.then(async()=>{const p=o?await seal(N,o):'';
  for(const c of cs||N.cs)if(c.connected)c.publish(N.top+'/'+key,p,{qos:1,retain:true,...(MV===5&&o?{properties:{messageExpiryInterval:43200}}:{})})}).catch(()=>{})}
/* druga pot, prek običajnih spletnih vrat; zaradi omejitev storitve pošlje napredek samo na vsakih 5 filmov */
function listen(N){const e=N.es=new EventSource(NTFY+N.top.replace('/','')+'/sse?since=all');
  e.onopen=()=>{if(net===N)for(const k in S.sent)post(N,k,S.sent[k]);showNet()};e.onerror=showNet;
  e.onmessage=m=>{N.iq=N.iq.then(async()=>{const s=JSON.parse(m.data).message,i=s.indexOf('|'),o=await unseal(N,s.slice(i+1));if(net===N)recv(s.slice(0,i),o.x?null:o)}).catch(()=>{})}}
function post(N,key,o){const t=o?o.t:-1;if(S.nt[key]===t||o&&key[0]==='p'&&!o.c&&o.k%5)return;S.nt[key]=t;
  N.q=N.q.then(async()=>{let ok=0,st='mreža';try{const q=await fetch(NTFY+N.top.replace('/',''),{method:'POST',body:key+'|'+await seal(N,o||{x:1})});ok=q.ok;st=q.status}catch{}if(net===N){N.bad=ok?'':st;showNet()}
    if(!ok&&net===N){delete S.nt[key];setTimeout(()=>{if(net===N)post(N,key,S.sent[key])},6000)}})}
function drop(){const N=net;net=null;if(N)N.q.then(()=>{N.cs.forEach(c=>c.end());if(N.es)N.es.close()})}
function pub(key,o){if(o)o.t=Date.now();S.sent[key]=o;if(net&&net.key){send(net,key,o);post(net,key,o)}recv(key,o,1)}
function recv(key,o,own){if(!S.room)return;
  if(key.startsWith('p/')){const id=key.slice(2);if(!/^[a-z0-9]{4,12}$/.test(id))return;
    if(!o){if(!own&&S.me&&S.me.id===id)return;delete S.P[id];if(!own)delete S.sent[key]}
    else if(!S.P[id]||!(S.P[id].t>o.t)){if(Object.keys(S.P).length>40&&!S.P[id])return;S.P[id]={n:String(o.n||'Gost').slice(0,20),k:o.k|0,c:String(o.c||'').slice(0,20),a:(Array.isArray(o.a)?o.a:[]).slice(0,MAX).map(e=>String(e).slice(0,120)),r:o.r?1:0,t:+o.t||0}}}
  /* začetek določi skupni seznam predlogov; če dva pritisneta hkrati, velja prvi */
  else if(key==='s'&&o&&o.g){if(S.go&&o.g>S.g){if(S.sent.s&&S.sent.s.g===S.g&&!own)pub('s',S.sent.s);return}
    if(!S.go||o.g<S.g){S.go=1;S.g=o.g;S.x=(Array.isArray(o.l)?o.l:[]).slice(0,60).map(e=>String(e).slice(0,120)).filter(e=>e.trim());setD();if(!D.length){S.go=0;return}posters(D);if(S.me&&S.v!=='done'){S.me.votes=[];S.me.veto=S.me.alfa=-1;S.v='vote';return draw()}}}
  else if(key==='r'&&o)S.luck=o.i;
  else if(key==='n'&&o&&rdRoom(o.r)&&o.r!==S.room)S.next=o.r;
  live();save()}
function showNet(){const e=$('net');e.hidden=!S.room;e.className=online()?'on':'';e.textContent=online()?'Povezano v živo':net&&net.bad?`Sporočila ne gredo skozi (${net.bad}), poskušam znova …`:'Povezujem …';if(S.v==='done')$('off').hidden=online()}
addEventListener('visibilitychange',()=>{if(!document.hidden&&net)net.cs.forEach(c=>c.connected||c.reconnect())});

/* slike z Wikipedije */
const IMG={};
async function posters(list){const W=list.filter(i=>FILMS[i].w&&!IMG[i]);if(W.length)ISCI.podatki(W.map(i=>FILMS[i])).then(()=>{for(const i of W)IMG[i]=FILMS[i].img||'';if(S.v==='vote'&&S.me&&!busy&&S.me.votes.length<D.length)drawVote();else if(S.v==='done')live()});list=list.filter(i=>!FILMS[i].w);
  for(let a=0;a<list.length;a+=16){const part=list.slice(a,a+16).filter(i=>!(i in IMG)),want={};if(!part.length)continue;
  for(const i of part){const m=FILMS[i],T=WIKI[m[1]||m[0]]||m[1]||m[0];want[i]=WIKI[m[1]||m[0]]?[T]:[m[2]?`${T} (${m[2]} film)`:T,`${T} (film)`,T]}
  try{const r=await(await fetch('https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=pageimages%7Cdescription&piprop=thumbnail&pithumbsize=480&pilicense=any&pilimit=50&maxage=86400&origin=*&titles='+encodeURIComponent(Object.values(want).flat().join('|')))).json(),q=r.query||{},to={},pg={};
    for(const x of[...(q.normalized||[]),...(q.redirects||[])])to[x.from]=x.to;for(const p of q.pages||[])pg[p.title]=p;
    for(const i of part){IMG[i]='';for(let t of want[i]){for(let n=0;n<4&&to[t]&&!pg[t];n++)t=to[t];const p=pg[t],d=p&&p.description||'',y=/\b(19|20)\d\d\b/.exec(d);
      if(p&&p.thumbnail&&(WIKI[FILMS[i][1]||FILMS[i][0]]||/film|movie/i.test(d)&&!/series|franchise/i.test(d)&&(!y||!FILMS[i][2]||Math.abs(y[0]-FILMS[i][2])<2))){IMG[i]=p.thumbnail.source;break}}}
  }catch{}
  all('.ph[data-i]',e=>{const i=e.dataset.i;if(IMG[i]&&!e.querySelector('img'))e.insertAdjacentHTML('beforeend',pic(i))})}}
const pic=i=>IMG[i]?`<img src="${esc(IMG[i])}" alt="" draggable="false">`:'';
const ph=i=>`<div class="ph" data-i="${i}">${art(i)}${pic(i)}</div>`;
addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.remove()},true);

const PAL=[['#19b5a5','#0b6e75','#ffe08a'],['#ff8a3d','#d9481c','#fff1c9'],['#5a4fcf','#2f2580','#ffc6e0'],['#f25f8b','#b32658','#ffe3b0'],['#2f8fe0','#12508f','#ffe27a'],['#7dbb42','#3c7a2a','#fff3b8']];
function art(i){const r=rng(hash(FILMS[i][0])),[a,b,c]=PAL[Math.floor(r()*6)],x=200;let s='';for(let j=0;j<12;j++){const t=j*Math.PI/6;s+=`<path d="M${x} 170L${x+600*Math.cos(t)} ${170+600*Math.sin(t)}L${x+600*Math.cos(t+.26)} ${170+600*Math.sin(t+.26)}Z" fill="${b}"/>`}
  return`<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="300" fill="${a}"/>${s}<circle cx="${x}" cy="170" r="56" fill="${c}"/></svg>`}
const imdb=m=>`<a class="im" href="${m[6]?`https://www.imdb.com/title/tt${m[6]}/`:`https://www.imdb.com/find/?s=tt&q=${encodeURIComponent((m[1]||m[0])+(m[2]?' '+m[2]:''))}`}" target="_blank" rel="noopener" draggable="false">IMDb${m[7]?' '+m[7].replace('.',','):''}</a>`;
const meta=m=>[m[2],m[3]?m[3]+' min':'',[...m[4]].map(c=>({a:'animirani',k:'komedija',p:'akcija',f:'fantazija/ZF',t:'triler/drama',s:'slovenski'})[c]).join(', ')].filter(Boolean).join(' · ');
/* oznake predloga ali mesta na lestvici ni, da se ne ve, od kod je film */
const title=m=>`<h2>${esc(m[0])}</h2>${m[1]?`<span>${esc(m[1])}</span>`:''}<span class="meta">${meta(m)}</span>`;

{let s='',r=rng(8);const pc=(x,y,q)=>{for(const[a,b,z]of[[-.5,.1,.62],[.5,.15,.6],[0,-.45,.66],[0,.4,.55]])s+=`<circle cx="${x+a*q}" cy="${y+b*q}" r="${z*q}" fill="#fff"/>`;s+=`<circle cx="${x+q*.1}" cy="${y+q*.12}" r="${q*.3}" fill="#ffd23f"/>`};
 pc(40,22,11);pc(150,14,12);pc(98,34,13);for(let y=62;y<112;y+=17)for(let x=34;x<172;x+=24)if(y>66||x>50&&x<150)pc(x+r()*8,y+r()*6,15);
 const X=(t,y)=>20+(y-105)*.14+t*(160-(y-105)*.28);for(let j=0;j<7;j++)s+=`<path d="M${X(j/7,105)} 105L${X((j+1)/7,105)} 105L${X((j+1)/7,250)} 250L${X(j/7,250)} 250Z" fill="${j%2?'#fff':'#e8203f'}"/>`;
 $('popcorn').innerHTML=s+'<ellipse cx="100" cy="182" rx="50" ry="27" fill="#ffd23f"/><text x="100" y="192" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="27" fill="#3a0410">FILM</text>'}

/* začetek */
const opts=(id,l,t)=>$(id).innerHTML=l.map((o,i)=>`<label><input type="${t}" name="${id}" id="${id}${i}" value="${i}"><span>${o[1]}</span></label>`).join('');
opts('fg',GN,'checkbox');opts('fc',CN,'radio');opts('fm',MN,'radio');
$('y1').innerHTML=Y1.map((y,i)=>`<option value="${i}">${y||'vsa leta'}</option>`).join('');$('y2').innerHTML=Y2.map((y,i)=>`<option value="${i}">${y||'danes'}</option>`).join('');function form(){const f=S.f,z=f[4]===3,no=z&&!f[0],l=no?[]:pool(f),n=l.length,y=yrs(f);GN.forEach((_,i)=>$('fg'+i).checked=i?!!(f[0]>>i-1&1):false);$('fc'+f[3]).checked=$('fm'+(z?1:0)).checked=true;$('y1').value=f[1];$('y2').value=f[2];$('fil').hidden=!z;$('lst').hidden=no||n<5;
  $('lstl').innerHTML=l.map((i,k)=>`<li><span>${k+1}. ${esc(FILMS[i][0])}<small>${FILMS[i][1]?esc(FILMS[i][1])+' · ':''}${FILMS[i][2]}</small></span><span>${FILMS[i][7].replace('.',',')}</span></li>`).join('');
  $('pool').textContent=no?'Izberi eno ali več zvrsti.':n<5?'Za to izbiro je premalo filmov. Razširi leta ali dodaj zvrst.':n<=CN[f[3]][0]?`Ustreza ${n} filmov, zato boste ocenili vse.`:`Izžrebamo jih med ${n} najbolje ocenjenimi${y?' ('+y+')':''}.`;$('go').disabled=no||n<5}
$('make').onchange=e=>{const t=e.target,i=+t.value;if(t.name==='fg')S.f[0]^=1<<i-1;else if(t.name==='fm')S.f[4]=i?3:1;else if(t.id==='y1')S.f[1]=i;else if(t.id==='y2')S.f[2]=i;else S.f[3]=i;form();save()};
$('make').onsubmit=e=>{e.preventDefault();enter(mkRoom(S.f),1)};
const go=v=>{S.v=v;draw()};
$('bnew').onclick=()=>go('create');$('bjoin').onclick=()=>{go('join');$('jcode').focus()};all('.home',b=>b.onclick=()=>go('home'));
$('jf').onsubmit=e=>{e.preventDefault();const r=clean($('jcode').value);if(rdRoom(r)){$('jerr').textContent='';$('jcode').value='';enter(r)}else $('jerr').textContent='Te sobe ni. Koda ima 6 znakov, preveri jo še enkrat.'};
function enter(r,host,name){drop();S={...fresh(),f:rdRoom(r),name:name||S.name,room:r,host:host?1:0,v:'lobby',t:Date.now()};qrOn=!!host;setD();const h='#soba-'+r.toLowerCase();if(location.hash!==h)location.hash=h;connect();posters(D);if(name)join(name);draw()}
function leave(){for(const k in S.sent)if(k.startsWith('p/')&&!(S.P[k.slice(2)]||{}).c)pub(k,null);drop();const n=S.name,f=S.f;S={...fresh(),name:n,f};if(location.hash)history.replaceState(null,'',location.pathname);draw()}
all('.leave',b=>b.onclick=leave);

/* soba */
const say=()=>pub('p/'+S.me.id,{n:S.me.n,k:S.me.votes.length,a:S.me.a,r:S.me.r,c:S.go&&S.me.votes.length===D.length?enc(S.room,S.me):''});
function join(n){S.name=n;S.me={id:rid(),n,a:[],r:0,votes:[],veto:-1,alfa:-1};say();if(S.go)S.v='vote'}
$('nm').onsubmit=e=>{e.preventDefault();const n=$('name').value.trim();if(n){join(n);draw()}};
$('start').onclick=()=>{const l=[...new Set(Object.values(S.P).flatMap(p=>p.a))].sort((a,b)=>hash(S.room+a)-hash(S.room+b));while(JSON.stringify(l).length>2400)l.pop();pub('s',{g:Date.now(),l})};
/* predlogi filmov: najprej naš seznam (naslov, igralci, opis), nato Cinemeta in Wikipedija */
/* najmanjše število tipkarskih napak med q in začetkom katere od besed v naslovu */const st=s=>low(s).replace(/[^\p{L}\p{N}]/gu,''),nap=(q,t)=>{const W=low(t).split(/[^\p{L}\p{N}]+/u).filter(Boolean);let n=9;W.forEach((_,i)=>{const b=W.slice(i).join('').slice(0,q.length+2);let r=[...Array(b.length+1).keys()];for(let x=1;x<=q.length;x++){const o=r;r=[x];for(let y=1;y<=b.length;y++)r[y]=Math.min(o[y]+1,r[y-1]+1,o[y-1]+(q[x-1]!==b[y-1]))}n=Math.min(n,...r)});return n};let sq=0;const nm=t=>FILMS[find(t)][0];
function sugDraw(){const m=S.me,a=m?m.a:[],r=!!m&&!!m.r;sq++;$('sug').value='';$('sugl').innerHTML='';$('mine').innerHTML=a.map((t,i)=>`<li><span>${esc(nm(t))}</span>${r?'':`<button type="button" class="link" data-i="${i}" aria-label="Odstrani: ${esc(nm(t))}">Odstrani</button>`}</li>`).join('');
  $('minet').hidden=!a.length;$('sugf').hidden=r||a.length>=MAX;$('nope').hidden=r||!!a.length;$('rdy').hidden=r||!a.length;$('rdyd').hidden=!r}
const sugUp=()=>{say();sugDraw();save()},ready=r=>{S.me.r=r;sugUp()};
const row=(t,n,d)=>`<button type="button" data-t="${esc(t)}">${esc(n)}${d?` <small>${esc(d)}</small>`:''}</button>`;
$('sug').oninput=()=>{const t=$('sug').value.trim(),q=low(t),id=++sq;if(q.length<2){$('sugl').innerHTML='';return}
  const W=q.split(/\s+/).map(w=>w.length>5?w.slice(0,-2):w),Q=st(t),sc=m=>{const a=st(m[0]),b=st(m[1]);return Q&&(a===Q||b===Q)?4:Q&&(a.startsWith(Q)||b.startsWith(Q))?3:(Q.length>2?a.includes(Q)||b.includes(Q):(' '+low(m[0])+' '+low(m[1])).includes(' '+q))?2:W.every(w=>w.length>2&&low(m.slice(0,10).join(' ')).includes(w))?1:0};
  const O=FILMS.slice(0,NF).map((m,i)=>[sc(m),i]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,5).map(x=>x[1]);
  /* podobni naslovi ob tipkarski napaki, če pravega ne najde nihče */const P=Q.length>3?FILMS.slice(0,NF).map((m,i)=>[Math.min(nap(Q,m[0]),nap(Q,m[1])),i]).filter(x=>x[0]<=(Q.length>7?2:1)&&!O.includes(x[1])).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).slice(0,3).map(x=>x[1]):[];const show=(R,e)=>{const M=e||O.some(i=>[FILMS[i][0],FILMS[i][1]].some(t=>st(t)===Q))||R.some(x=>st(x.n)===Q||st(x.sl)===Q)?O:[...O,...P];$('sugl').innerHTML=M.map(i=>row('#'+i,FILMS[i][0],[FILMS[i][1],FILMS[i][2],FILMS[i][8]].filter(Boolean).join(' · '))).join('')+R.map(x=>{const k=FILMS.findIndex((m,i)=>i<NF&&(x.id&&m[6]?'tt'+m[6]===x.id:st(m[1]||m[0])===st(x.n)&&(!x.y||Math.abs(m[2]-x.y)<2)));return k<0?row(x.id?`^${x.id}|${x.n}|${x.y||''}`:x.w?'~'+x.w:x.n,x.sl||x.n,[x.sl&&low(x.sl)!==low(x.n)?x.n:'',x.y].filter(Boolean).join(' · ')):M.includes(k)?'':row('#'+k,FILMS[k][0],[FILMS[k][1],FILMS[k][2],FILMS[k][8]].filter(Boolean).join(' · '))}).join('')+(e?'<span class="small">Iščem še druge filme …</span>':row(t.slice(0,60),`Ni pravega? Dodaj »${t.slice(0,60)}«`))};
  show([],1);setTimeout(async()=>{if(id!==sq)return;const R=await ISCI.najdi(t);if(id===sq)show(R)},350)};
$('sugl').onclick=e=>{const b=e.target.closest('button');if(!b||S.me.a.length>=MAX)return;if(!S.me.a.includes(b.dataset.t))S.me.a.push(b.dataset.t);sugUp()};
$('mine').onclick=e=>{const b=e.target.closest('button');if(b){S.me.a.splice(+b.dataset.i,1);sugUp()}};
$('sugf').onsubmit=e=>{e.preventDefault();$('sug').blur()};$('nope').onclick=$('rdy').onclick=()=>ready(1);$('sugx').onclick=()=>ready(0);
$('lp').onclick=e=>{const b=e.target.closest('button');if(b)pub('p/'+b.dataset.i,null)};
$('showqr').onclick=()=>{qrOn=!qrOn;drawLobby()};
function drawLobby(){const f=S.f,j=!!S.me;$('lh').textContent=j?'Čakamo prijatelje':S.host?'Soba je odprta':'Vstopi v sobo '+S.room;
  $('lsum').textContent=[D.length+' filmov',f[4]===3?genres(f[0]).map(g=>g[1]).join(', '):'po oceni',yrs(f)].filter(Boolean).join(' · ');
  $('rc').textContent=S.room;$('qr').hidden=!qrOn;$('showqr').textContent=qrOn?'Skrij QR kodo':'Pokaži QR kodo';$('nm').hidden=j;$('wait').hidden=$('crew').hidden=!j;sugDraw();if(!j)$('name').value=S.name;
  try{const q=qrcode(0,'M');q.addData(location.href.split('#')[0]+'#soba-'+S.room.toLowerCase());q.make();$('qrimg').innerHTML=q.createSvgTag({scalable:true,margin:8})}catch{$('qrimg').textContent=''}}

/* vse, kar se spreminja v živo */
function live(){const P=Object.entries(S.P).sort((a,b)=>a[1].n.localeCompare(b[1].n,'sl')||(a[0]<b[0]?-1:1)),fin=S.go?P.filter(p=>p[1].c&&dec(S.room,p[1].c,D.length)):[],ok=p=>fin.some(f=>f[1]===p);
  if(S.v==='lobby'){const w=P.filter(p=>!p[1].r);$('start').disabled=!P.length||!!w.length;
    $('lp').innerHTML=P.map(([i,p])=>`<li><span>${esc(p.n)}${S.me&&S.me.id===i?' (ti)':''}</span><span>${p.r?'✓ pripravljen':'še izbira'}${S.host&&!p.r&&S.me&&S.me.id!==i?` <button class="link" data-i="${i}" aria-label="Odstrani: ${esc(p.n)}">Odstrani</button>`:''}</span></li>`).join('');
    $('startn').textContent=(w.length?'Čakamo še: '+w.map(p=>p[1].n).join(', ')+'.':P.length<2?'V sobi si samo ti, počakaj še prijatelje.':'Vsi ste pripravljeni, lahko začnete.')}
  if(S.v==='vote')$('others').textContent=P.length>1?`V sobi: ${P.length}, končali: ${fin.length}`:'';
  if(S.v==='done'){$('dp').innerHTML=P.map(([i,p])=>`<li><span>${esc(p.n)}</span>${ok(p)?'<span>končano</span>':`<span>${Math.min(p.k,D.length)} od ${D.length} <button class="link" data-i="${i}" aria-label="Odstrani: ${esc(p.n)}">Odstrani</button></span>`}</li>`).join('');$('follow').hidden=!S.next;$('again').hidden=!!S.next;result(P,fin)}const h=S.v==='done'&&document.querySelector('#res .win .ph');if(typeof NAP==='object')NAP.pokazi(h&&FILMS[h.dataset.i])}
$('dp').onclick=e=>{const b=e.target.closest('button');if(b)pub('p/'+b.dataset.i,null)};

/* glasovanje */
const card=(i,next)=>{const m=FILMS[i];return`<article class="film${next?' next':''}"><div class="stamp y">JA</div><div class="stamp n">NE</div>${ph(i)}<div class="txt"><div class="hd"><h2${m[0].length>26?' class="lg"':''}>${esc(m[0])}</h2>${imdb(m)}</div>${m[1]?`<span class="or">${esc(m[1])}</span>`:''}<span class="meta">${meta(m)}</span><p class="op">${esc(m[9])}</p>${m[8]?`<p class="cast"><b>${m[4].includes('a')?'Glasovi v izvirniku':'Igrajo'}:</b> ${esc(m[8])}</p>`:''}</div></article>`};
function drawVote(){const i=S.me.votes.length,n=D.length;$('who').textContent=S.me.n;$('cnt').textContent=`${i+1} od ${n}`;$('prog').style.width=i/n*100+'%';$('undo').disabled=!i;for(const[k,t,o]of[['veto',NV,'−1 glas'],['alfa',NA,'2 glasova']]){const j=S.me[k];$(k).innerHTML=`${t}<small>${j<0?o+' (1×)':'⇄ zdaj: '+esc(FILMS[D[j]][0])}</small>`}
  $('deck').innerHTML=(i+1<n?card(D[i+1],1):'')+card(D[i]);drag($('deck').lastElementChild);/* dolg opis se pomika; spodnji rob zbledi, dokler ni prebran do konca */const o=$('deck').lastElementChild.querySelector('.op'),f=()=>o.classList.toggle('more',o.scrollHeight-o.scrollTop-o.clientHeight>4);o.onscroll=f;f()}
function drag(el){let x0=null,dx=0,on=false;const[y,n]=el.querySelectorAll('.stamp');
  el.onpointerdown=e=>{if(busy||e.button)return;x0=e.clientX;dx=0;on=false;el.classList.remove('back')};
  el.onpointermove=e=>{if(x0===null)return;dx=e.clientX-x0;if(!on&&Math.abs(dx)>8){on=true;el.setPointerCapture(e.pointerId)}if(on){el.style.transform=`translateX(${dx}px) rotate(${dx/22}deg)`;y.style.opacity=Math.max(0,Math.min(1,dx/90));n.style.opacity=Math.max(0,Math.min(1,-dx/90))}};
  const end=()=>{if(x0===null)return;x0=null;if(on&&Math.abs(dx)>90)cast(dx>0?1:0);else{el.classList.add('back');el.style.transform='';y.style.opacity=n.style.opacity=0}};
  el.onpointerup=end;el.onpointercancel=()=>{dx=0;end()};el.addEventListener('click',e=>{if(on)e.preventDefault()},true);el.ondragstart=()=>false}
function cast(v,veto,alfa){if(busy||S.v!=='vote')return;busy=true;const el=$('deck').lastElementChild;el.classList.add('back');el.style.transform=`translateX(${v?130:-130}%) rotate(${v?18:-18}deg)`;
  /* p hrani, kje sta bila gumba pred tem glasom, da Nazaj vrne tudi prestavitev */(S.me.p=S.me.p||[])[S.me.votes.length]=[S.me.veto,S.me.alfa];if(veto)S.me.veto=S.me.votes.length;if(alfa)S.me.alfa=S.me.votes.length;S.me.votes.push(v);say();
  setTimeout(()=>{busy=false;if(S.v!=='vote')return;if(S.me.votes.length>=D.length)S.v='done';draw()},190)}
$('yes').onclick=()=>cast(1);$('no').onclick=()=>cast(0);/* vsak ima po enega na krog; klik pri drugem filmu ga prestavi, prejšnji film obdrži navaden Ne ali Ja */$('veto').onclick=()=>cast(0,1);$('alfa').onclick=()=>cast(1,0,1);
$('undo').onclick=()=>{if(busy||!S.me.votes.length)return;S.me.votes.pop();const o=(S.me.p||[])[S.me.votes.length]||[-1,-1];S.me.veto=o[0];S.me.alfa=o[1];say();draw()};
addEventListener('keydown',e=>{if(S.v==='vote'&&e.key==='ArrowRight')cast(1);if(S.v==='vote'&&e.key==='ArrowLeft')cast(0)});

/* rezultat */
const hit=(h,n,w)=>{const m=FILMS[D[h.i]];return`<article class="hit${w?' win':''}">${ph(D[h.i])}<div class="txt">${title(m)}<b>${gl(h.n)}${h.a||h.x?` (${[h.a?h.a+'× '+NA.toLowerCase():'',h.x?h.x+'× '+NV.toLowerCase():''].filter(Boolean).join(', ')})`:''}${h.y===n?', všeč vsem':`, za ${h.y} od ${n}`}</b>${m[8]?`<span class="cast">${esc(m[8])}</span>`:''}${imdb(m)}</div></article>`};
const gl=n=>{const k=Math.abs(n)%100;return(n<0?'−':'')+Math.abs(n)+' '+(k===1?'glas':k===2?'glasova':k===3||k===4?'glasovi':'glasov')};let tabH='';/* »To je to!« (alfa) šteje dva glasova, »Ni šans« (veto) enega odšteje: n so glasovi, y ljudje za film, a in x števili obeh gumbov */const tally=V=>D.map((k,i)=>({k,i,y:V.reduce((s,v)=>s+v.votes[i],0),a:V.filter(v=>v.alfa===i).length,x:V.filter(v=>v.veto===i).length})).map(t=>({...t,n:t.y+t.a-t.x})).sort((a,b)=>b.n-a.n||b.y-a.y||a.x-b.x||a.i-b.i);/* vsi filmi kroga, od največ do najmanj glasov; ob glasovih piše, kdaj sta bila uporabljena posebna gumba */function table(V){$('tabw').hidden=!V.length;if(!V.length)return;const h=tally(V).map(t=>{const m=FILMS[t.k];return`<li>${ph(t.k)}<div><b>${esc(m[0])}</b><span>${[m[2],m[3]?m[3]+' min':'',m[7]?'IMDb&nbsp;'+m[7].replace('.',','):''].filter(Boolean).join(' · ')}</span></div><strong>${gl(t.n)}${t.a?`<em>${t.a}× to je to!</em>`:''}${t.x?`<em>${t.x}× ni šans</em>`:''}</strong></li>`}).join('');$('tabn').textContent=V.length===1?'Glasovala je 1 oseba.':`Končali so glasovanje: ${V.length}. »${NA}« šteje dva glasova, »${NV}« enega odšteje.`;if(h!==tabH||!$('tab').firstChild)$('tab').innerHTML=tabH=h}function result(P,fin){const V=fin.map(p=>dec(S.room,p[1].c,D.length)),R=$('res'),w=P.filter(p=>!fin.includes(p)).map(p=>esc(p[1].n));
  table(V);const wait=w.length?`<p>Čakamo še: ${w.join(', ')}</p>`:'';
  if(V.length<2){R.innerHTML=`<h2>Končano!</h2>${wait||'<p>Ko bo glasoval še kdo v sobi, se tu pokaže skupni film.</p>'}`;return}
  const t=tally(V).filter(h=>h.n>0),list=t.filter(h=>h.n===t[0].n&&h.y===t[0].y);
  if(!t.length){R.innerHTML='<h2>Nobenega skupnega filma</h2><p>Poskusite nov krog z drugimi filmi.</p>'+wait;return}
  const Z=!w.length&&list.find(h=>h.i===S.luck);R.innerHTML=`<h2>${w.length?'Trenutno vodi':list.length===1?'Imamo film!':Z?'Naključje je izbralo!':'Izenačeno!'}</h2>${wait}${list.length>1&&!w.length?`<button id="rand"${Z?' class="dark"':''}>${Z?'Izberi še enkrat':'Naj odloči naključje'}</button>`:''}`+(Z?[Z]:list).map(h=>hit(h,V.length,!w.length&&(list.length===1||h.i===S.luck))).join('');
  if($('rand'))$('rand').onclick=()=>{let i;do i=list[Math.floor(Math.random()*list.length)].i;while(i===S.luck);pub('r',{i});const e=R.querySelector('.win');if(e)e.scrollIntoView({block:'center',behavior:'smooth'})}}
$('off').onsubmit=e=>{e.preventDefault();const c=clean($('ocode').value);if(!dec(S.room,c,D.length)){$('oerr').textContent='Koda se ne ujema s to sobo, preveri jo še enkrat.';return}$('oerr').textContent='';pub('p/'+rid(),{n:$('oname').value.trim()||'Gost',k:D.length,c});$('oname').value=$('ocode').value=''};
$('pass').onclick=()=>{S.me=null;S.name='';S.v='lobby';draw();$('name').focus()};
$('again').onclick=()=>{const r=mkRoom(S.f),n=S.name;pub('n',{r});enter(r,1,n)};$('follow').onclick=()=>enter(S.next,0,S.name);

let shown='';
function draw(){for(const v of['home','create','join','lobby','vote','done'])$(v).hidden=S.v!==v;
  if(S.v==='create')form();if(S.v==='lobby')drawLobby();if(S.v==='vote')drawVote();if(S.v==='done')$('mycode').textContent=S.me?enc(S.room,S.me):'';
  live();showNet();if(shown!==S.v){scrollTo(0,0);shown=S.v}save()}
function save(){try{localStorage.setItem(KEY,JSON.stringify({...S,nt:{}}))}catch{}}
const fromHash=()=>{const m=/^#soba-([a-z0-9]{6})$/i.exec(location.hash),r=m?m[1].toUpperCase():'';return r&&rdRoom(r)?r:''};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.P){if(o.room&&rdRoom(o.room)&&Date.now()-o.t<432e5)S={...S,...o};else S={...S,name:o.name||'',f:o.f||S.f}}}catch{}
/* naslov strani z dodatkom #seznam pokaže vse filme in slike */
if(location.hash==='#seznam'){const L=FILMS.map((_,i)=>i);document.querySelector('main').innerHTML='<h2 id="sz"></h2><div style="display:grid;gap:8px;grid-template-columns:repeat(auto-fill,minmax(84px,1fr))">'+L.map(i=>`<div class="small">${ph(i).replace('class="ph"','class="ph" style="height:124px"')}${esc(FILMS[i][0])}</div>`).join('')+'</div>';
  posters(L).then(()=>{const x=L.filter(i=>!IMG[i]);$('sz').textContent=`${L.length} filmov, brez slike: ${x.length} (${x.map(i=>FILMS[i][1]||FILMS[i][0]).join('; ')})`})}
else{const r=fromHash();if(r&&r!==S.room)enter(r);else if(S.room){setD();qrOn=!!S.host;if(S.v==='vote'&&!S.me)S.v='lobby';connect();posters(D);draw()}else{if(!/^(home|create|join)$/.test(S.v))S.v='home';draw()}}
addEventListener('hashchange',()=>{const r=fromHash();if(r&&r!==S.room)enter(r)});
}
