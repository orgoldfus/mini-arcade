const test=require('node:test');
const a=require('node:assert/strict');
const E=require('../games/splat-valley/engine.js');
test('terrain has two shelves and a deeper valley',()=>{const t=E.terrain(()=>.5);a.equal(t.length,E.W);a.ok(t[210]-t[45]>100);a.ok(t[210]-t[374]>100);});
test('craters remove terrain, never refill it or affect distant ground',()=>{const t=E.terrain(()=>.5),p=t.slice(),y=t[90];E.crater(t,90,y,26);a.equal(t[90],y+26);a.equal(t[5],p[5]);a.ok(t.every((x,i)=>x>=p[i]));});
test('shots eventually resolve; high power from a shelf reaches the other side',()=>{const t=E.terrain(()=>.5),p=E.start(t,46,45,100,1);let hit,n=0,max=0;while(!(hit=E.tick(p,0,t,E.rover(t,374)))&&n++<250)max=Math.max(max,p.x);a.ok(hit);a.ok(max>350);});
test('opposite wind changes the flight in opposite directions',()=>{const t=E.terrain(()=>.5),p=E.start(t,46,45,80,1),q={...p};for(let i=0;i<30;i++){E.tick(p,5,t);E.tick(q,-5,t);}a.ok(p.x>q.x);});
test('CPU has a converging shot across a canyon',()=>{const t=E.terrain(()=>.5),s=E.cpuShot(t,374,46,0,1,()=>.5);const p=E.start(t,374,s.angle,s.power,-1);let h;while(!(h=E.tick(p,0,t,E.rover(t,46)))){}a.ok(h.type==='hit'||Math.hypot(h.x-46,h.y-E.rover(t,46).y)<27);});
