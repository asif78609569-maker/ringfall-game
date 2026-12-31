(function(g){
const MOVES={
 jab:{s:.1,a:.08,r:.16,dmg:6,range:1.55,stun:.3},
 cross:{s:.11,a:.08,r:.18,dmg:8,range:1.6,stun:.34},
 kick:{s:.18,a:.1,r:.26,dmg:11,range:1.95,stun:.42},
 finisher:{s:.16,a:.14,r:.36,dmg:16,range:2,stun:.6},
 spin:{s:.14,a:.12,r:.3,dmg:12,range:2,stun:.45},
 fire:{s:.32,a:.2,r:.42,dmg:22,range:3.6,stun:.7},
 shadow:{s:.22,a:.28,r:.32,dmg:20,range:2.2,stun:.6,lunge:5}};
const CHARS={arsh:{name:'Arsh',speed:2.5,power:1.15,rate:1,dodge:3.6,special:'fire'},
 zara:{name:'Zara',speed:3,power:.9,rate:.8,dodge:4.8,special:'shadow'}};
const AI={easy:{think:.55,aggr:.4,guard:.1},normal:{think:.32,aggr:.62,guard:.35},hard:{think:.17,aggr:.85,guard:.65}};
const fighter=(x,id)=>({id,en:40,run:0,x,z:0,y:0,vy:0,hp:100,state:'idle',t:0,move:null,hit:false,queue:null,block:false,side:1});
const create=(level,rnd=Math.random,pick='arsh')=>({p:fighter(-1.6,pick),e:fighter(1.6,pick==='arsh'?'zara':'arsh'),time:60,over:null,level,rnd,think:0,cmd:{}});
function set(f,s,m){f.state=s;f.t=0;f.move=m||null;f.hit=false;f.queue=null}
function act(f,c){
 f.block=false;
 if(f.state==='attack'){
  if(c.punch&&f.move==='jab')f.queue='cross';
  if(c.kick&&f.move==='cross'&&f.id==='arsh')f.queue='finisher';
  if(c.kick&&f.move==='kick'&&f.id==='zara')f.queue='spin';
  return}
 if(!['idle','walk','run'].includes(f.state))return;
 if(c.special&&f.en>=100){f.en=0;set(f,'attack',CHARS[f.id].special)}
 else if(c.punch)set(f,'attack','jab');
 else if(c.kick)set(f,'attack','kick');
 else if(c.dodge){f.side=-f.side;set(f,'dodge')}
 else if(c.jump&&f.y===0){f.vy=6;c.jump=false}
}
function step(f,o,c,dt){
 let dx=o.x-f.x,dz=o.z-f.z,d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;
 act(f,c);f.t+=dt;const k=CHARS[f.id];f.en=Math.min(100,f.en+8*dt);
 if(f.y>0||f.vy>0){f.vy-=18*dt;f.y=Math.max(0,f.y+f.vy*dt);if(!f.y)f.vy=0}
 if(['idle','walk','run'].includes(f.state)){
  f.block=!!c.block&&f.y===0;
  const m=f.block?0:(c.move||0);
  f.run=m>0?f.run+dt:0;const run=f.run>.45&&d>1.8,v=m*k.speed*(run?1.7:1);
  f.x+=dx*v*dt;f.z+=dz*v*dt;f.state=m?(run?'run':'walk'):'idle';
 }else if(f.state==='dodge'){
  f.x+=-dz*f.side*k.dodge*dt;f.z+=dx*f.side*k.dodge*dt;if(f.t>.32)set(f,'idle');
 }else if(f.state==='hit'){if(f.t>f.stun)set(f,'idle')}
 else if(f.state==='attack'){
  const b=MOVES[f.move],m={...b,s:b.s*k.rate,a:b.a*k.rate,r:b.r*k.rate,dmg:b.dmg*k.power},sp=f.move===k.special;
  if(m.lunge&&f.t>=m.s&&f.t<m.s+m.a&&d>1){f.x+=dx*m.lunge*dt;f.z+=dz*m.lunge*dt}
  if(!f.hit&&f.t>=m.s&&f.t<=m.s+m.a&&d<=m.range&&o.y<.7&&o.state!=='dodge'){
   f.hit=true;
   if(o.block){o.hp-=m.dmg*(sp?.3:.15);f.event='block'}
   else{o.hp-=m.dmg;set(o,'hit');o.stun=m.stun;o.x+=dx*.18;o.z+=dz*.18;f.event='hit';if(!sp)f.en=Math.min(100,f.en+12)}
  }
  if(f.queue&&f.t>=m.s+m.a)set(f,'attack',f.queue);
  else if(f.t>=m.s+m.a+m.r)set(f,'idle');
 }
 const r=Math.hypot(f.x,f.z);if(r>5.4){f.x*=5.4/r;f.z*=5.4/r}
}
function ai(G,dt){
 const L=AI[G.level],e=G.e,p=G.p,d=Math.hypot(p.x-e.x,p.z-e.z),r=G.rnd;
 G.cmd.punch=G.cmd.kick=G.cmd.dodge=G.cmd.jump=G.cmd.special=false;
 if((G.think-=dt)>0)return G.cmd;
 G.think=L.think;const c=G.cmd={move:0};
 if(p.state==='attack'&&d<2.2&&r()<L.guard){if(r()<.25)c.dodge=true;else c.block=true}
 else if(e.en>=100&&d<(e.id==='arsh'?3.2:2.8)&&r()<L.aggr)c.special=true;
 else if(d>1.6)c.move=1;
 else if(r()<L.aggr){if(r()<.65)c.punch=true;else c.kick=true}
 else c.move=-1;
 if(e.state==='attack'&&r()<L.aggr){c.punch=e.move==='jab';c.kick=e.move===(e.id==='arsh'?'cross':'kick')}
 return c;
}
function update(G,input,dt){
 if(G.over)return;
 G.p.event=G.e.event=null;
 const c=ai(G,dt);
 step(G.p,G.e,input,dt);step(G.e,G.p,c,dt);
 const dx=G.e.x-G.p.x,dz=G.e.z-G.p.z,d=Math.hypot(dx,dz);
 if(d<.9&&d>0){const k=(.9-d)/d/2;G.p.x-=dx*k;G.p.z-=dz*k;G.e.x+=dx*k;G.e.z+=dz*k}
 G.time=Math.max(0,G.time-dt);
 G.p.hp=Math.max(0,G.p.hp);G.e.hp=Math.max(0,G.e.hp);
 if(!G.p.hp||!G.e.hp||!G.time)G.over=G.p.hp===G.e.hp?'draw':G.p.hp>G.e.hp?'win':'lose';
}
g.Fight={create,update,MOVES,CHARS};
})(typeof window!=='undefined'?window:globalThis);
