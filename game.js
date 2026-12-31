const $=id=>document.getElementById(id);
const R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,1.75));
const S=new THREE.Scene();S.background=new THREE.Color(0x1b2140);S.fog=new THREE.Fog(0x1b2140,12,30);
const C=new THREE.PerspectiveCamera(42,1,.1,60);
// Arena helper (the character helpers live in models.js).
function mesh(g,c,p,x=0,y=0,z=0){const m=new THREE.Mesh(g,new THREE.MeshPhongMaterial({color:c,shininess:20}));m.position.set(x,y,z);p.add(m);return m}
// Lighting: warm key light, cool sky fill, and a violet rim light from behind the fighters for depth.
S.add(new THREE.HemisphereLight(0xcfd8ff,0x40304a,.8));
const sun=new THREE.DirectionalLight(0xffe2b0,1);sun.position.set(3,8,5);S.add(sun);
const rim=new THREE.DirectionalLight(0x9a7bff,.7);rim.position.set(-4,4,-6);S.add(rim);
const fill=new THREE.DirectionalLight(0x6ab8ff,.25);fill.position.set(-5,3,6);S.add(fill);
const floor=mesh(new THREE.CylinderGeometry(6,6.3,.4,48),0x58607f,S,0,-.2,0);
const ring=mesh(new THREE.TorusGeometry(5.7,.07,8,64),0xffb000,S,0,.02,0);ring.rotation.x=Math.PI/2;
for(let i=0;i<14;i++){const a=i/14*Math.PI*2,x=Math.cos(a)*9,z=Math.sin(a)*9;
 mesh(new THREE.BoxGeometry(.5,4,.5),0x303860,S,x,1.5,z);mesh(new THREE.SphereGeometry(.28,8,8),0x66e0ff,S,x,3.7,z).material.emissive.set(0x2288aa)}
const models={arsh:build(S,'arsh'),zara:build(S,'zara')};
const parts=[...Array(60)].map(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.1,6,5),new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.visible=false;S.add(m);return{m,life:0,v:new THREE.Vector3()}});
let next=0;
function spark(pos,color,v,life,size){const p=parts[next++%parts.length];p.m.position.copy(pos);p.m.material.color.set(color);p.v.copy(v);p.life=life;p.size=size;p.m.visible=true}
const rv=n=>new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(n);
function effects(f,o,dt){
 const M=models[f.id];
 if(f.state==='attack'&&f.move===Fight.CHARS[f.id].special){
  M.root.updateMatrixWorld(true);
  const fire=f.id==='arsh',at=(fire?M.arms[1][1]:M.legs[1][1]).localToWorld(new THREE.Vector3(0,fire?-.35:-.45,0));
  const m=Fight.MOVES[f.move],aim=new THREE.Vector3(o.x-f.x,0,o.z-f.z).normalize().multiplyScalar(fire&&f.t>m.s?10:0);
  for(let i=0;i<2;i++)spark(at,fire?(i?0xff3a10:0xffa020):(i?0x7a20ff:0xd060ff),rv(1.4).add(aim),.28,fire?1.8:1.3);
 }
 if(o.event){const at=new THREE.Vector3((f.x*.7+o.x*.3),1.3,(f.z*.7+o.z*.3));for(let i=0;i<7;i++)spark(at,o.event==='block'?0x99ccff:models[o.id].color,rv(4),.22,.6)}
}
function fade(dt){for(const p of parts)if(p.life>0){p.life-=dt;p.m.position.addScaledVector(p.v,dt);p.m.scale.setScalar(Math.max(.01,p.size*p.life*4));p.m.visible=p.life>0}}
let pick='arsh';
let G=Fight.create('normal'),playing=false;
const input={};
const press=(k,v)=>{if(k==='left'||k==='right'){input[k]=v;input.move=(input.right?1:0)-(input.left?1:0)}else input[k]=v};
document.querySelectorAll('[data-k]').forEach(b=>{
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(b.dataset.k,true)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{if('hold'in b.dataset)press(b.dataset.k,false)};
});
const keys={a:'left',d:'right',s:'block',w:'jump',i:'special',j:'punch',k:'kick',l:'dodge'};
onkeydown=e=>{const k=keys[e.key.toLowerCase()];if(k&&!e.repeat)press(k,true)};
onkeyup=e=>{const k=keys[e.key.toLowerCase()];if(['left','right','block'].includes(k))press(k,false)};
function clear(){for(const k in input)delete input[k]}
document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{G=Fight.create(b.dataset.level,Math.random,pick);names();clear();playing=true;$('menu').hidden=true});
$('quit').onclick=()=>{playing=false;$('menu').hidden=false;$('title').textContent='Ringfall';G=Fight.create('normal',Math.random,pick)};
function names(){for(const[n,b,f]of[['n','hp',G.p],['en','ehp',G.e]]){$(n).textContent=Fight.CHARS[f.id].name;$(b).style.background=f.id==='arsh'?'#e01b24':'#a04cff'}}
document.querySelectorAll('[data-char]').forEach(b=>b.onclick=()=>{pick=b.dataset.char;document.querySelectorAll('[data-char]').forEach(x=>x.setAttribute('aria-pressed',x===b));G=Fight.create('normal',Math.random,pick);names()});
names();
function size(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix()}
onresize=size;size();
let last=0;
function loop(ms){
 const now=ms/1000,dt=Math.min(.033,now-last);last=now;
 if(playing){Fight.update(G,input,dt);input.punch=input.kick=input.jump=input.dodge=input.special=false;
  if(G.over){playing=false;setTimeout(()=>{$('title').textContent={win:'Victory',lose:'Defeat',draw:'Draw'}[G.over];$('menu').hidden=false},1600)}}
 const{p,e,over}=G;
 pose(models[p.id],p,e,now,over==='win'?'cheer':over==='lose'?'down':null);
 pose(models[e.id],e,p,now,over==='lose'?'cheer':over==='win'?'down':null);
 if(playing){effects(p,e,dt);effects(e,p,dt)}fade(dt);
 $('sp').textContent=p.en>=100?(p.id==='arsh'?'Fire fist':'Shadow kick'):'Special '+Math.floor(p.en)+'%';$('sp').style.borderColor=p.en>=100?'#ffb000':'';
 const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz)||1,mx=(p.x+e.x)/2,mz=(p.z+e.z)/2;
 const D=Math.max(5,(d+1.6)/(2*.384*C.aspect));
 C.position.lerp(new THREE.Vector3(mx-dz/d*D,2.2,mz+dx/d*D),.12);C.lookAt(mx,1,mz);
 $('hp').style.width=p.hp+'%';$('ehp').style.width=e.hp+'%';$('time').textContent=Math.ceil(G.time);
 R.render(S,C);requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
