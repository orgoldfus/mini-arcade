(function(root){
'use strict';
const W=420,H=530, FPS=60, floor=475;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function terrain(rng=Math.random){const slope=(rng()-.5)*44;return Array.from({length:W},(_,x)=>{
 const valley=118*Math.exp(-Math.pow((x-W/2)/74,4));const s=(Math.sin(x*.071)*4+Math.sin(x*.181)*2);const shelves=(x<80?0:x>340?1:(x-80)/260);
 return Math.round(clamp(330+s*(x<85||x>335?.2:1)+slope*(shelves-.5)+valley,280,462));});}
function ground(t,x){return t[clamp(Math.round(x),0,W-1)];}
function rover(t,x){return {x,y:ground(t,x)-13};}
function velocity(angle,power,side){const a=angle*Math.PI/180,n=2.4+power*.072;return {vx:Math.cos(a)*side*n,vy:-Math.sin(a)*n};}
function start(t,x,angle,power,side){const q=rover(t,x),v=velocity(angle,power,side),a=angle*Math.PI/180;return {x:q.x+side*Math.cos(a)*17,y:q.y-5-Math.sin(a)*17,...v,age:0};}
function tick(p,wind,t,target){const prev={x:p.x,y:p.y};p.vx+=wind*.0018;p.vy+=.155;p.x+=p.vx;p.y+=p.vy;p.age++;
 for(let i=1;i<=4;i++){const x=prev.x+(p.x-prev.x)*i/4,y=prev.y+(p.y-prev.y)*i/4;if(target&&Math.hypot(x-target.x,y-target.y)<16)return {type:'hit',x,y};if(x>=0&&x<W&&y>=ground(t,x))return {type:'land',x,y:ground(t,x)};}
 if(p.x<-70||p.x>W+70||p.y>H+10||p.age>250)return {type:'miss',x:p.x,y:p.y};
 return null;}
function crater(t,x,y,r=27){for(let i=Math.max(0,Math.floor(x-r));i<=Math.min(W-1,Math.ceil(x+r));i++){
 const d=i-x;if(Math.abs(d)<=r)t[i]=Math.min(floor,Math.max(t[i],Math.round(y+Math.sqrt(r*r-d*d))));}}
function cpuShot(t,from,targetX,wind,difficulty=.72,rng=Math.random){
 const target=rover(t,targetX),bias=(rng()-.5)*100*(1.15-difficulty);const aim={x:target.x+bias,y:target.y};let pick={angle:45,power:75,score:Infinity};
 for(let angle=18;angle<=80;angle+=4)for(let power=30;power<=100;power+=3){
 const q=start(t,from,angle,power,-1);let hit;while(!(hit=tick(q,wind,t,aim))){}const score=Math.hypot(hit.x-aim.x,hit.y-aim.y)+(hit.type==='hit'?-25:0)+rng()*7;
 if(score<pick.score)pick={angle,power,score};}return pick;
}
const api={W,H,FPS,clamp,terrain,ground,rover,start,tick,crater,cpuShot}; if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SplatEngine=api;
})(typeof globalThis==='object'?globalThis:this);
