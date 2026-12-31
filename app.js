const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const THEMES={'Burgundy vintage':['#f3e9d8','#fffaf0','#3b1f24','#7b2235'],'Pink romantic':['#fde4ec','#fff6f9','#4a2233','#c2406e'],'Beige minimal':['#eee6dc','#faf7f2','#3d3128','#8a6a4f'],'Coquette':['#fff0f3','#ffffff','#5a3a44','#b85c7a'],'Dark academia':['#2b221b','#3a2e24','#eadfc8','#c49a5a'],'Blue and silver':['#dfe6ee','#f7f9fc','#1c2a44','#3d5f8f'],'Botanical':['#e3eadc','#f8faf3','#23331f','#4d7043'],'Pinterest clean':['#ffffff','#f6f6f6','#202020','#c31f2f'],'Retro 2000s':['#d9f3ff','#fff6fd','#2b1b5a','#c0168f'],'Soft pastel':['#eee8fa','#fffdf8','#3c3554','#7665b0'],'Editorial':['#f4f4f4','#ffffff','#000000','#000000'],'Celestial':['#171a38','#242850','#ece9ff','#d8bd6a']};
const MOODS={Happy:['😊','#f2c14e'],Calm:['😌','#8fbf9f'],Excited:['🤩','#f08a5d'],Loved:['🥰','#e56b8a'],Okay:['🙂','#b7a99a'],Tired:['🥱','#9a8fbf'],Sad:['😢','#6b8fbf'],Stressed:['😣','#b8463f']};
const MONTHS='January February March April May June July August September October November December'.split(' ');
let db,data={},cfg={theme:'Burgundy vintage',name:'',dark:false,events:[]};
const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const store=m=>db.transaction('kv',m).objectStore('kv');
async function put(k,v){try{await req(store('readwrite').put(v,k))}catch(e){alert('Could not save. Your phone may be out of space.')}}
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const date=k=>new Date(k+'T12:00');
const today=()=>{const t=iso(new Date());return t<'2027-01-01'?'2027-01-01':t>'2027-12-31'?'2027-12-31':t};
const day=k=>data[k]||{photos:[],moods:[],note:'',people:'',song:null};
const save=(k,d)=>(data[k]=d,put('d:'+k,d));
const nice=k=>date(k).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
function theme(){const [bg,card,ink,ac]=THEMES[cfg.theme];const dk=cfg.dark;
 Object.entries({bg:dk?'#1b1719':bg,card:dk?'#292326':card,ink:dk?'#f4ecee':ink,ac:dk?`color-mix(in srgb,${ac} 55%,white)`:ac}).forEach(([k,v])=>document.documentElement.style.setProperty('--'+k,v))}
const pol=(src,cap,k)=>`<a href="#day/${k}" class="pol"><img src="${src}" alt="${esc(cap)}"><span class="hand">${esc(cap)}</span></a>`;
const main=d=>d.photos.find(p=>p.main)||d.photos[0];
const song=s=>s?`<div class="row">${s.art?`<img src="${esc(s.art)}" width="64" alt="">`:''}<div><b>${esc(s.title)}</b><br>${esc(s.artist)}${s.url?`<br><a href="${esc(s.url)}" style="color:var(--ac)">Open in Spotify</a>`:''}</div></div>`:'<p>No song yet.</p>';
const dates=()=>Object.keys(data).sort();

const views={
home(){const t=today(),d=day(t),now=iso(new Date()),n=now<'2027'?0:Math.min(365,Math.round((date(now)-date('2027-01-01'))/864e5)+1);
 const ev=cfg.events.filter(e=>e.date>=now).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,4),p=main(d);
 app.innerHTML=`<p class="hand">Welcome${cfg.name?', '+esc(cfg.name):''}</p><h1>The 2027 issue</h1><p>${new Date().toDateString()}</p>
 <progress max="365" value="${n}"></progress><p>${n} days passed, ${365-n} to go</p>
 ${p?pol(p.src,p.cap||nice(t),t):`<p><a class="btn" href="#day/${t}">Add the photo for ${nice(t)}</a></p>`}
 <p>Mood: ${d.moods.map(m=>MOODS[m][0]+' '+m).join(', ')||'not picked yet'}</p>${song(d.song)}
 <p><button id="sur">✨ Take me back</button></p><div id="mem"></div>
 <h2>Coming up</h2>${ev.map(e=>`<p>${nice(e.date)}: ${esc(e.title)}</p>`).join('')||'<p>Add a birthday or plan below.</p>'}
 <input type="date" id="ed" min="2027-01-01" max="2027-12-31"><input id="et" placeholder="Birthday or event"><button id="ea">Add event</button>`;
 $('#sur').onclick=()=>{const k=dates().filter(k=>main(data[k])||data[k].song);if(!k.length){$('#mem').textContent='Save a photo or song first, then come back.';return}const r=k[Math.random()*k.length|0],x=data[r],q=main(x);$('#mem').innerHTML=`<h2>${nice(r)}</h2>${q?pol(q.src,q.cap,r):''}${song(x.song)}<p>${esc(x.note)}</p>`};
 $('#ea').onclick=async()=>{if(!$('#ed').value||!$('#et').value)return;cfg.events.push({date:$('#ed').value,title:$('#et').value});await put('cfg',cfg);views.home()}},
day(k){k=/^2027-\d\d-\d\d$/.test(k)?k:today();const d=structuredClone(day(k));
 const move=n=>{const x=date(k);x.setDate(x.getDate()+n);const s=iso(x);return s.startsWith('2027')?s:k};
 const commit=async()=>{await save(k,d);views.day(k)};
 app.innerHTML=`<div class="row"><a class="btn" href="#day/${move(-1)}">‹ Before</a><a class="btn" href="#day/${move(1)}">Next ›</a></div><h1>${nice(k)}</h1>
 <label class="btn">📷 Add photos<input id="ph" type="file" accept="image/*" multiple hidden></label>
 <div class="grid">${d.photos.map((p,i)=>`<div><div class="pol"><img src="${p.src}" alt=""><span class="hand">${esc(p.cap)}</span></div><input data-c="${i}" value="${esc(p.cap)}" placeholder="Caption (optional)"><button data-m="${i}" class="${p===main(d)?'on':''}">Main</button> <button data-x="${i}">Delete</button></div>`).join('')}</div>
 <h2>How did it feel?</h2><div class="row">${Object.entries(MOODS).map(([m,[e]])=>`<button data-mood="${m}" class="${d.moods.includes(m)?'on':''}">${e} ${m}</button>`).join('')}</div>
 <h2>Song of the day</h2>${song(d.song)}
 <input id="q" placeholder="Paste a Spotify link, or type a song name"><input id="ar" placeholder="Artist (if typing it yourself)">
 <div class="row"><button id="use">Save this song</button><button id="find">Search Spotify</button><button id="rec">Recently played</button></div><div id="res"></div>
 <h2>Little things</h2><input id="note" value="${esc(d.note)}" placeholder="Highlight of the day (optional)"><input id="people" value="${esc(d.people)}" placeholder="Who was there (optional)">`;
 $('#ph').onchange=async e=>{app.style.opacity=.5;for(const f of e.target.files){try{const b=await createImageBitmap(f),s=Math.min(1,1400/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*s;c.height=b.height*s;c.getContext('2d').drawImage(b,0,0,c.width,c.height);d.photos.push({src:c.toDataURL('image/jpeg',.82),cap:''})}catch(x){alert('One picture could not be opened.')}}app.style.opacity=1;commit()};
 app.querySelectorAll('[data-c]').forEach(i=>i.onchange=()=>{d.photos[i.dataset.c].cap=i.value;commit()});
 app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{d.photos.forEach((p,i)=>p.main=i==b.dataset.m);commit()});
 app.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{if(confirm('Delete this photo?')){d.photos.splice(b.dataset.x,1);commit()}});
 app.querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>{const m=b.dataset.mood;d.moods=d.moods.includes(m)?d.moods.filter(x=>x!==m):[...d.moods,m];commit()});
 ['note','people'].forEach(f=>$('#'+f).onchange=e=>{d[f]=e.target.value;save(k,d)});
 $('#use').onclick=async()=>{const v=$('#q').value.trim();if(!v)return;let s={title:v,artist:$('#ar').value};
  if(v.startsWith('https://open.spotify.com/')){s={title:'Spotify song',artist:$('#ar').value,url:v};try{const o=await(await fetch('https://open.spotify.com/oembed?url='+encodeURIComponent(v))).json();s.title=o.title;s.art=o.thumbnail_url}catch(e){}}
  d.song=s;commit()};
 const list=a=>{$('#res').innerHTML=a.map((t,i)=>`<p><button data-t="${i}">${esc(t.name)}, ${esc(t.artists[0].name)}</button></p>`).join('')||'Nothing found.';$('#res').querySelectorAll('button').forEach(b=>b.onclick=()=>{const t=a[b.dataset.t];d.song={title:t.name,artist:t.artists.map(x=>x.name).join(', '),art:t.album.images[0]?.url,url:t.external_urls.spotify};commit()})};
 $('#find').onclick=async()=>{try{list((await api('search?type=track&limit=8&q='+encodeURIComponent($('#q').value))).tracks.items)}catch(e){$('#res').textContent=e.message}};
 $('#rec').onclick=async()=>{try{list((await api('me/player/recently-played?limit=20')).items.map(x=>x.track))}catch(e){$('#res').textContent=e.message}}},
cal(){app.innerHTML=`<h1>Year in pixels</h1><p>${Object.entries(MOODS).map(([m,[e,c]])=>`<span style="border-bottom:6px solid ${c}">${e} ${m}</span> `).join('')}</p><p>Plain squares are not filled in. 📷 has a photo, ♪ has a song.</p>`+
 MONTHS.map((m,i)=>{const n=new Date(2027,i+1,0).getDate(),off=(new Date(2027,i,1).getDay()+6)%7;return`<h2><a href="#month/${i}" style="color:var(--ac)">${m}</a></h2><div class="cal">${'<i></i>'.repeat(off)}${Array.from({length:n},(_,j)=>{const k=iso(new Date(2027,i,j+1)),d=day(k),c=d.moods.map(x=>MOODS[x][1]);return`<button aria-label="${nice(k)} ${d.moods.join(' ')}" onclick="location.hash='day/${k}'" style="${c.length?`background:linear-gradient(135deg,${c.map((x,a)=>`${x} ${a/c.length*100}% ${(a+1)/c.length*100}%`)});color:#111`:''}">${j+1}<br>${d.photos.length?'📷':''}${d.song?'♪':''}</button>`}).join('')}</div>`}).join('')},
month(i){i=+i||0;const ks=dates().filter(k=>+k.slice(5,7)===i+1),all=ks.map(k=>data[k]),count=a=>Object.entries(a.reduce((o,x)=>(o[x]=(o[x]||0)+1,o),{})).sort((a,b)=>b[1]-a[1]);
 app.innerHTML=`<h1>${MONTHS[i]}</h1><p>${all.reduce((n,d)=>n+d.photos.length,0)} photos, ${all.filter(d=>d.song).length} songs</p><h2>Moods</h2>${count(all.flatMap(d=>d.moods)).map(([m,n])=>`<p>${MOODS[m][0]} ${m}: ${n}<progress max="31" value="${n}"></progress></p>`).join('')||'<p>No moods yet.</p>'}
 <h2>Soundtrack</h2>${ks.filter(k=>data[k].song).map(k=>`<p>${nice(k)}</p>${song(data[k].song)}`).join('')||'<p>No songs yet.</p>'}
 <h2>Collage</h2><div class="grid">${ks.filter(k=>main(data[k])).map(k=>pol(main(data[k]).src,main(data[k]).cap,k)).join('')}</div>`},
photos(){app.innerHTML=`<h1>Memory museum</h1><input id="s" placeholder="Search captions, songs, artists, people, dates"><div id="g"></div>`;
 const draw=()=>{const q=$('#s').value.toLowerCase();const ks=dates().filter(k=>{const d=data[k];return[k,nice(k),d.note,d.people,d.song?.title,d.song?.artist,...d.photos.map(p=>p.cap)].join(' ').toLowerCase().includes(q)});
  $('#g').innerHTML=ks.map(k=>`<h2><a href="#day/${k}" style="color:var(--ac)">${nice(k)}</a></h2><p>${esc(data[k].note)}</p><div class="grid">${data[k].photos.map(p=>pol(p.src,p.cap,k)).join('')}</div>`).join('')||'<p>No memories here yet.</p>'};$('#s').oninput=draw;draw()},
set(){app.innerHTML=`<h1>Settings</h1><input id="nm" value="${esc(cfg.name)}" placeholder="Your name">
 <h2>Theme</h2><div class="row">${Object.entries(THEMES).map(([n,c])=>`<button data-th="${n}" style="background:${c[0]};color:${c[2]};border-color:${c[3]}" >${n===cfg.theme?'✓ ':''}${n}</button>`).join('')}</div><p><button id="dk">${cfg.dark?'Use light mode':'Use dark mode'}</button></p>
 <h2>Spotify</h2><input id="cid" value="${esc(localStorage.cid||'')}" placeholder="Paste your Client ID"><p>Redirect URI to give Spotify:<br><b style="word-break:break-all">${esc(redirect())}</b></p><p>${localStorage.tok?'Connected to Spotify.':'Not connected.'}</p><button id="con">Connect Spotify</button> <button id="dis">Disconnect</button>
 <h2>Backup</h2><p>Your journal lives only on this device. Save a backup every week.</p><button id="ex">Save backup</button> <label class="btn">Restore backup<input id="im" type="file" hidden></label>`;
 $('#nm').onchange=e=>{cfg.name=e.target.value;put('cfg',cfg)};
 app.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{cfg.theme=b.dataset.th;cfg.dark=false;put('cfg',cfg);theme();views.set()});
 $('#dk').onclick=()=>{cfg.dark=!cfg.dark;put('cfg',cfg);theme();views.set()};
 $('#cid').onchange=e=>localStorage.cid=e.target.value.trim();$('#con').onclick=connect;$('#dis').onclick=()=>{localStorage.removeItem('tok');views.set()};
 $('#ex').onclick=async()=>{const f=new File([JSON.stringify({data,cfg})],'journal-backup-'+iso(new Date())+'.json',{type:'application/json'});if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()};
 $('#im').onchange=async e=>{try{const b=JSON.parse(await e.target.files[0].text());if(!b.data||!b.cfg||!(THEMES[b.cfg.theme]||b.cfg.custom))throw 0;if(!confirm('Restore? Days in the backup replace the same days here.'))return;for(const[k,v]of Object.entries(b.data))if(/^2027-\d\d-\d\d$/.test(k))await save(k,v);cfg={...cfg,...b.cfg};await put('cfg',cfg);theme();alert('Restored.')}catch(x){alert('That file is not a journal backup.')}}}
};
const redirect=()=>location.origin+location.pathname;
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
async function connect(){if(!localStorage.cid)return alert('Paste your Client ID first.');const v=b64(crypto.getRandomValues(new Uint8Array(64))),st=b64(crypto.getRandomValues(new Uint8Array(16)));localStorage.ver=v;localStorage.st=st;
 location.href='https://accounts.spotify.com/authorize?'+new URLSearchParams({response_type:'code',client_id:localStorage.cid,scope:'user-read-recently-played',redirect_uri:redirect(),state:st,code_challenge_method:'S256',code_challenge:b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)))})}
async function token(p){const r=await fetch('https://accounts.spotify.com/api/token',{method:'POST',body:new URLSearchParams({client_id:localStorage.cid,...p})}),j=await r.json();if(!r.ok)throw Error('Spotify sign-in expired. Connect again in Settings.');localStorage.tok=JSON.stringify({a:j.access_token,r:j.refresh_token||p.refresh_token,x:Date.now()+j.expires_in*1000-6e4})}
async function api(path){if(!localStorage.tok)throw Error('Connect Spotify in Settings first.');let t=JSON.parse(localStorage.tok);if(Date.now()>t.x){await token({grant_type:'refresh_token',refresh_token:t.r});t=JSON.parse(localStorage.tok)}
 const r=await fetch('https://api.spotify.com/v1/'+path,{headers:{Authorization:'Bearer '+t.a}});if(!r.ok)throw Error('Spotify said no (error '+r.status+'). Check your Premium and setup.');return r.json()}
function route(){const[v,a]=location.hash.slice(1).split('/');(views[v]||views.home)(a);scrollTo(0,0)}
(async()=>{const o=indexedDB.open('journal2027',1);o.onupgradeneeded=()=>o.result.createObjectStore('kv');db=await req(o);
 const[ks,vs]=await Promise.all([req(store('readonly').getAllKeys()),req(store('readonly').getAll())]);ks.forEach((k,i)=>k==='cfg'?cfg=vs[i]:data[k.slice(2)]=vs[i]);
 navigator.storage?.persist?.();theme();
 const u=new URLSearchParams(location.search);if(u.has('code')){try{if(u.get('state')!==localStorage.st)throw Error('Sign-in did not match. Try again.');await token({grant_type:'authorization_code',code:u.get('code'),redirect_uri:redirect(),code_verifier:localStorage.ver})}catch(e){alert(e.message)}history.replaceState(0,'',redirect()+'#set')}
 onhashchange=route;route();navigator.serviceWorker?.register('sw.js')})().catch(()=>app.textContent='The journal could not open its storage. Turn off Private Browsing and reload.');
