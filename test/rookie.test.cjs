const test=require('node:test'),a=require('node:assert/strict'),E=require('../games/splat-valley/engine.js');
function random(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
test('rookie does not score on the opening turn or immediately after scoring',()=>{
 for(let n=1;n<=35;n++){
  const rng=random(n*178583),t=E.terrain(rng),xs=E.rovers.slice(),rookie=E.newRookie(rng),wind=n%11-5;
  for(const previous of [false,true]){rookie.lastScored=previous;const q=E.rookieShot(t,xs,wind,rookie,rng);a.equal(E.aimGuide(t,xs,q.angle,q.power,wind,1).damage,0);}
 }
});
test('the preview can guide two scoring shots on five changing canyons without mutating the game',()=>{
 for(let seed=11;seed<=15;seed++){
  const rng=random(seed*2239729),t=E.terrain(rng),xs=E.rovers.slice(),hp=E.rookieHealth.slice(),wind=seed%7-3;
  for(let turn=0;turn<2;turn++){
   const orig=t.slice(),pos=xs.slice();let g;
   find:for(let angle=34;angle<=76;angle+=2)for(let power=55;power<=100;power++){const q=E.aimGuide(t,xs,angle,power,wind);if(q.damage){g={...q,angle,power};break find;}}
   a.ok(g);a.deepEqual(t,orig);a.deepEqual(xs,pos);
   const p=E.start(t,xs[0],g.angle,g.power,1),target=E.rover(t,xs[1]);let hit;while(!(hit=E.tick(p,wind,t,target))){}
   a.deepEqual(hit,g.hit);hp[1]-=E.impact(t,hit,xs,0).damage;
  }
  a.deepEqual(hp,[4,0]);
 }
});
