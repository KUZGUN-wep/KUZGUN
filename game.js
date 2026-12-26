const $=s=>document.querySelector(s);
const fail=m=>{const s=$('#screen');s.hidden=false;s.innerHTML=`<h1>Hata</h1><p>Oyun yüklenemedi: ${m}</p><p>İnternet bağlantını kontrol edip sayfayı yenile.</p>`};
addEventListener('error',e=>fail(e.message));
if(!window.THREE)fail('Three.js indirilemedi.');
const T=THREE, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);

/* ---------- Sahne ---------- */
const R=new T.WebGLRenderer({antialias:true});
R.toneMapping=T.ACESFilmicToneMapping; R.toneMappingExposure=1.25;
R.shadowMap.type=T.PCFSoftShadowMap; document.body.prepend(R.domElement);
const scene=new T.Scene(); scene.background=new T.Color(0x11141a); scene.fog=new T.FogExp2(0x11141a,.022);
const cam=new T.PerspectiveCamera(58,1,.1,160);
const mat=(c,r=.8,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
function mesh(g,m,x=0,y=0,z=0,p=scene){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const box=(w,h,d,m,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
const cyl=(a,b,h,m,x,y,z,p,open)=>mesh(new T.CylinderGeometry(a,b,h,24,1,!!open),m,x,y,z,p);
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}

// Islak zemin yansımaları için küçük ortam haritası
{const e=new T.Scene();e.background=new T.Color(0x1b2230);
 [[0xffb864,-8,3,0],[0xffd9a0,8,4,-5],[0x8aa2c8,0,9,6],[0x7a1f30,5,2,8]].forEach(([c,x,y,z])=>{const m=new T.Mesh(new T.SphereGeometry(1.3),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);e.add(m)});
 scene.environment=new T.PMREMGenerator(R).fromScene(e,.04).texture}

scene.add(new T.HemisphereLight(0x8d9bb8,0x2a2220,.9));
const moon=new T.DirectionalLight(0xaebbe0,1.1);moon.castShadow=true;
Object.assign(moon.shadow.camera,{left:-18,right:18,top:18,bottom:-18});moon.shadow.bias=-.0005;scene.add(moon,moon.target);

/* ---------- Mahalle ---------- */
const solids=[];
function wall(x,z,w,d,h,m){const o=box(w,h,d,m,x,h/2,z);const s={x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2,h,o};solids.push(s);return s}
const rough=tex(256,256,g=>{g.fillStyle='#555';g.fillRect(0,0,256,256);for(let i=0;i<90;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.7})`;g.beginPath();g.ellipse(Math.random()*256,Math.random()*256,Math.random()*24,Math.random()*12,0,0,7);g.fill()}});
rough.wrapS=rough.wrapT=T.RepeatWrapping;rough.repeat.set(20,36);rough.colorSpace=T.NoColorSpace;
const ground=mesh(new T.PlaneGeometry(150,260),mat(0x23252a,.9,.35,{roughnessMap:rough,envMapIntensity:1.4}),20,0,-25);ground.rotation.x=-Math.PI/2;

const win=tex(128,256,g=>{g.fillStyle='#34343a';g.fillRect(0,0,128,256);for(let y=20;y<220;y+=50)for(let x=14;x<110;x+=38){g.fillStyle=Math.random()<.22?'#c79a58':'#101217';g.fillRect(x,y,22,30);g.fillStyle='#222';g.fillRect(x+10,y,2,30)}});
const facade=[0x99928c,0x77797f,0x8a7670].map(c=>mat(c,.85,0,{map:win,emissive:0xffffff,emissiveMap:win,emissiveIntensity:.12}));
for(let z=20,i=0;z>-30;z-=10,i++){wall(-11,z-5,6,10,7+i%3*1.5,facade[i%3]);wall(11,z-5,6,10,8-i%3,facade[(i+1)%3])}
const dark=mat(0x2b2a2e,.9);
wall(-8.5,21,11,2,6,facade[1]);wall(8.5,21,11,2,6,facade[1]);
wall(-8,-31,12,2,7,facade[0]);wall(8,-31,12,2,7,facade[2]);
wall(-3,-37,2,12,6,dark);wall(3,-37,2,12,6,dark);
const gate=wall(0,-31,4,.4,3,mat(0x3a2528,.5,.6));
// Depo
wall(-8.5,-43,13,1,7,dark);wall(8.5,-43,13,1,7,dark);wall(-15,-58,1,30,7,dark);wall(15,-58,1,30,7,dark);wall(0,-73,31,1,7,dark);
const wood=mat(0x5b4330,.75);
[[-6,-52],[5,-53],[0,-57],[-9,-62],[8,-64],[-2,-66]].forEach(([x,z])=>wall(x,z,2.4,1.2,1.3,wood));

function sign(text,x,y,z,ry,color){const t=tex(512,128,g=>{g.fillStyle='#171012';g.fillRect(0,0,512,128);g.fillStyle=color;g.font='56px Georgia';g.textAlign='center';g.fillText(text,256,84)});const m=mesh(new T.PlaneGeometry(3.6,.9),new T.MeshBasicMaterial({map:t}),x,y,z);m.rotation.y=ry}
sign('KIRAATHANE',-7.9,3.2,0,Math.PI/2,'#e3a75c');sign('TERZİ NURİ',7.9,3.1,-12,-Math.PI/2,'#8d8a86');sign('BAKKAL',7.9,3.1,8,-Math.PI/2,'#9a5560');sign('DEPO 7',0,4,-42.4,0,'#a8a29a');
box(.1,2.4,1.6,mat(0xc98d4a,.5,0,{emissive:0x9a5a20,emissiveIntensity:.8}),-7.95,1.2,0);

const glow=tex(64,256,g=>{const r=g.createRadialGradient(32,128,0,32,128,32);r.addColorStop(0,'#fff');r.addColorStop(1,'#000');g.setTransform(1,0,0,4,0,-384);g.fillStyle=r;g.fillRect(0,96,64,64)});
function lamp(x,z,real){cyl(.06,.09,4.4,dark,x,2.2,z);mesh(new T.SphereGeometry(.17),new T.MeshBasicMaterial({color:0xffdca0}),x,4.5,z);
 const s=mesh(new T.PlaneGeometry(1.4,7),new T.MeshBasicMaterial({map:glow,color:0x8a5a25,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),x*.7,.02,z);s.rotation.x=-Math.PI/2;
 lampPos.push([x,z])}
const lampPos=[],pool=[0,1,2,3].map(()=>{const l=new T.PointLight(0xffb566,30,18,1.8);scene.add(l);return l});
lamp(-6.5,9,1);lamp(6.5,-4,1);lamp(-6.5,-17,1);lamp(6.5,-27,1);lamp(-13,-55,1);lamp(13,-66,1);

// Meydan
wall(20,21,12,2,6,facade[0]);wall(-15,21,2,2,6,dark);wall(-32,21,2,2,6,dark);
wall(-33,40,2,36,8,facade[1]);wall(27,40,2,36,7,facade[2]);wall(-18.5,59,29,2,6,facade[0]);wall(15.5,59,23,2,6,facade[1]);
wall(0,40,4,4,.9,mat(0x6b6f76,.4,.3));cyl(.25,.4,2,dark,0,1.6,40);
wall(-14,42,3,3,12,facade[2]);sign('SAAT 03:15',-14,8,40.4,Math.PI,'#d8c49a');
const cloth=mat(0x5a1626,.7);
[[-6,33],[8,36],[-4,50],[10,47],[-22,35],[18,52]].forEach(([x,z])=>{wall(x,z,2.6,1.2,1.3,wood);box(3,.1,1.8,cloth,x,2.6,z);cyl(.04,.04,2.6,dark,x+1.4,1.3,z)});
[[-24,48],[20,30],[-10,54],[16,42]].forEach(([x,z])=>{wall(x,z,.5,.5,3,wood);mesh(new T.IcosahedronGeometry(1.7,1),mat(0x1c2a22,1),x,4,z)});
// Arka sokaklar
wall(-31.5,-4,1,50,7,facade[1]);wall(-14.5,-4,1,50,7,dark);wall(-23,-29,18,1,7,facade[0]);
[[-27,10,8],[-19,-1,8],[-27,-12,8]].forEach(([x,z,w])=>wall(x,z,w,1.5,3,facade[2]));
[[-20,8],[-25,-7],[-20,-17]].forEach(([x,z])=>wall(x,z,2,1.1,1.3,wood));
// İskele
wall(-14.5,76,1,34,.9,wood);wall(14.5,76,1,34,.9,wood);wall(0,93,30,1,.9,wood);
const sea=mat(0x0c1a26,.08,.6,{envMapIntensity:2});
[[-40,85,50,66],[40,85,50,66],[0,114,30,40]].forEach(([x,z,w,d])=>{mesh(new T.PlaneGeometry(w,d),sea,x,.04,z).rotation.x=-Math.PI/2});
[[-20,70],[21,82],[-8,100]].forEach(([x,z])=>{box(3,1,7,dark,x,.5,z);cyl(.08,.1,6,wood,x,3,z)});
[[-6,70],[6,74],[-3,82],[8,86]].forEach(([x,z])=>wall(x,z,4,2,1.3,mat(0x3d4a55,.5,.4)));
sign('MEYDAN',0,4,20,Math.PI,'#e3a75c');sign('İSKELE',0,4,57.9,Math.PI,'#8fb0c8');sign('ARKA SOKAK',-23,4,21,0,'#a8a29a');
[[-8,28],[9,29],[-22,44],[18,46],[0,55],[-12,66],[12,80],[-12,90],[-17,14],[-29,-4],[-17,-22]].forEach(([x,z])=>lamp(x,z));

// Kahvehane içi (ayrı oda)
const plaster=mat(0x5a4a40,.9);
wall(60,-4,9,.4,3.6,plaster);wall(60,4,9,.4,3.6,plaster);wall(55.5,0,.4,8,3.6,plaster);wall(64.5,0,.4,8,3.6,plaster);
wall(60,-1.2,1.4,1.4,.8,wood);
{const l=new T.PointLight(0xffc27a,25,14);l.position.set(60,3,0);scene.add(l)}
[-.35,.3].forEach(x=>cyl(.06,.045,.13,mat(0x7a2418,.2),60+x,.87,-1));

/* ---------- İnsan modeli (değiştirmek için makeMan'i düzenle) ---------- */
function makeMan(hero,coatColor=0x0e0e11){
 const g=new T.Group(),coat=mat(coatColor,.62,.08),lining=mat(0x4a0f1c,.6,0,{side:T.BackSide}),shirt=mat(0x2c2e33),pants=mat(0x17181c),leather=mat(0x1b1210,.35,.15),skin=mat(0xa87860,.65),hair=mat(0x17110e),silver=mat(0x9a9da2,.45,.8);
 const cap=(r,l,m,y,p)=>mesh(new T.CapsuleGeometry(r,l,6,14),m,0,y,0,p);
 const joint=(x,y,p=g)=>{const j=new T.Group();j.position.set(x,y,0);p.add(j);return j};
 const legs=[-.13,.13].map(x=>{const hip=joint(x,.95);cap(.095,.28,pants,-.23,hip);const knee=joint(0,-.46,hip);cap(.078,.27,pants,-.2,knee);box(.15,.2,.19,leather,0,-.37,.01,knee);box(.15,.09,.3,leather,0,-.44,.06,knee);return{hip,knee}});
 const body=joint(0,0);
 const flat=m=>{m.scale.z=.68;return m};
 const shell=(a,b,h,y,p)=>{flat(cyl(a,b,h,coat,0,y,0,p,1));flat(cyl(a*.98,b*.98,h,lining,0,y,0,p,1))};
 flat(cyl(.23,.19,.55,shirt,0,1.28,0,body));
 shell(.29,.25,.55,1.3,body);
 const skirt=joint(0,1.04,body);shell(.25,.4,.56,-.27,skirt);
 flat(cyl(.262,.262,.06,leather,0,1.04,0,body));
 flat(cyl(.1,.29,.1,coat,0,1.62,0,body));
 [-1,1].forEach(s=>{const l=box(.07,.3,.03,coat,s*.09,1.46,.19,body);l.rotation.z=s*-.3});
 const arms=[-.33,.33].map(x=>{const sh=joint(x,1.53,body);sh.rotation.z=x*.2;cap(.085,.2,coat,-.15,sh);const el=joint(0,-.31,sh);cap(.07,.22,coat,-.13,el);mesh(new T.SphereGeometry(.058,12,10),skin,0,-.33,0,el);return{sh,el,x}});
 cyl(.068,.075,.13,skin,0,1.68,0,body);
 const head=joint(0,1.83,body);
 const skull=mesh(new T.SphereGeometry(.14,24,18),skin,0,0,0,head);skull.scale.set(.92,1.12,.98);
 mesh(new T.SphereGeometry(.146,20,14,0,7,0,1.9),hair,0,.005,-.012,head).rotation.x=-.5;
 box(.035,.06,.045,skin,0,-.01,.14,head);
 [-.048,.048].forEach(x=>{box(.035,.012,.012,hair,x,.025,.132,head);box(.055,.012,.015,hair,x,.052,.13,head)});
 box(.065,.012,.012,mat(0x5a3530),0,-.07,.127,head);
 if(hero){
  const hat=joint(0,.1,head);hat.rotation.x=.14;const felt=mat(0x08080a,.85);
  const brim=cyl(.29,.29,.018,felt,0,0,0,hat);brim.scale.z=1.08;
  cyl(.125,.158,.17,felt,0,.09,0,hat);
  cyl(.157,.162,.045,mat(0x2a0d13),0,.032,0,hat);
  const pin=mesh(new T.ConeGeometry(.018,.075,4),silver,.16,.036,0,hat);pin.rotation.x=1.3;
  const wing=tex(256,256,c=>{c.strokeStyle='#8d8f95';c.lineCap='round';c.lineWidth=12;for(const s of[-1,1])for(let i=0;i<6;i++){c.beginPath();c.moveTo(128,92+i*9);c.quadraticCurveTo(128+s*(55-i*4),45+i*16,128+s*(112-i*14),72+i*27);c.stroke()}c.fillStyle='#8d8f95';c.beginPath();c.ellipse(128,128,13,52,0,0,7);c.fill()});
  const em=mesh(new T.PlaneGeometry(.36,.36),mat(0xffffff,.55,.4,{map:wing,transparent:true,emissive:0x333338,emissiveMap:wing}),0,1.36,-.205,body);em.rotation.y=Math.PI;
  mesh(new T.TorusGeometry(.028,.007,8,16),silver,0,-.36,.05,arms[1].el).rotation.x=1.57;
  cyl(.074,.074,.035,mat(0x111418,.2,.8),0,-.23,0,arms[0].el);
 }
 scene.add(g);
 return{g,body,skirt,head,legs,arms,t:0,w:0};
}
function animate(c,dt,speed,crouch,aim){
 c.t+=dt*speed*2.1;c.w+=(Math.min(speed/3,1)-c.w)*Math.min(1,dt*8);
 const s=Math.sin(c.t)*c.w,idle=Math.sin(performance.now()/800)*.008;
 c.legs.forEach((l,i)=>{const d=i?1:-1;l.hip.rotation.x=d*s*.6-(crouch?1.3:0);l.knee.rotation.x=Math.max(0,-d*Math.cos(c.t))*c.w*.9+(crouch?1.9:0)});
 c.arms.forEach((a,i)=>{const d=i?-1:1;a.sh.rotation.x=aim&&i?-1.5:d*s*.45;a.el.rotation.x=aim&&i?0:-.15-c.w*.2});
 c.g.position.y=crouch?-.42:Math.abs(Math.cos(c.t))*c.w*.04+idle;
 c.body.rotation.x=crouch?.25:c.w*.05;
 c.skirt.rotation.x=c.w*.2+s*s*.08+(crouch?.6:0);c.skirt.rotation.z=s*.04;
}
const hero=makeMan(true);
const gun=box(.05,.09,.22,mat(0x15161a,.3,.8),0,-.38,.02,hero.arms[1].el);gun.rotation.x=1.57;gun.visible=false;
const riza=makeMan(false,0x3b332c);riza.g.position.set(60,0,-2.4);
const nuri=makeMan(false,0x4a4438);nuri.g.position.set(7.4,0,-12);nuri.g.rotation.y=-1.57;
const hacer=makeMan(false,0x4a2530);hacer.g.position.set(7.4,0,8);hacer.g.rotation.y=-1.57;
[[-3,2],[3,-7],[-2,-15],[3,-21]].forEach(([x,z])=>wall(x,z,2,1.1,1.3,wood));
const aram=makeMan(false,0x2f3a33);aram.g.position.set(-11,0,41);aram.g.rotation.y=1.57;
const yasar=makeMan(false,0x24344a);yasar.g.position.set(3,0,78);yasar.g.rotation.y=Math.PI;
const ledger=box(.5,.12,.36,mat(0x6d2130,.5,0,{emissive:0x3a0a14}),0,.1,-70.5);
const foes=[[-7,-60,-2],[7,-58,3],[1,-68,8]].map(([x,z,x2])=>{const m=makeMan(false,0x26232a);return{m,a:V(x,0,z),b:V(x2,0,z),dir:1}});

/* ---------- Yağmur ve ses ---------- */
const MAX=2600,rp=new Float32Array(MAX*6),rg=new T.BufferGeometry();
for(let i=0;i<MAX;i++){const x=Math.random()*30-15,y=Math.random()*12,z=Math.random()*30-15;rp.set([x,y,z,x+.03,y+.45,z],i*6)}
rg.setAttribute('position',new T.BufferAttribute(rp,3));
const rain=new T.LineSegments(rg,new T.LineBasicMaterial({color:0x9fb0c8,transparent:true,opacity:.32}));rain.frustumCulled=false;scene.add(rain);
let AC,master,muted=false;
function audio(){if(AC)return AC.resume();AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.connect(AC.destination);master.gain.value=muted?0:1;
 const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=b;n.loop=true;f.type='lowpass';f.frequency.value=2200;g.gain.value=.07;n.connect(f).connect(g).connect(master);n.start();
 const scale=[220,233,277,294,330,349,392,440];let i=3;
 setInterval(()=>{if(muted||AC.state!=='running'||Math.random()<.35)return;i=Math.max(0,Math.min(7,i+Math.floor(Math.random()*3)-1));[0,.14].forEach(t=>tone(scale[i],.9,.035,'sawtooth',t))},520)}
function tone(f,len,vol,type='square',delay=0){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),l=AC.createBiquadFilter(),t=AC.currentTime+delay;o.type=type;o.frequency.value=f;l.type='lowpass';l.frequency.value=1500;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(l).connect(g).connect(master);o.start(t);o.stop(t+len)}

/* ---------- Durum ve menüler ---------- */
let state='menu',stage=0,hp=100,crouch=false,yaw=Math.PI,pitch=.12,shot=0,quality=matchMedia('(pointer:coarse)').matches?'orta':'yüksek';
const Q={düşük:[1,0,500],orta:[1.3,1024,1300],yüksek:[2,2048,2600]};
function setQ(q){quality=q;const[pr,sh,n]=Q[q];R.setPixelRatio(Math.min(devicePixelRatio,pr));R.setSize(innerWidth,innerHeight);R.shadowMap.enabled=!!sh;moon.castShadow=!!sh;
 if(sh){moon.shadow.mapSize.set(sh,sh);moon.shadow.map?.dispose();moon.shadow.map=null}rg.setDrawRange(0,n*2);scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();setQ(quality)});dispatchEvent(new Event('resize'));
const tasks=['Kahvehaneye gir.','Rıza ile konuş.','Sokağın sonundan depoya git.','Depodaki adamları etkisiz hale getir.','Deponun arkasındaki defteri bul.','Defteri Terzi Nuri\'ye göster.','Bakkaldaki Hacer\'e Selim\'i sor.','Sokağı basan adamları etkisiz hale getir.','Kıraathaneye dön, Rıza ile konuş.'];
const fighting=()=>stage===3||stage===7||stage===10;
const spots={depo:[[-7,-60,-2],[7,-58,3],[1,-68,8]],sokak:[[-5,-18,0],[5,-24,0],[-4,-27,4]],
 M:[[-10,48,-4],[12,54,4],[0,56,8]],I:[[-9,80,-2],[9,82,2],[0,90,6]],X:[[-22,-10,-28],[-28,-20,-20],[-18,-25,-24]]};
const START={S:['sokak',5,6,Math.PI],D:['depo',0,-41,Math.PI],M:['M',0,25,0],I:['I',0,61,0],X:['X',-18,19,Math.PI]};
const NPC={N:[7.4,-12,'sokak'],H:[7.4,8,'sokak'],A:[-11,41,'meydan'],B:[3,78,'iskele']};
const WHERE={S:'sokak',D:'depo',M:'meydan',I:'iskele',X:'arka sokak'};
function place(k){spots[k].forEach(([x,z,x2],i)=>{foes[i].a.set(x,0,z);foes[i].b.set(x2,0,z)});resetFoes()}
function setStage(s){stage=s;$('#task').textContent=tasks[s]}
function panel(html,btns){const s=$('#screen');s.hidden=false;s.innerHTML=html;btns.forEach(([t,f])=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;s.append(b)});return s}
function play(){state='play';$('#screen').hidden=$('#dialog').hidden=true;$('#hud').hidden=false;audio()}
function menu(){state='menu';$('#hud').hidden=true;const s=panel('<h1>KUZGUN</h1><p>Kül Mahallesi</p>',[['Yeni Oyun',newGame],['Kontroller',controls],...(saved()>1?[[`Devam et (Bölüm ${saved()})`,()=>startChapter(saved())]]:[])]);
 const q=document.createElement('select');q.innerHTML=Object.keys(Q).map(k=>`<option value="${k}">Grafik: ${k}</option>`).join('');q.value=quality;q.onchange=()=>setQ(q.value);s.append(q)}
function controls(){panel('<p><b>Bilgisayar:</b> WASD yürü, fare kamera (ekrana tıkla), E etkileşim, C siper, F veya sol tık saldırı, Esc/P duraklat.</p><p><b>Telefon:</b> Sol çubuk yürü, sağ tarafı sürükleyerek bak.</p>',[['Geri',menu]])}
function pause(){if(state!=='play')return;state='pause';document.exitPointerLock?.();panel('<h1>Duraklatıldı</h1>',[['Devam',play],[muted?'Sesi aç':'Sesi kapat',()=>{muted=!muted;master.gain.value=muted?0:1;state='play';pause()}],['Bölümü baştan başlat',()=>chap>1?startChapter(chap):newGame()],['Ana menü',menu]])}
function say(text,choices){state='talk';document.exitPointerLock?.();const d=$('#dialog');d.hidden=false;d.querySelector('p').textContent=text;const c=d.querySelector('div');c.innerHTML='';choices.forEach(([t,f=play])=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;c.append(b)})}
const P=hero.g.position;
function resetFoes(){foes.forEach(f=>{Object.assign(f,{hp:3,alert:false,cd:2,down:false});f.m.g.position.copy(f.a);f.m.g.rotation.set(0,0,0)})}
function newGame(){chap=1;P.set(0,0,12);yaw=Math.PI;hp=100;crouch=false;gun.visible=false;gate.o.visible=true;gate.off=false;ledger.visible=true;place('depo');setStage(0);play();
 say('Yıllar sonra aynı sokak.\n\nYağmur dinmemiş. Selim\'den ses yok.',[['Yürü']])}

/* ---------- Hikâye ---------- */
function talk(){say('Rıza çayı itiyor. Sonra bir zarf.\n\n"Bu borç senin değil. Ama senden istiyorlar."',[
 ['Zarfı aç',()=>say('Selim\'in el yazısı: "Depo 7. Defter bende kalırsa mahalle yanar."\n\nRıza kapıya bakıyor. "İki taraf da arıyor."',[['Depoya gideceğim.',()=>{gate.off=true;gate.o.visible=false;setStage(2);P.set(-6,0,0);yaw=Math.PI/2+Math.PI;play()}]])],
 ['Selim nerede?',()=>say('Rıza uzun süre susuyor.\n\n"Üç gece önce buradaydı. Senin sandalyende."',[['Devam',talk]])],
 ['Masadan kalk',()=>say('"Zarf burada," diyor Rıza. "Borç beklemez."')]])}
function ending(deal){state='end';save(2);$('#hud').hidden=true;$('#dialog').hidden=true;panel(deal?'<h1>Anlaşma</h1><p>"Defteri ver, borç silinsin."<br>Kuzgun defteri bırakıyor. Selim\'in adını kimse anmıyor.</p><p>Rıza: "Artık onlardan birisin."</p>':'<h1>Arayış</h1><p>"Borç sizin olsun."<br>Kuzgun defteri paltosuna koyuyor. Rıza bir adres yazıyor: Balat.</p><p>Rıza: "Selim seni bekliyorsa, geç kalma."</p>',[['2. bölüme geç',()=>startChapter(2)],['Ana menü',menu]])}
function nearby(){const d=(x,z)=>Math.hypot(P.x-x,P.z-z);
 if(stage===9){const k=CH[chap-2][2][step][0];
  if(k==='R')return P.x<40?(d(-7.5,0)<2?['Kahvehaneye gir',()=>{P.set(60,0,2.5);yaw=Math.PI}]:undefined):(d(60,-1.2)<2.4?['Rıza ile konuş',talkStep]:undefined);
  const[x,z]=NPC[k];return d(x,z)<2.4?[names[k]+' ile konuş',talkStep]:undefined}
 if((stage===0||stage===8)&&d(-7.5,0)<2)return['Kahvehaneye gir',()=>{P.set(60,0,2.5);yaw=Math.PI;if(!stage)setStage(1)}];
 if(stage===8&&d(60,-1.2)<2.4)return['Rıza ile konuş',finale];
 if(stage===5&&d(7.4,-12)<2)return['Terzi Nuri ile konuş',tailor];
 if(stage===6&&d(7.4,8)<2)return['Hacer ile konuş',grocer];
 if(stage===1&&d(60,-1.2)<2.4)return['Rıza ile konuş',talk];
 if(stage===4&&d(0,-70.5)<2.2)return['Defteri al',()=>{ledger.visible=false;say('Defterin son sayfası yırtılmış. Kenarında bir terzi etiketi: "N."',[['Nuri\'ye gideceğim.',()=>{setStage(5);play()}]])}]}
function tailor(){say('Nuri iğneyi bırakmıyor.\n\n"O palto. Yıllar önce ben diktim."',[
 ['Selim buraya geldi mi?',()=>say('"Ceketini bıraktı. Cebinde bir fiş vardı. Bakkalın fişi."',[['Bakkala bakacağım.',()=>{setStage(6);play()}]])],
 ['Sayfayı kim yırttı?',()=>say('"Korkan biri."\n\nUzun bir sessizlik.',[['Devam',tailor]])]])}
function grocer(){say('Hacer kepengi yarıya indiriyor.\n\n"Selim iki ekmek alırdı. Üç gündür biri daha alıyor. Aynı saatte."',[
 ['Kim alıyor?',()=>say('Sokağın ucunda farlar sönüyor.\n\n"Seni takip etmişler. Eğil!"',[['Silahı çek',()=>{place('sokak');setStage(7);gun.visible=true;play()}]])]])}
function finale(){say('Rıza iki bardak çay koymuş.\n\n"Ekmeği ben alıyorum. Selim yaşıyor. Ama iki taraf defteri istiyor."',[
 ['Anlaşmayı kabul et',()=>ending(true)],['Selim\'i aramaya devam et',()=>ending(false)]])}
/* ---------- 2-12. bölümler: [ad, giriş, adımlar]. N=Nuri, H=Hacer, R=Rıza, S=sokak çatışması, D=depo çatışması ---------- */
const CH=[
['Ekmek','Sabah olmadan yine yağmur.',['H:"Dün gece ekmeği almaya kimse gelmedi."','S','R:Rıza bardağa bakıyor. "Yerini değiştirmiş olmalı."']],
['Etiket','Paltonun cebinde eski bir terzi fişi.',['N:"Selim bir palto daha diktirdi. Adres: depo."','D','N:"Boş mu? Demek senden önce gelmişler."']],
['Kara Liman','İki gruptan biri haber yolluyor.',['R:"Kara Limancılar seni çağırıyor. Gitme."','S','H:"Arabaları köşede sabaha kadar bekledi."']],
['Çıraklar','Diğer grubun adamları depoya yerleşmiş.',['N:"Demirciler depoda bir kasa saklıyor."','D','R:"Kasada para yok. Fotoğraf var."']],
['Fotoğraf','Fotoğrafta üç çocuk. Biri sensin.',['N:Nuri gözlüğünü siliyor. "Üçüncüsü Kemal."','H:"Kemal Bey artık Limancıların başı."','S']],
['Kemal','Eski bir isim, yeni bir düşman.',['R:"Kemal borcu senin adına yazdırdı."','D','N:"Selim bunu öğrenince defteri almış."']],
['Tuzak','Telefon: "Depoya gel. Yalnız."',['D','H:Hacer fısıldıyor. "Arayan Selim değildi."','S']],
['Kayıp Sayfa','Yırtık sayfa hâlâ ortada yok.',['N:Nuri astarı söküyor. Sayfa orada. "Affet. Korktum."','S','R:"İki isim de bu sayfada. Artık ikisi de gelecek."']],
['Kuşatma','Mahallenin ışıkları birer birer sönüyor.',['H:"Çocukları eve aldım. Sokak senin."','S','D']],
['İz','Ekmek yine alınmış.',['H:"Depoya doğru yürüdü. Topallıyordu."','D','R:Uzun bir sessizlik. "Yarın gece. Orada olacak."']],
['Kül','Son gece.',['N:"Paltonu ilikle. Üşürsün."','S','D','R:Selim masada oturuyor. "Geç kaldın." Kuzgun karşısına oturuyor.']]];
let chap=1,step=0,area='S';
const names={N:'Terzi Nuri',H:'Hacer',R:'Rıza',A:'Saatçi Aram',B:'Balıkçı Yaşar'};
CH[0][2].push('A:"Saatler durmadı. Selim\'in saati hâlâ bende."');
CH[2][2]=['R:"Kara Limancılar iskelede. Gitme."','I','B:"Selim bir sandala baktı. Binmedi."'];
CH[3][2]=['N:"Demirciler arka sokakta bir kasa saklıyor."','X','R:"Kasada para yok. Fotoğraf var."'];
CH[6][2]=['M','H:Hacer fısıldıyor. "Arayan Selim değildi."','X'];
CH[8][2]=['A:"Gece yarısı meydanı kapatacaklar."','M','S','D'];
CH[9][2]=['B:"İskeleye doğru yürüdü. Topallıyordu."','I','R:Uzun bir sessizlik. "Yarın gece. Orada olacak."'];
CH[10][2]=['A:Aram saati uzatıyor. "Ona geri ver."','M','X','I','R:Selim masada oturuyor. "Geç kaldın." Kuzgun karşısına oturuyor.'];
const saved=()=>{try{return +localStorage.getItem('kuzgun')||1}catch{return 1}};
const save=n=>{try{localStorage.setItem('kuzgun',n)}catch{}};
function label(t){$('#task').textContent=`Bölüm ${chap}: ${t}`}
function startFight(k){area=k;stage=10;hp=100;crouch=false;gun.visible=true;
 const[id,x,z,a]=START[k];P.set(x,0,z);yaw=a;place(id);
 if(chap>6)foes.forEach(f=>f.hp=4);label(`Adamları etkisiz hale getir (${WHERE[k]}).`)}
function runStep(){const t=CH[chap-2][2][step];if(t.length===1)return startFight(t);
 stage=9;if(P.x>40&&t[0]!=='R')P.set(-6,0,0);label(`${names[t[0]]} ile konuş (${t[0]==='R'?'kıraathane':NPC[t[0]][2]}).`)}
function startChapter(n){chap=n;step=0;save(n);hp=100;crouch=false;gun.visible=false;gate.off=true;gate.o.visible=false;ledger.visible=false;place('depo');P.set(0,0,12);yaw=Math.PI;play();runStep();
 say(`Bölüm ${n}: ${CH[n-2][0]}\n\n${CH[n-2][1]}`,[['Devam']])}
function next(){if(++step<CH[chap-2][2].length){runStep();return}
 if(chap<12){save(chap+1);state='end';document.exitPointerLock?.();panel(`<h1>Bölüm ${chap} bitti</h1>`,[['Sonraki bölüm',()=>startChapter(chap+1)],['Ana menü',menu]]);return}
 say('Selim defteri masaya koyuyor. "Sen karar ver."',[['Defteri yak',()=>last('Sayfalar sobada kül oluyor. Mahalle ilk kez sessiz.')],['Savcıya ver',()=>last('Sabah iki grubun kapısı çalınıyor. Kuzgun çoktan yola çıkmış.')]])}
function last(t){state='end';$('#dialog').hidden=true;$('#hud').hidden=true;document.exitPointerLock?.();panel(`<h1>Son</h1><p>${t}</p>`,[['Ana menü',menu]])}
function talkStep(){const t=CH[chap-2][2][step];say(t.slice(2),[['Devam',()=>{play();next()}]])}
function interact(){if(state==='play')nearby()?.[1]()}
function cover(){if(state==='play')crouch=!crouch}
function hits(x,y,z,r){return solids.some(s=>!s.off&&y<s.h&&x>s.x1-r&&x<s.x2+r&&z>s.z1-r&&z<s.z2+r)}
function sight(a,b){for(let i=1;i<40;i++){const p=a.clone().lerp(b,i/40);if(hits(p.x,p.y,p.z,0))return false}return true}
function tracer(a,b){const l=new T.Line(new T.BufferGeometry().setFromPoints([a,b]),new T.LineBasicMaterial({color:0xffd69a}));scene.add(l);setTimeout(()=>{scene.remove(l);l.geometry.dispose();l.material.dispose()},70)}
function attack(){if(state!=='play'||!fighting()||shot>0)return;shot=.55;tone(90,.18,.2);
 const eye=P.clone().setY(1.55);let best,bd=.35;
 foes.forEach(f=>{f.alert=true;if(f.down)return;const p=f.m.g.position,a=Math.atan2(p.x-P.x,p.z-P.z),diff=Math.abs(Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw)));if(diff<bd&&sight(eye,p.clone().setY(1.3))){bd=diff;best=f}});
 hero.g.rotation.y=yaw;
 const end=best?best.m.g.position.clone().setY(1.3):eye.clone().add(V(Math.sin(yaw)*20,0,Math.cos(yaw)*20));tracer(eye,end);
 if(best&&--best.hp<=0){best.down=true;if(foes.every(f=>f.down)){gun.visible=false;if(stage===10)next();else setStage(stage+1)}}}

/* ---------- Kontroller ---------- */
const keys={},joy={x:0,y:0,id:null};let look=null;
addEventListener('keydown',e=>{keys[e.code]=true;if(e.repeat)return;if(e.code==='KeyE')interact();if(e.code==='KeyC')cover();if(e.code==='KeyF')attack();if(e.code==='KeyP'||e.code==='Escape')pause()});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
const turn=(dx,dy)=>{yaw-=dx*.005;pitch=Math.max(-.15,Math.min(.8,pitch+dy*.004))};
const cv=R.domElement;
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)pause()});
cv.onpointerdown=e=>{if(state!=='play')return;if(e.pointerType==='mouse'){if(document.pointerLockElement)attack();else cv.requestPointerLock()}else if(!look)look={id:e.pointerId,x:e.clientX,y:e.clientY}};
addEventListener('mousemove',e=>{if(document.pointerLockElement&&state==='play')turn(e.movementX,e.movementY)});
const jEl=$('#joy'),knob=jEl.firstElementChild;
function moveJoy(e){const r=jEl.getBoundingClientRect();let x=(e.clientX-r.left-60)/45,y=(e.clientY-r.top-60)/45;const l=Math.max(1,Math.hypot(x,y));joy.x=x/l;joy.y=y/l;knob.style.transform=`translate(${joy.x*38}px,${joy.y*38}px)`}
jEl.onpointerdown=e=>{joy.id=e.pointerId;moveJoy(e)};
addEventListener('pointermove',e=>{if(e.pointerId===joy.id)moveJoy(e);if(look&&e.pointerId===look.id){turn(e.clientX-look.x,e.clientY-look.y);look.x=e.clientX;look.y=e.clientY}});
const release=e=>{if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;knob.style.transform=''}if(look&&e.pointerId===look.id)look=null};
addEventListener('pointerup',release);addEventListener('pointercancel',release);
$('#bE').onpointerdown=interact;$('#bC').onpointerdown=cover;$('#bF').onpointerdown=attack;$('#pauseBtn').onclick=pause;
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();AC?.suspend()}else AC?.resume()});

/* ---------- Döngü ---------- */
const clock=new T.Clock();
R.setAnimationLoop(()=>{
 const dt=Math.min(clock.getDelta(),.05);let speed=0;
 if(state==='play'){
  shot-=dt;
  let f=(keys.KeyW?1:0)-(keys.KeyS?1:0)-joy.y,r=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;const len=Math.hypot(f,r);
  if(len>.1){const k=Math.min(1,len)/len;f*=k;r*=k;const v=crouch?1.6:3.6,dx=(Math.sin(yaw)*f-Math.cos(yaw)*r)*v,dz=(Math.cos(yaw)*f+Math.sin(yaw)*r)*v;
   if(!hits(P.x+dx*dt,.5,P.z,.35))P.x+=dx*dt;if(!hits(P.x,.5,P.z+dz*dt,.35))P.z+=dz*dt;
   speed=Math.hypot(dx,dz);const a=Math.atan2(dx,dz),o=hero.g.rotation.y;hero.g.rotation.y+=Math.atan2(Math.sin(a-o),Math.cos(a-o))*Math.min(1,dt*10)}
  if(stage===2&&P.z<-44){setStage(3);gun.visible=true}
  foes.forEach(e=>{const g=e.m.g,p=g.position;let v=0;
   if(e.down){g.rotation.x=Math.max(-1.45,g.rotation.x-dt*3);return}
   const seen=fighting()&&p.distanceTo(P)<20&&sight(p.clone().setY(1.6),P.clone().setY(crouch&&shot<=0?.9:1.5));
   if(seen&&(e.alert||Math.abs(Math.atan2(Math.sin(Math.atan2(P.x-p.x,P.z-p.z)-g.rotation.y),Math.cos(Math.atan2(P.x-p.x,P.z-p.z)-g.rotation.y)))<1.2||p.distanceTo(P)<7))e.alert=true;
   if(e.alert){g.rotation.y=Math.atan2(P.x-p.x,P.z-p.z);e.cd-=dt;
    if(seen&&e.cd<=0){e.cd=1.4+Math.random();tone(70,.2,.12);const hit=Math.random()<.6;tracer(p.clone().setY(1.4),P.clone().add(V(hit?0:1,1.2,0)));if(hit)hp-=9}}
   else{const t=e.dir>0?e.b:e.a,d=t.clone().sub(p);if(d.length()<.2)e.dir*=-1;else{d.normalize();p.addScaledVector(d,dt*1.1);g.rotation.y=Math.atan2(d.x,d.z);v=1.1}}
   const y=p.y;animate(e.m,dt,v,false,e.alert)});
  if(hp<=0){state='dead';document.exitPointerLock?.();panel('<h1>Yere yığıldın</h1><p>Sandıkların arkasında eğilerek siper al.</p>',[['Çatışmayı tekrar dene',()=>{hp=100;crouch=false;if(stage===10){startFight(area);play();return}if(stage===7){P.set(5,0,6);gun.visible=true;resetFoes()}else{P.set(0,0,-41);gun.visible=false;resetFoes();setStage(2)}yaw=Math.PI;play()}],['Ana menü',menu]])}
  const n=nearby();$('#prompt').textContent=n?`${n[0]} (E)`:'';
  $('#hp i').style.width=Math.max(0,hp)+'%';
 }
 animate(hero,dt,speed,crouch,shot>0);[riza,nuri,hacer,aram,yasar].forEach(n=>animate(n,dt,0,false,false));
 // kamera: duvara çarparsa karaktere yaklaşır
 const head=V(P.x,crouch?1.3:1.75,P.z),want=head.clone().add(V(-Math.cos(yaw)*.45-Math.sin(yaw)*3.3*Math.cos(pitch),Math.sin(pitch)*3.3+.15,Math.sin(yaw)*.45-Math.cos(yaw)*3.3*Math.cos(pitch)));
 let ok=head.clone();for(let i=1;i<=30;i++){const p=head.clone().lerp(want,i/30);if(hits(p.x,p.y,p.z,.2))break;ok=p}
 cam.position.copy(ok);cam.lookAt(head.x-Math.cos(yaw)*.35+Math.sin(yaw)*2,head.y-Math.sin(pitch)*1.6,head.z+Math.sin(yaw)*.35+Math.cos(yaw)*2);
 moon.position.set(P.x+6,14,P.z+8);moon.target.position.copy(P);
 lampPos.slice().sort((a,b)=>Math.hypot(a[0]-P.x,a[1]-P.z)-Math.hypot(b[0]-P.x,b[1]-P.z)).slice(0,4).forEach(([x,z],i)=>pool[i].position.set(x*.95,4.3,z));
 rain.visible=P.x<40;rain.position.set(P.x,0,P.z);
 for(let i=0;i<MAX*6;i+=6){let y=rp[i+1]-dt*13;if(y<0)y+=12;rp[i+1]=y;rp[i+4]=y+.45}rg.attributes.position.needsUpdate=true;
 R.render(scene,cam);
});
menu();
