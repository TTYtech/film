{
const BASE=/^https?:$/.test(location.protocol)?location.href.split('#')[0]:'';
const AB='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',KEY='kaj-bomo-gledali-1';
const GN=[['','Vse po malem'],['a','Animirani'],['k','Komedija'],['p','Akcija in pustolovščina'],['f','Fantazija in ZF'],['t','Triler in drama'],['s','Slovenski']];
const LN=[[0,'Ni pomembno'],[100,'Do 100 min'],[130,'Do 130 min']],KN=[[0,'Odrasli'],[1,'Tudi otroci']],CN=[[12,'12'],[20,'20'],[30,'30']];
const SERIES=/^(Kung Fu Panda|Avtomobili|Shrek|Obuti maček|Kako izuriti|Ledena doba|Madagaskar|Svet igrač|Neverjetni|Vrvež|Jaz, baraba|Sam doma|Harry Potter|Paddington|Jumanji|Nazaj v prihodnost|Jurski|Indiana|Misija|Gremo mi)/;
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const clean=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/0/g,'').replace(/[IO1]/g,'');
let S={fv:2,v:'home',room:'',cur:null,people:[],f:[0,0,0,1],name:''};

/* soba: 6 bitov zvrsti (0 = vse), 2 dolžina, 1 otroci, 2 število, 14 seme = 5 znakov; stare sobe imajo 4 znake in eno zvrst */
const mkRoom=(f,seed)=>{let n=f[0]|f[1]<<6|f[2]<<8|f[3]<<9|seed<<11,s='';for(let i=0;i<5;i++){s+=AB[n&31];n>>=5}return s};
const mask=i=>i?1<<i-1:0;
const rdRoom=r=>{if(!/^[A-HJ-NP-Z2-9]{4,5}$/.test(r))return null;let n=0;for(let i=r.length-1;i>=0;i--)n=n<<5|AB.indexOf(r[i]);
  if(r.length===4&&!GN[n&7])return null;const f=r.length===4?[mask(n&7),n>>3&3,n>>5&1,n>>6&3]:[n&63,n>>6&3,n>>8&1,n>>9&3];return LN[f[1]]&&CN[f[3]]&&pool(f).length>=5?f:null};
const genres=m=>GN.slice(1).filter((_,i)=>m>>i&1);
const pool=f=>{const g=genres(f[0]).map(x=>x[0]),l=LN[f[1]][0];return FILMS.map((_,i)=>i).filter(i=>{const m=FILMS[i];return(!g.length||g.some(c=>m[4].includes(c)))&&(!l||m[3]&&m[3]<=l)&&(!f[2]||m[5])})};
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return(h^h>>>13)>>>0};
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function deck(room){const f=rdRoom(room),p=pool(f),r=rng(hash(room));for(let i=p.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[p[i],p[j]]=[p[j],p[i]]}
  const seen={},a=[],b=[];for(const i of p){const k=(FILMS[i][0].match(SERIES)||[i])[0];(seen[k]?b:a).push(i);seen[k]=1}return a.concat(b).slice(0,CN[f[3]][0])}
/* glas: en bit na film, 5 bitov veto, ostalo kontrola */
const bits=n=>{const c=Math.ceil((n+10)/5);return[c,c*5-n-5]};
const chk=(room,v,k)=>BigInt(hash(room+':'+v.toString(36))&(1<<k)-1);
function enc(room,votes,veto){const n=votes.length,[c,k]=bits(n);let v=BigInt(veto+1)<<BigInt(n);votes.forEach((x,i)=>{if(x)v|=1n<<BigInt(i)});v|=chk(room,v,k)<<BigInt(n+5);let s='';for(let i=0;i<c;i++){s+=AB[Number(v&31n)];v>>=5n}return s}
function dec(room,s,n){const[c,k]=bits(n);if(s.length!==c)return null;let v=0n;for(let i=c-1;i>=0;i--){const x=AB.indexOf(s[i]);if(x<0)return null;v=v<<5n|BigInt(x)}
  const body=v&(1n<<BigInt(n+5))-1n;if(v>>BigInt(n+5)!==chk(room,body,k))return null;const veto=Number(body>>BigInt(n))-1;if(veto>=n)return null;
  return{votes:Array.from({length:n},(_,i)=>Number(body>>BigInt(i)&1n)),veto}}
const spaced=c=>c.replace(/(.{3,4}?)(?=(.{3})+$)/g,'$1 ');

/* risbe: ena preprosta plakatna podoba na zvrst, barve po filmu */
const PAL=[['#19b5a5','#0b6e75','#ffe08a'],['#ff8a3d','#d9481c','#fff1c9'],['#5a4fcf','#2f2580','#ffc6e0'],['#f25f8b','#b32658','#ffe3b0'],['#2f8fe0','#12508f','#ffe27a'],['#7dbb42','#3c7a2a','#fff3b8']];
function art(i){const m=FILMS[i],r=rng(hash(m[0]+m[2])),[a,b,c]=PAL[Math.floor(r()*6)],R=(x,y)=>x+r()*(y-x),g='g'+i,k=m[4].includes('s')?'s':m[4][0];let s='';
  const C=(x,y,q,f)=>`<circle cx="${x.toFixed()}" cy="${y.toFixed()}" r="${q.toFixed()}" fill="${f}"/>`,P=(d,f)=>`<path d="${d}" fill="${f}"/>`;
  if(k==='a'){s+=C(R(220,320),R(60,110),R(34,52),c);s+=P(`M0 ${R(170,200)}Q110 ${R(80,130)} 220 190T400 ${R(150,190)}V300H0Z`,b);s+=P(`M0 250Q90 ${R(180,220)} 190 240T400 ${R(210,240)}V300H0Z`,'#fff');
    for(let j=0;j<3;j++){const x=70+j*110+R(-20,20),q=R(20,34),y=250-q;s+=C(x,y,q,[c,a,b][j])+C(x-q*.3,y-q*.15,q*.24,'#fff')+C(x+q*.35,y-q*.15,q*.24,'#fff')+C(x-q*.25,y-q*.1,q*.1,'#222')+C(x+q*.4,y-q*.1,q*.1,'#222')}}
  else if(k==='k'){s+=C(200,160,R(95,115),c)+C(165,135,12,b)+C(235,135,12,b)+P(`M140 170Q200 ${R(240,265)} 260 170Z`,b);for(let j=0;j<22;j++){const x=R(0,400),y=R(0,300);if(Math.hypot(x-200,y-160)>130)s+=`<rect x="${x.toFixed()}" y="${y.toFixed()}" width="16" height="8" rx="2" fill="${j%2?'#fff':b}" transform="rotate(${R(0,180).toFixed()} ${x.toFixed()} ${y.toFixed()})"/>`}}
  else if(k==='p'){const x=R(140,260);for(let j=0;j<12;j++){const t=j*Math.PI/6+r()*.1;s+=P(`M${x} 190L${x+600*Math.cos(t)} ${190+600*Math.sin(t)}L${x+600*Math.cos(t+.26)} ${190+600*Math.sin(t+.26)}Z`,b)}s+=C(x,190,62,c)+P(`M0 300V240L60 205L110 235L${x-20} 190L${x+50} 240L320 200L400 245V300Z`,'#2a0a12')}
  else if(k==='f'){for(let j=0;j<26;j++)s+=C(R(0,400),R(0,300),R(1.5,4),'#fff');const q=R(62,84);s+=C(200,155,q,c)+P(`M200 ${155-q}A${q} ${q} 0 0 1 200 ${155+q}A${q*1.5} ${q*1.5} 0 0 0 200 ${155-q}Z`,b)+`<ellipse cx="200" cy="155" rx="${q*1.75}" ry="${q*.34}" fill="none" stroke="#fff" stroke-width="9" transform="rotate(-18 200 155)"/>`+C(R(50,90),R(50,90),18,b)}
  else if(k==='t'){s+=P('M200 20L330 300H70Z',c)+C(200,150,24,'#2a0a12')+P('M168 300Q160 185 200 178T232 300Z','#2a0a12')+`<rect x="165" y="134" width="70" height="8" rx="4" fill="#2a0a12"/><path d="M180 136V112H220V136Z" fill="#2a0a12"/>`;for(let y=0;y<300;y+=34)s+=`<rect x="0" y="${y}" width="58" height="17" fill="${b}"/><rect x="342" y="${y}" width="58" height="17" fill="${b}"/>`}
  else{s+=C(R(270,330),75,36,c)+P('M0 300V210L70 130L105 165L165 70L200 40L232 78L300 165L335 135L400 205V300Z',b)+P('M165 70L200 40L232 78L214 96L200 80L186 100Z','#fff')+P('M70 130L105 165L88 172L70 155L52 164L48 155Z','#fff')+P('M0 300V250Q100 215 200 250T400 240V300Z','#3c7a2a')}
  return`<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="300" fill="${k==='p'||k==='k'||k==='a'?a:`url(#${g})`}"/>${s}</svg>`}
const imdb=m=>m[6]?`https://www.imdb.com/title/tt${m[6]}/`:`https://www.imdb.com/find/?s=tt&q=${encodeURIComponent((m[1]||m[0])+' '+m[2])}`;
const meta=m=>[m[2],m[3]?m[3]+' min':'',[...m[4]].map(c=>({a:'animirani',k:'komedija',p:'akcija',f:'fantazija/ZF',t:'triler/drama',s:'slovenski'})[c]).join(', ')].filter(Boolean).join(' · ');

{let s='',r=rng(8);const pc=(x,y,q)=>{for(const[a,b,z]of[[-.5,.1,.62],[.5,.15,.6],[0,-.45,.66],[0,.4,.55]])s+=`<circle cx="${x+a*q}" cy="${y+b*q}" r="${z*q}" fill="#fff"/>`;s+=`<circle cx="${x+q*.1}" cy="${y+q*.12}" r="${q*.3}" fill="#ffd23f"/><path d="M${x-q*.7} ${y+q*.45}q${q*.5} ${q*.55} ${q*1.1} ${q*.3}" stroke="#f0b92a" stroke-width="2.5" fill="none" stroke-linecap="round"/>`};
 pc(40,22,11);pc(150,14,12);pc(98,34,13);for(let y=62;y<112;y+=17)for(let x=34;x<172;x+=24)if(y>66||x>50&&x<150)pc(x+r()*8,y+r()*6,15);
 const X=(t,y)=>(20+(y-105)*.14)+t*(160-(y-105)*.28);for(let j=0;j<7;j++){const a=j/7,b=(j+1)/7;s+=`<path d="M${X(a,105)} 105L${X(b,105)} 105L${X(b,250)} 250L${X(a,250)} 250Z" fill="${j%2?'#fff':'#e8203f'}"/>`}
 s+=`<path d="M${X(.8,105)} 105L${X(1,105)} 105L${X(1,250)} 250L${X(.86,250)} 250Z" fill="#3a0410" opacity=".18"/><ellipse cx="100" cy="182" rx="50" ry="27" fill="#ffd23f"/><text x="100" y="192" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="27" fill="#3a0410">FILM</text>`;$('popcorn').innerHTML=s}

const radios=(id,list,k)=>$(id).innerHTML=list.map((o,i)=>`<label><input type="radio" name="${id}" id="${id}${i}" value="${i}"><span>${o[1]}</span></label>`).join('');
$('fg').innerHTML=GN.map((o,i)=>`<label><input type="checkbox" name="fg" id="fg${i}" value="${i}"><span>${o[1]}</span></label>`).join('');radios('fl',LN);radios('fk',KN);radios('fc',CN);
const FI=['fg','fl','fk','fc'];
function showPool(){const n=pool(S.f).length,c=Math.min(n,CN[S.f[3]][0]);$('pool').textContent=n<5?'Za to kombinacijo je premalo filmov. Izberi širšo zvrst ali daljši film.':c<CN[S.f[3]][0]?`Ustreza samo ${n} filmov, zato boste ocenili vse.`:`Izbiramo med ${n} filmi.`;$('go').disabled=n<5}
const showGenres=()=>GN.forEach((_,i)=>$('fg'+i).checked=i?!!(S.f[0]>>i-1&1):!S.f[0]);
$('make').addEventListener('change',e=>{const t=e.target;if(t.name==='fg'){const i=+t.value;S.f[0]=i?S.f[0]^mask(i):0;if(S.f[0]===63)S.f[0]=0;showGenres()}
  S.f=FI.map((i,k)=>k?+document.querySelector(`[name=${i}]:checked`).value:S.f[0]);showPool();save()});
$('make').onsubmit=e=>{e.preventDefault();newRoom()};
const seed=()=>crypto.getRandomValues(new Uint16Array(1))[0]&16383;
function newRoom(){enter(mkRoom(S.f,seed()))}
function enter(r){S.room=r;S.f=rdRoom(r);S.cur=null;S.people=[];S.v='lobby';const h='#soba-'+r.toLowerCase();if(location.hash!==h)location.hash=h;draw()}
function leave(){S.room='';S.cur=null;S.people=[];S.v='home';if(location.hash)location.hash='';draw()}
$('leave1').onclick=$('leave2').onclick=leave;
$('join').onsubmit=e=>{e.preventDefault();const r=clean($('jcode').value);if(rdRoom(r)){$('jerr').textContent='';$('jcode').value='';enter(r)}else $('jerr').textContent='Te sobe ni. Koda ima 5 znakov, preveri jo še enkrat.'};
$('start').onsubmit=e=>{e.preventDefault();begin($('name').value.trim())};
function begin(n){S.name=n;S.cur={name:n||'Gost '+(S.people.length+1),votes:[],veto:-1};S.v='vote';draw()}

/* vlečenje */
let D=[],busy=false;
const card=(i,next)=>{const m=FILMS[i];return`<article class="film${next?' next':''}"><div class="art">${art(i)}</div><div class="stamp y">JA</div><div class="stamp n">NE</div><div class="txt"><h2>${esc(m[0])}</h2>${m[1]?`<span class="orig">${esc(m[1])}</span>`:''}<span class="meta">${meta(m)}</span><p>${esc(m[7])}</p><a href="${imdb(m)}" target="_blank" rel="noopener" draggable="false">Ocena na IMDb</a></div></article>`};
function drawVote(){const i=S.cur.votes.length,n=D.length;$('who').textContent=S.cur.name;$('cnt').textContent=`${i+1} od ${n}`;$('prog').style.width=i/n*100+'%';$('undo').disabled=!i;$('veto').disabled=S.cur.veto>=0;$('vh').textContent=S.cur.veto>=0?'Veto je porabljen.':'Veto imaš en sam: film zagotovo izloči.';
  $('deck').innerHTML=(i+1<n?card(D[i+1],1):'')+card(D[i]);drag($('deck').lastElementChild)}
function drag(el){let x0=null,dx=0,on=false;const[y,n]=el.querySelectorAll('.stamp');
  el.onpointerdown=e=>{if(busy||e.button)return;x0=e.clientX;dx=0;on=false;el.classList.remove('back')};
  el.onpointermove=e=>{if(x0===null)return;dx=e.clientX-x0;if(!on&&Math.abs(dx)>8){on=true;el.setPointerCapture(e.pointerId)}if(on){el.style.transform=`translateX(${dx}px) rotate(${dx/22}deg)`;y.style.opacity=Math.max(0,Math.min(1,dx/90));n.style.opacity=Math.max(0,Math.min(1,-dx/90))}};
  const end=()=>{if(x0===null)return;x0=null;if(on&&Math.abs(dx)>90)cast(dx>0?1:0);else{el.classList.add('back');el.style.transform='';y.style.opacity=n.style.opacity=0}};
  el.onpointerup=end;el.onpointercancel=()=>{dx=0;end()};el.addEventListener('click',e=>{if(on)e.preventDefault()},true);el.ondragstart=()=>false}
function cast(v,veto){if(busy||S.v!=='vote')return;busy=true;const el=$('deck').lastElementChild;el.classList.add('back');el.style.transform=`translateX(${v?130:-130}%) rotate(${v?18:-18}deg)`;
  if(veto)S.cur.veto=S.cur.votes.length;S.cur.votes.push(v);save();
  setTimeout(()=>{busy=false;if(S.cur.votes.length===D.length){S.people.push({name:S.cur.name,code:enc(S.room,S.cur.votes,S.cur.veto),here:1});S.cur=null;S.v='done'}draw()},190)}
$('yes').onclick=()=>cast(1);$('no').onclick=()=>cast(0);$('veto').onclick=()=>{if(S.cur.veto<0)cast(0,1)};
$('undo').onclick=()=>{if(busy||!S.cur.votes.length)return;S.cur.votes.pop();if(S.cur.veto===S.cur.votes.length)S.cur.veto=-1;draw()};
addEventListener('keydown',e=>{if(S.v!=='vote')return;if(e.key==='ArrowRight')cast(1);if(e.key==='ArrowLeft')cast(0)});

/* rezultat */
let lucky=-1;
function hit(h,w){const m=FILMS[D[h.i]];return`<article class="hit${w?' win':''}"><div class="art">${art(D[h.i])}</div><div class="t"><h2>${esc(m[0])}</h2><b>Za: ${h.n} od ${S.people.length}</b><span>${meta(m)}</span><a href="${imdb(m)}" target="_blank" rel="noopener">Odpri na IMDb</a></div></article>`}
function drawDone(){const last=[...S.people].reverse().find(p=>p.here);$('mine').hidden=!last;if(last){$('mlab').textContent=last.name.startsWith('Gost')?'Tvoja koda':`Koda za: ${last.name}`;$('mycode').textContent=spaced(last.code)}
  $('people').innerHTML=S.people.map((p,i)=>`<li><span>${esc(p.name)}</span><button class="link" data-i="${i}" aria-label="Odstrani: ${esc(p.name)}">Odstrani</button></li>`).join('');
  const P=S.people.map(p=>dec(S.room,p.code,D.length)).filter(Boolean),R=$('res');
  if(P.length<2){R.innerHTML='<p>Rezultat se pokaže, ko sta vpisana vsaj dva glasova.</p>';return}
  const t=D.map((_,i)=>({i,n:P.reduce((s,p)=>s+p.votes[i],0),x:P.some(p=>p.veto===i)})).filter(h=>!h.x&&h.n).sort((a,b)=>b.n-a.n||a.i-b.i),all=t.filter(h=>h.n===P.length);
  if(!t.length){R.innerHTML='<h2>Nobenega skupnega filma</h2><p>Poskusite nov krog z drugimi filmi.</p>';return}
  const list=all.length?all:t.slice(0,3);
  R.innerHTML=`<h2>${all.length===1?'Imamo film!':all.length?'Vsem je všeč več filmov':'Popolnega ujemanja ni, najbližje je'}</h2>`+(list.length>1?'<button id="rand">Naj odloči naključje</button>':'')+list.map(h=>hit(h,all.length===1||h.i===lucky)).join('');
  if($('rand'))$('rand').onclick=()=>{const old=lucky;do lucky=list[Math.floor(Math.random()*list.length)].i;while(list.length>1&&lucky===old);drawDone();R.querySelector('.win').scrollIntoView({block:'center',behavior:'smooth'})}}
$('people').onclick=e=>{const b=e.target.closest('button');if(b){S.people.splice(+b.dataset.i,1);lucky=-1;draw()}};
$('nf').onsubmit=e=>{e.preventDefault();const c=clean($('ocode').value),er=$('oerr');lucky=-1;
  if(!dec(S.room,c,D.length)){er.textContent=`Koda se ne ujema s to sobo (${S.room}). Ima ${bits(D.length)[0]} znakov, preveri, ali je prav prepisana.`;return}
  const n=$('oname').value.trim();if(S.people.some(p=>p.code===c)&&(!n||S.people.some(p=>p.code===c&&p.name===n))){er.textContent='Ta koda je že vpisana. Če ima nekdo res enake glasove, dodaj njegovo ime.';return}
  er.textContent='';S.people.push({name:n||'Gost '+(S.people.length+1),code:c});$('oname').value=$('ocode').value='';draw();$('oname').focus({preventScroll:true})};
$('pass').onclick=()=>{S.name='';S.v='lobby';draw();$('name').focus()};
$('again').onclick=()=>{let r;do r=mkRoom(S.f,seed());while(r===S.room);const n=S.name;enter(r);S.name=n;draw()};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('mycode').textContent.replace(/ /g,''));$('copy').textContent='Kopirano'}catch{$('copy').textContent='Kopiranje ni uspelo'}setTimeout(()=>$('copy').textContent='Kopiraj kodo',1600)};

function drawLobby(){const f=S.f,n=D.length;$('lh').textContent=S.people.length?'Kdo je na vrsti?':'Soba je odprta';$('lsum').textContent=`${n} filmov · ${f[0]?genres(f[0]).map(g=>g[1]).join(', '):'vse po malem'}${LN[f[1]][0]?' · '+LN[f[1]][1].toLowerCase():''}${f[2]?' · primerno za otroke':''}`;$('rc').textContent=S.room;$('qr').hidden=!!S.people.length;$('name').value=S.name;
  $('qrimg').hidden=!BASE;$('qrt').textContent=BASE?'Skeniraj s kamero telefona ali vpiši kodo sobe':'Prijatelji odprejo isto datoteko in vpišejo to kodo sobe';
  if(BASE)try{const q=qrcode(0,'M');q.addData(BASE+'#soba-'+S.room.toLowerCase());q.make();$('qrimg').innerHTML=q.createSvgTag({scalable:true,margin:8})}catch{$('qrimg').textContent=''}}
let shown='';
function draw(){for(const v of['home','lobby','vote','done'])$(v).hidden=S.v!==v;if(S.room)D=deck(S.room);
  if(S.v==='home'){showGenres();FI.slice(1).forEach((i,k)=>$(i+S.f[k+1]).checked=true);showPool()}if(S.v==='lobby')drawLobby();if(S.v==='vote')drawVote();if(S.v==='done')drawDone();
  if(shown!==S.v){scrollTo(0,0);shown=S.v}save()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
const fromHash=()=>{const m=/^#soba-([a-z0-9]{4,5})$/i.exec(location.hash),r=m&&m[1].toUpperCase();return r&&rdRoom(r)?r:''};
function boot(d){let o=d&&d.v?d:null;if(!o)try{o=JSON.parse(localStorage.getItem(KEY))}catch{}
  if(o&&o.f&&!o.fv){o.f[0]=mask(o.f[0]);o.fv=2}
  if(o&&o.v&&(!o.room||rdRoom(o.room)))S={...S,...o};
  if(S.v==='vote'&&(!S.cur||S.cur.votes.length>=deck(S.room).length)||S.v!=='home'&&!S.room)S.v=S.room?'lobby':'home';
  const r=fromHash();if(r&&r!==S.room)enter(r);else draw()}
addEventListener('hashchange',()=>{const r=fromHash();if(r&&r!==S.room)enter(r)});
const H=window.claude?.hot;H?.snapshot?.(()=>S);H?.ready?H.ready(boot):boot(H?.data);
}
