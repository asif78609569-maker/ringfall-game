// RINGFALL character models and animation (Arsh + Zara).
// Built from lathe-turned profiles and ellipsoids, so no external model files are needed.
// Public interface (used by game.js): build(scene, id) and pose(model, fighter, opponent, time, result).
(function(){
const TAU=Math.PI*2;
const lerp=(a,b,t)=>a+(b-a)*t;

const GEO={
 sph:new THREE.SphereGeometry(1,16,12),
 cyl:new THREE.CylinderGeometry(1,1,1,14,1),
 box:new THREE.BoxGeometry(1,1,1),
 cone:new THREE.ConeGeometry(1,1,7,1),
 torus:new THREE.TorusGeometry(1,.3,7,16),
 circle:new THREE.CircleGeometry(.5,28)
};

// Materials are cached so identical looks share one material.
const MATS=new Map();
function P(color,shin=24,spec=0x222222,emissive=0){
 const key=color+'|'+shin+'|'+spec+'|'+emissive;
 if(!MATS.has(key))MATS.set(key,new THREE.MeshPhongMaterial({color,shininess:shin,specular:spec,emissive}));
 return MATS.get(key);
}

// Generic mesh placement: parent, geometry, material, position, scale, rotation.
function put(p,geo,mat,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
 const m=new THREE.Mesh(geo,mat);
 m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);
 p.add(m);return m;
}
// Ellipsoid with radii sx,sy,sz.
const ell=(p,mat,sx,sy,sz,x,y,z,rx=0,ry=0,rz=0)=>put(p,GEO.sph,mat,x,y,z,sx,sy,sz,rx,ry,rz);
const box=(p,mat,w,h,d,x,y,z,rx=0,ry=0,rz=0)=>put(p,GEO.box,mat,x,y,z,w,h,d,rx,ry,rz);
const cyl=(p,mat,r,h,x,y,z)=>put(p,GEO.cyl,mat,x,y,z,r,h,r);
const cone=(p,mat,r,h,x,y,z,rx,ry,rz)=>put(p,GEO.cone,mat,x,y,z,r,h,r,rx,ry,rz);
// Solid of revolution from a profile [radius, height] list. Profiles may run top-down; they are reversed so faces point outward.
function lathe(p,mat,pts,x=0,y=0,z=0,sx=1,sz=1){
 const q=pts[0][1]>pts[pts.length-1][1]?pts.slice().reverse():pts;
 return put(p,new THREE.LatheGeometry(q.map(v=>new THREE.Vector2(v[0],v[1])),16),mat,x,y,z,sx,1,sz);
}
const joint=(p,x,y,z=0)=>{const j=new THREE.Group();j.position.set(x,y,z);p.add(j);return j};

// Profiles: [radius, y]. Torso and pelvis are centred on the hips joint.
const TORSO={
 m:[[.17,-.14],[.19,-.06],[.2,.02],[.19,.14],[.17,.26],[.19,.38],[.23,.5],[.26,.6],[.25,.7],[.19,.8],[.1,.86],[0,.88]],
 f:[[.16,-.14],[.2,-.05],[.18,.03],[.14,.14],[.135,.26],[.165,.38],[.19,.5],[.2,.6],[.18,.7],[.13,.8],[.07,.85],[0,.87]]
};
const PANTS={
 m:[[.19,-.17],[.22,-.08],[.215,.02],[.2,.1],[.19,.14]],
 f:[[.18,-.17],[.22,-.08],[.2,.02],[.17,.1],[.16,.14]]
};
const BRA_F=[[.195,.44],[.205,.53],[.2,.6],[.155,.66],[.08,.64],[0,.6]];
const UPPER={
 m:[[.085,.02],[.1,-.08],[.085,-.18],[.07,-.31],[.06,-.34]],
 f:[[.07,.02],[.08,-.08],[.07,-.18],[.055,-.31],[.05,-.34]]
};
const FORE=[[.062,.02],[.072,-.08],[.06,-.17],[.045,-.28],[.038,-.33]];
const THIGH={
 m:[[.12,.02],[.14,-.14],[.125,-.28],[.1,-.42],[.085,-.46]],
 f:[[.105,.02],[.12,-.14],[.1,-.28],[.08,-.42],[.07,-.46]]
};
const SHIN={
 m:[[.08,.02],[.1,-.1],[.09,-.22],[.075,-.34],[.09,-.4],[.095,-.41]],
 f:[[.07,.02],[.085,-.1],[.068,-.22],[.055,-.34],[.05,-.39]]
};

// Each fighter: 2 arms = [shoulder, elbow], 2 legs = [hip, knee]. Index 0 is the -x side, index 1 the +x side.
function build(S,id){
 const male=id==='arsh', g=male?'m':'f';
 const trim=male?0xe01b24:0x8b35e8;
 const trimM=P(trim,44,0x666666,male?0x2a0404:0x1e0836);
 const skin=P(male?0xc98a62:0xeec0a0,16,0x3a2a22);
 const skinD=P(male?0xa86a4a:0xd6a284,16,0x221a14);
 const suit=P(0x17151d,50,0x66606e);
 const pants=P(male?0x1e1b24:0x15131b,male?12:34,male?0x111111:0x555566);
 const hair=P(0x0f0b10,10,0x111111);
 const glove=P(0x121116,30,0x555555);
 const boot=P(0x17151d,50,0x555555);
 const white=P(0xf1f1f6,60,0xffffff);
 const gold=P(0xffc23a,90,0xffffff);
 const eyeW=P(0xf2efe9,70,0x999999);
 const iris=P(male?0x3a2414:0x3d1f6e,90,0xffffff,male?0:0x1a0a33);
 const lip=P(male?0x9a5a50:0xa8284a,90,0xffffff);

 const root=new THREE.Group();S.add(root);
 const hips=joint(root,0,1,0), torso=joint(hips,0,0,0);

 // Pelvis and torso
 lathe(hips,pants,PANTS[g],0,0,0,1,.74);
 put(hips,GEO.cyl,trimM,0,.12,0,male?.205:.19,.03,male?.15:.14);            // belt / waistband
 lathe(torso,skin,TORSO[g],0,0,0,1,.72);
 if(male){
  for(const s of[-1,1]){
   ell(torso,skin,.085,.072,.05,s*.072,.6,.13);                               // pecs
   box(torso,suit,.13,.62,.05,s*.15,.38,.2,0,0,-s*.12);                      // open jacket front
   box(torso,trimM,.02,.6,.058,s*.085,.38,.205,0,0,-s*.12);                  // red lapel edge
  }
  for(const y of[.47,.37,.27])for(const x of[-.05,.05])ell(torso,skin,.042,.05,.03,x,y,.15); // abs
  box(torso,suit,.4,.7,.06,0,.42,-.15);                                       // jacket back
  box(torso,suit,.3,.14,.1,0,.8,-.02);                                        // high collar
  box(torso,trimM,.31,.03,.11,0,.87,-.02);
  put(hips,GEO.box,gold,0,.12,.155,.07,.06,.02);                              // buckle
 }else{
  lathe(torso,suit,BRA_F,0,0,0,1,.72);                                        // sports top
  lathe(torso,trimM,[[.19,.43],[.207,.44],[.19,.46]],0,0,0,1,.74);            // purple trim
  for(const s of[-1,1])box(torso,suit,.03,.12,.03,s*.08,.8,.1,0,0,s*.2);     // straps
  for(const y of[.33,.25])for(const x of[-.04,.04])ell(torso,skin,.035,.04,.025,x,y,.14); // subtle abs
 }

 // Head, neck, face
 const head=joint(torso,0,.88,0);
 put(head,GEO.cyl,skin,0,-.07,0,male?.066:.06,.18,male?.066:.06);
 ell(head,skin,.13,.16,.14,0,.1,0);
 ell(head,skin,male?.115:.1,.085,.115,0,0,.025);                              // jaw
 for(const s of[-1,1])ell(head,skin,.022,.04,.03,s*.13,.1,-.005);            // ears
 ell(head,skinD,.018,.035,.022,0,.075,.15);                                   // nose
 ell(head,lip,.045,.013,.02,0,-.035,.14);                                     // upper lip
 ell(head,lip,.035,.01,.018,0,-.05,.135);                                     // lower lip
 for(const s of[-1,1]){
  ell(head,eyeW,male?.03:.034,.02,.02,s*.05,.112,.126);                       // sclera
  ell(head,iris,.015,.015,.012,s*.05,.112,.144);                              // iris
  ell(head,white,.004,.004,.003,s*.055,.12,.152);                             // catchlight
  box(head,skinD,.07,.016,.03,s*.05,.136,.128,0,0,male?s*.25:-s*.12);         // upper lid
  box(head,hair,.07,.02,.026,s*.05,.165,.13,0,0,male?s*.25:-s*.18);          // brow
 }

 // Hair
 const tail=male?null:joint(head,0,.2,-.13);
 if(male){
  ell(head,hair,.145,.125,.152,0,.12,-.025);                                  // crown
  ell(head,hair,.13,.05,.06,0,.205,.08,-.35,0,0);                             // fringe
  for(const s of[-1,1])ell(head,hair,.03,.08,.12,s*.135,.08,-.03);           // faded sides
  for(let i=0;i<9;i++){const a=i/9*TAU;cone(head,hair,.036,.19,Math.sin(a)*.1,.2,Math.cos(a)*.085-.02,-.8,0,-Math.sin(a)*.35)}
 }else{
  ell(head,hair,.148,.138,.155,0,.12,-.03);                                   // sleek crown
  ell(head,hair,.13,.045,.05,0,.2,.095,-.3,0,0);                              // bangs
  for(const s of[-1,1])ell(head,hair,.035,.09,.12,s*.135,.1,-.01);
  const curve=new THREE.CatmullRomCurve3([
   new THREE.Vector3(0,0,0),new THREE.Vector3(0,.03,-.1),new THREE.Vector3(0,.1,-.24),
   new THREE.Vector3(0,.06,-.38),new THREE.Vector3(0,-.06,-.46)]);
  put(tail,new THREE.TubeGeometry(curve,18,.05,8,false),hair,0,0,0);          // high ponytail
  put(tail,GEO.torus,trimM,0,0,0,.06,.06,.06);                                // hair tie
 }

 // Arms: [shoulder, elbow] per side
 const arms=[-1,1].map(s=>{
  const a=joint(torso,s*(male?.3:.22),.6,0);
  if(male){ell(a,suit,.11,.1,.11,0,0,0);lathe(a,suit,UPPER.m,0,0,0)}
  else{ell(a,skin,.07,.07,.07,0,0,0);lathe(a,skin,UPPER.f,0,0,0)}
  const b=joint(a,0,-.33,0);
  lathe(b,skin,FORE,0,0,0,male?1:.9,male?1:.9);
  cyl(b,trimM,.068,.05,0,-.31,0);                                             // wrist cuff
  ell(b,glove,.068,.08,.085,0,-.38,.02);                                      // fist
  box(b,trimM,.13,.03,.04,0,-.4,.09);                                         // knuckle guard
  return[a,b];
 });

 // Legs: [hip, knee]
 const legs=[-1,1].map(s=>{
  const a=joint(hips,s*.12,-.02,0);
  lathe(a,pants,THIGH[g],0,0,0,male?1:.9,male?1:.9);
  const b=joint(a,0,-.45,0);
  lathe(b,pants,SHIN[g],0,0,0,male?1:.9,male?1:.9);
  ell(b,boot,.085,.075,.15,0,-.43,.035);                                      // boot
  box(b,white,.16,.024,.28,0,-.5,.04);                                        // sole
  box(b,trimM,.018,.1,.12,s*.088,-.44,.04);                                   // side stripe
  return[a,b];
 });

 const sh=put(S,GEO.circle,P(0x000000),0,.01,0,.95,.95,.95,-Math.PI/2,0,0);
 sh.material=blobMat();
 sh.material.transparent=true;sh.material.depthWrite=false;
 return{root,hips,torso,head,arms,legs,tail,sh,color:trim,male};
}

// Soft radial contact shadow, drawn once.
let blobTex=null;
function blobMat(){
 if(typeof document!=='undefined'&&!blobTex){
  const c=document.createElement('canvas');c.width=c.height=64;
  const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);
  g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');
  x.fillStyle=g;x.fillRect(0,0,64,64);
  blobTex=new THREE.CanvasTexture(c);
 }
 return blobTex?new THREE.MeshBasicMaterial({map:blobTex}):new THREE.MeshBasicMaterial({color:0x000000,opacity:.3});
}

// Target pose for the current fighter state. Returns joint targets and root spin.
function plan(M,f,now,result){
 const male=M.male,T={hy:1,hx:0,hz:0,tx:0,ty:0,tz:0,hd:0,hdy:0,ap:[1.2,1.2],af:[1.05,1.05],asp:[0,0],lf:[.14,.14],lk:[.3,.3],lsp:[0,0],tail:.12};
 let spin=0;
 const br=Math.sin(now*2.2);
 // Idle stance: Arsh is low and wide with hands high; Zara is light and bouncy.
 if(male){T.hy=.95+.01*br;T.lk=[.42,.42];T.lsp=[.1,.1];T.ap=[1.3-.02*br,1.3-.02*br];T.af=[1,1];T.lf=[.2,.1];T.tx=.04+.02*br}
 else{T.hy=.99+.02*br;T.lsp=[.05,.05];T.ap=[1.15,1.15];T.af=[1.15,1.15];T.lf=[.12,.12];T.tx=.06+.03*br;T.tail=.1+.04*br}

 const moving=f.state==='walk'||f.state==='run';
 if(moving){
  const run=f.state==='run',p=now*(run?12:7),s=Math.sin(p),amp=run?1.4:1;
  T.lf=[.12+.5*s*amp,.12-.5*s*amp];
  T.lk=[.2+.6*Math.max(0,-s)*amp,.2+.6*Math.max(0,s)*amp];
  const arm=.25*(run?2.2:1);
  T.ap=[1.25-arm*s,1.25+arm*s];
  T.af=[run?1.9:1.05,run?1.9:1.05];
  T.hy=(male?.95:.99)+.025*Math.cos(2*p);
  T.ty=.15*s*amp;
  if(run)T.tx=.24;
  T.tail=run?.6+.3*Math.sin(p):.2;
 }
 if(f.block){T.ap=[1.75,1.75];T.af=[2.3,2.3];T.tx=-.04;T.hy=.92;T.lf=[.35,.35];T.lk=[.75,.75];T.hd=.12}
 if(f.y>0){T.lf=[.9,.9];T.lk=[1.5,1.5];T.hy=.97;T.ap=[2.3,2.3];T.af=[.6,.6];T.tail=.9}
 if(f.state==='dodge'){T.tz=.38*f.side;T.hy=.86;T.lf=[.45,.45];T.lk=[.8,.8];T.asp=[.5,.5];T.ap=[1.5,1.5];T.af=[1.6,1.6];T.lsp=[.35,.35]}
 if(f.state==='hit'){
  const r=Math.max(0,1-f.t/(f.stun||.4));
  T.tx=-.45*r-.05;T.hd=-.25*r;T.hdy=Math.sin(now*46)*.12*r;
  T.ap=[.55+.25*Math.sin(now*22)*r,.9];T.af=[1.6,1.2];T.lf=[.2,.1];T.lk=[.3,.2];
 }
 if(f.state==='attack'){
  const m=Fight.MOVES[f.move],R=Fight.CHARS[f.id].rate,s=m.s*R,a=m.a*R,r=m.r*R;
  const k=f.t<s?f.t/s:f.t<s+a?1:Math.max(0,1-(f.t-s-a)/r);
  const e=k*k*(3-2*k); // smoothstep
  switch(f.move){
   case'jab':T.ap[0]=lerp(1.25,1.62,e);T.af[0]=lerp(1.05,.05,e);T.ty=.3*e;break;
   case'cross':T.ap[1]=lerp(1.25,1.6,e);T.af[1]=lerp(1.05,.05,e);T.ty=-.45*e;T.tx=.1*e;break;
   case'kick':T.lf[1]=lerp(.15,1.5,e);T.lk[1]=lerp(.32,.04,e);T.tx=-.14*e;T.asp=[.35*e,.35*e];break;
   case'finisher':T.ap[1]=lerp(1.25,2.5,e);T.af[1]=lerp(1.05,1.6,e);T.tx=.22*e;T.hy=1-.08*e;T.ty=-.3*e;break;
   case'spin':T.lf[0]=lerp(.15,1.25,e);T.lsp[0]=lerp(0,.55,e);T.ty=.8*e;T.asp=[.4*e,.4*e];T.tx=-.1*e;break;
   case'fire':T.ap=[lerp(1.25,1.72,e),lerp(1.25,1.72,e)];T.af=[lerp(1.05,.1,e),lerp(1.05,.1,e)];T.tx=.25*e;T.hy=1-.07*e;T.lf=[lerp(.15,.55,e),.15];break;
   case'shadow':T.lf[1]=lerp(.15,1.6,e);T.lk[1]=lerp(.32,.02,e);T.lsp[1]=.45*e;T.tx=-.28*e;T.asp=[.6*e,.6*e];T.hy=1-.05*e;
    spin=Math.min(1,f.t/(s+a))*TAU;break;
  }
 }
 if(result==='cheer'){
  const w=Math.sin(now*6);
  T.hy=1+.02*Math.abs(Math.sin(now*4));T.tx=-.05;T.hd=-.15;T.hdy=0;T.lf=[.15,.15];T.lk=[.25,.25];T.lsp=[0,0];T.tail=.4+.2*w;
  T.ap=male?[2.5,2.65+.25*w]:[2.7,.85];T.af=male?[.25,.25]:[.1,2.3];T.asp=male?[.35,.35]:[.25,0];
 }
 if(result==='down'){ // stagger back and sit down
  T.hy=.55;T.tx=-1.1;T.hd=-.3;T.hdy=0;T.lf=[.9,.9];T.lk=[1.2,1.2];T.lsp=[0,0];
  T.ap=[2.4,2.4];T.af=[.3,.3];T.tail=0;
 }
 return{T,spin};
}

function pose(M,f,o,now,result){
 const last=M.last===undefined?now:M.last;
 const dt=Math.min(.05,Math.max(0,now-last));M.last=now;
 const {T,spin}=plan(M,f,now,result);
 // Blend current pose toward target, frame-rate independent.
 const k=1-Math.exp(-dt*16);
 const c=M.cur||(M.cur=JSON.parse(JSON.stringify(T)));
 for(const key in T){
  const t=T[key];
  if(Array.isArray(t))c[key]=t.map((v,i)=>lerp(c[key][i],v,k));
  else c[key]=lerp(c[key],t,k);
 }
 M.hips.position.y=c.hy;M.hips.rotation.set(c.hx,0,0);
 M.torso.rotation.set(c.tx,c.ty,c.tz);
 M.head.rotation.set(c.hd,c.hdy,0);
 for(let i=0;i<2;i++){
  const out=i?1:-1;                                   // outward direction for this side
  M.arms[i][0].rotation.set(-c.ap[i],0,out*c.asp[i]);
  M.arms[i][1].rotation.set(-c.af[i],0,0);
  M.legs[i][0].rotation.set(-c.lf[i],0,out*c.lsp[i]);
  M.legs[i][1].rotation.set(c.lk[i],0,0);
 }
 if(M.tail)M.tail.rotation.set(c.tail,0,0);
 M.root.position.set(f.x,f.y,f.z);
 M.root.rotation.y=Math.atan2(o.x-f.x,o.z-f.z)+spin;
 M.sh.position.set(f.x,.01,f.z);
 M.sh.scale.setScalar(.95*(1-Math.min(.5,f.y*.35)));
}

globalThis.build=build;
globalThis.pose=pose;
})();
