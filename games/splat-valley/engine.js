(function(root){
'use strict';
const W=720,H=360,FPS=60,floor=H-21;
const rovers=[62,W-62];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const profiles=[
 [246,261,173,268,108,234,148,267,218,248,242],
 [229,246,122,162,279,230,271,122,179,208,223],
 [257,250,188,214,139,252,279,174,108,252,249],
 [220,232,150,282,222,148,227,279,157,230,221],
];
function terrain(rng=Math.random){
 const shape=profiles[Math.min(profiles.length-1,Math.floor(rng()*profiles.length))];
 const mirror=rng()<.5, shift=(rng()-.5)*27, phase=rng()*7;
 const stops=Array.from({length:11},(_,i)=>Math.round(i*(W-1)/10));
 const height=shape.map((_,i)=>shape[mirror?10-i:i]+shift+(rng()-.5)*(i===0||i===10?8:34));
 return Array.from({length:W},(_,x)=>{
  const shelf=rovers.find(r=>Math.abs(x-r)<=25);
  if(shelf!==undefined)return Math.round(height[shelf===rovers[0]?1:9]);
  const j=clamp(Math.floor(x*10/(W-1)),0,9),u=clamp((x-stops[j])/(stops[j+1]-stops[j]),0,1),mix=u*u*(3-2*u);
  const ripple=Math.sin(x*.051+phase)*2.6+Math.sin(x*.17+phase)*1.7;
  let y=height[j]+(height[j+1]-height[j])*mix+ripple;
  for(const r of rovers){const distance=Math.abs(x-r);if(distance<43){const k=(distance-25)/18; y=height[r===rovers[0]?1:9]*(1-k)+y*k;}}
  return Math.round(clamp(y,70,H-36));});
}
function ground(t,x){return t[clamp(Math.round(x),0,W-1)];}
function rover(t,x){return {x,y:ground(t,x)-13};}
function velocity(angle,power,side){const a=angle*Math.PI/180,n=3+power*.098;return {vx:Math.cos(a)*side*n,vy:-Math.sin(a)*n};}
function start(t,x,angle,power,side){const q=rover(t,x),v=velocity(angle,power,side),a=angle*Math.PI/180;return {x:q.x+side*Math.cos(a)*17,y:q.y-5-Math.sin(a)*17,...v,age:0};}
function tick(p,wind,t,target){const prev={x:p.x,y:p.y};p.vx+=wind*.0018;p.vy+=.155;p.x+=p.vx;p.y+=p.vy;p.age++;
 for(let i=1;i<=4;i++){const x=prev.x+(p.x-prev.x)*i/4,y=prev.y+(p.y-prev.y)*i/4;if(target&&Math.hypot(x-target.x,y-target.y)<16)return {type:'hit',x,y};if(x>=0&&x<W&&y>=ground(t,x))return {type:'land',x,y:ground(t,x)};}
 if(p.x<-70||p.x>W+70||p.y>H+10||p.age>250)return {type:'miss',x:p.x,y:p.y};
 return null;}
function crater(t,x,y,r=27){for(let i=Math.max(0,Math.floor(x-r));i<=Math.min(W-1,Math.ceil(x+r));i++){
 const d=i-x;if(Math.abs(d)<=r)t[i]=Math.min(floor,Math.max(t[i],Math.round(y+Math.sqrt(r*r-d*d))));}}
// A near ledge shot can spend the same paint point as a body hit, but it also moves the rover.
function impact(t,hit,positions,side){
 const target=1-side,tx=positions[target],old=rover(t,tx);
 if(hit.type==='miss')return {damage:0,slide:null};
 const dx=Math.abs(hit.x-tx),height=Math.abs(hit.y-ground(t,tx));
 const direct=hit.type==='hit'||Math.hypot(hit.x-tx,hit.y-old.y)<27;
 const ledge=hit.type==='land'&&dx>=22&&dx<=76&&height<=59;
 crater(t,hit.x,hit.y,hit.type==='hit'?23:29);
 if(!ledge)return {damage:direct?1:0,slide:null};
 const low=target===0?34:W/2+45,high=target===0?W/2-45:W-35;
 const toward=target===0?1:-1;
 const choices=[toward,-toward].map(dir=>clamp(Math.round(tx+dir*39),low,high)).filter(x=>Math.abs(x-tx)>=25);
 if(!choices.length)return {damage:direct?1:0,slide:null};
 const nx=choices.reduce((a,b)=>ground(t,b)>ground(t,a)+9?b:a);
 const dropTo=Math.min(floor,Math.max(ground(t,nx),Math.round(old.y+13+34)));
 const distance=Math.abs(nx-tx),dir=Math.sign(nx-tx);
 for(let j=-6;j<=distance+16;j++){
  const x=clamp(tx+dir*j,0,W-1);
  const depth=j<=distance?ground(t,tx)+(dropTo-ground(t,tx))*clamp(j/distance,0,1):dropTo-Math.max(0,j-distance-5)*2;
  t[x]=Math.min(floor,Math.max(t[x],Math.round(depth)));
 }
 positions[target]=nx;
 const to=rover(t,nx),drop=to.y-old.y;
 return {damage:direct||drop>=24?1:0,slide:{target,from:old,to,drop}};
}
function flightSteps(p,t,target){
 // Less waiting in open sky. Keep the final approach readable.
 if(p.vy>1&&Math.abs(p.x-target.x)<115&&Math.abs(p.y-target.y)<100)return 1;
 if(p.vy>0&&p.y>=ground(t,p.x)-24)return 1;
 return p.age<10?1:2;
}
function newRival(rng=Math.random){return {misses:0,bias:(rng()<.5?-1:1)*(2.5+rng()*4)};}
function cpuShot(t,from,targetX,wind,rival=newRival(),rng=Math.random){
 const target=rover(t,targetX);let pick={angle:48,power:75,score:Infinity};
 for(let angle=24;angle<=82;angle+=3)for(let power=43;power<=100;power+=2){
  const q=start(t,from,angle,power,-1);let hit;
  while(!(hit=tick(q,wind,t,target))){}
  const score=Math.hypot(hit.x-target.x,hit.y-target.y)+(hit.type==='hit'?-40:0)+Math.abs(angle-59)*.24;
  if(score<pick.score)pick={angle,power,score};
 }
 // Start with an imprecise estimate. Keep some error after any correction.
 const spread=Math.max(1.8,4.4-rival.misses*1.0);
 const powerError=rival.bias+(rng()-.5)*spread*1.6;
 const angleError=(rng()-.5)*spread*1.8;
 return {angle:clamp(pick.angle+angleError,8,85),power:clamp(pick.power+powerError,25,100)};
}
function learnRival(rival,hit,scored,targetX){
 if(scored){rival.misses=0;rival.bias*=.85;return;}
 rival.misses++;
 if(Number.isFinite(hit?.x)) rival.bias=clamp(.55*rival.bias+clamp((hit.x-targetX)*.065,-5,5),-9,9);
}
const rookieHealth=[4,2];
function aimGuide(t,positions,angle,power,wind,side=0){
 const direction=side===0?1:-1,target=rover(t,positions[1-side]);
 const p=start(t,positions[side],angle,power,direction),points=[];
 let hit;
 do {if(p.age%5===0)points.push([p.x,p.y]);hit=tick(p,wind,t,target);}while(!hit);
 const outcome=impact(t.slice(),hit,positions.slice(),side);
 let cue='On target';
 if(outcome.slide)cue=outcome.damage?'Ledge shot':'Ledge nudge';
 else if(!outcome.damage){
  const gap=(hit.x-target.x)*direction;
  cue=gap>20?'Long':gap<-28?'Short':'Near miss';
 }
 return {points,hit,cue,damage:outcome.damage};
}
function newRookie(rng=Math.random){return {aim:newRival(rng),turns:0,lastScored:false};}
function rookieShot(t,positions,wind,rival,rng=Math.random){
 const [target,from]=positions, first=(rival.turns++===0), base=cpuShot(t,from,target,wind,rival.aim,rng);
 if(!first&&!rival.lastScored)return base;
 // On the opening exchange and just after a hit, the rookie probes the ground instead.
 let best=null;
 for(const dp of [-12,-19,-25,-32,7,12])for(const da of [0,5,-5]){
  const angle=clamp(base.angle+da,12,83),power=clamp(base.power+dp,25,100);
  const g=aimGuide(t,positions,angle,power,wind,1);
  if(g.damage)continue;
  if(g.hit.type==='land')return {angle,power};
  if(!best)best={angle,power};
 }
 return best||{angle:55,power:25};
}
function learnRookie(rival,hit,scored,target){
 rival.lastScored=scored;
 learnRival(rival.aim,hit,scored,target);
}
const api={W,H,FPS,rovers,clamp,terrain,ground,rover,start,tick,crater,impact,flightSteps,newRival,cpuShot,learnRival,rookieHealth,aimGuide,newRookie,rookieShot,learnRookie}; if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SplatEngine=api;
})(typeof globalThis==='object'?globalThis:this);
