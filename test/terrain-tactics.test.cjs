const test=require('node:test');
const a=require('node:assert/strict');
const E=require('../games/splat-valley/engine.js');
const flat=()=>new Array(E.W).fill(222);
test('aiming at a ledge moves a rover and can score without hitting it',()=>{
 const t=flat(),x=E.rovers.slice(),right=x[1];
 const result=E.impact(t,{type:'land',x:right-52,y:222},x,0);
 a.equal(result.damage,1);
 a.equal(result.slide.target,1);
 a.equal(result.slide.from.x,right);
 a.ok(result.slide.drop>=30&&Math.abs(x[1]-right)>=25);
 a.ok(t[x[1]]>222);
 const p=E.start(t,x[1],50,75,-1);
 a.ok(p.x<x[1]&&p.x>right-90);
});
test('a distant splash and a shot that leaves the map never move the rover',()=>{
 const t=flat(),x=E.rovers.slice();
 a.equal(E.impact(t,{type:'land',x:282,y:222},x,0).slide,null);
 a.equal(E.impact(t,{type:'miss',x:800,y:180},x,0).damage,0);
 a.deepEqual(x,E.rovers);
});
test('repeated collapses keep rovers on opposite sides and damage at most one point per shot',()=>{
 const t=flat(),x=E.rovers.slice();
 for(let i=0;i<12;i++)for(let side=0;side<2;side++){
  const at=x[1-side]+(side===0?-38:38);
  const q=E.impact(t,{type:'land',x:at,y:E.ground(t,at)},x,side);
  a.ok(q.damage<=1);a.ok(x[0]<E.W/2&&x[1]>E.W/2);
 }
});
test('open sky moves faster; descending near a target keeps the normal pace',()=>{
 const t=flat(),target=E.rover(t,E.rovers[1]);
 a.equal(E.flightSteps({age:28,x:290,y:55,vy:2},t,target),2);
 a.equal(E.flightSteps({age:75,x:target.x-42,y:target.y-45,vy:3},t,target),1);
 a.equal(E.flightSteps({age:45,x:315,y:212,vy:1},t,target),1);
});
test('in five seeded canyons, ledge hits and direct hits are both possible from the opening position',()=>{
 for(let seed=11;seed<=15;seed++){
  let st=seed*2239729;const rng=()=>((st=(Math.imul(st,1664525)+1013904223)>>>0)/4294967296);
  const t=E.terrain(rng),x=E.rovers.slice(),target=E.rover(t,x[1]),wind=seed%7-3;
  let direct=false,ledge=false;
  for(let angle=22;angle<=82&&!(ledge&&direct);angle+=2)for(let power=49;power<=100&&!(ledge&&direct);power+=1){
   const p=E.start(t,x[0],angle,power,1);let hit;
   while(!(hit=E.tick(p,wind,t,target))){}
   if(hit.type==='hit')direct=true;
   if(hit.type==='land'&&Math.abs(hit.x-target.x)>29){
    const result=E.impact(t.slice(),hit,x.slice(),0);if(result.slide&&result.damage===1)ledge=true;
   }
  }
  a.ok(direct,'direct shot on seed '+seed);a.ok(ledge,'ledge shot on seed '+seed);
 }
});
