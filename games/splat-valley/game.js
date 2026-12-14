(() => {
'use strict';
const E=window.SplatEngine,{W,H,clamp,ground,rover}=E;
const $=id=>document.getElementById(id), canvas=$('field'), scenery=document.createElement('canvas');
scenery.width=W;scenery.height=H;const live=canvas.getContext('2d'), painted=scenery.getContext('2d');let c=live,dirty=true;
const BLUE='#1845b7', RED='#c74926', INK='#362113', WHEELS='#302320', PAPER='#ffe4b7';
const opts={angle:50,power:82};
let xs,slide,lastLand,detail,guide;
const portrait=matchMedia('(orientation: portrait) and (max-width: 950px)');let rival;
let t,hp,aim,prev,cpuAim,p,turn,wind,trails,splats,chips,drag,delay,endText,last=0,bank=0,shake=0;
const rnd=(function(){let b=1291;return ()=>((b=(Math.imul(b,1664525)+1013904223)>>>0)/4294967296);})();
const flecks=Array.from({length:2900},()=>[rnd()*W,rnd()*H,rnd()*2+.25,rnd()]);
function ellipse(x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();}
function path(points,color){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();}
function box(x,y,w,h,r,color){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();}
function sync(){
 $('you').textContent='YOU  '+hp[0]+'/'+E.rookieHealth[0];$('rival').textContent='RIVAL  '+hp[1]+'/'+E.rookieHealth[1];
 $('wind').textContent='Wind '+(wind>0?'→ ':wind<0?'← ':'· ')+(Math.abs(wind)||'calm');
 $('angle').value=aim.angle;$('power').value=aim.power;$('angleOut').value=aim.angle+'°';$('powerOut').value=aim.power+'%';
 refreshGuide();$('fire').disabled=turn!=='player';$('status').textContent=endText||(turn==='player'?'Drag to aim · Release to splat':turn==='cpu'?(detail||'Rival is lining up…'):(turn==='recover'||turn==='settling')?(detail||'Dust settling…'):'Paint in the air');
}
function reset(){xs=E.rovers.slice();slide=null;lastLand=null;detail='';dirty=true;rival=E.newRookie();cpuAim=null;t=E.terrain();hp=E.rookieHealth.slice();aim={...opts};prev=[];trails=[];splats=[];chips=[];drag=null;p=null;delay=0;shake=0;wind=Math.floor(Math.random()*11)-5;turn='player';endText='';$('end').hidden=true;sync();}
function refreshGuide(){guide=turn==='player'?E.aimGuide(t,xs,aim.angle,aim.power,wind):null;$('aimCue').hidden=!guide;if(guide){$('aimCue').textContent=guide.cue;$('aimCue').setAttribute("data-scoring",String(Boolean(guide.damage)));}}
function updateAim(){refreshGuide(); $('angle').value=aim.angle;$('power').value=aim.power;$('angleOut').value=aim.angle+'°';$('powerOut').value=aim.power+'%';}
function shot(side,angle,power){detail='';turn=side===0?'shoot-player':'shoot-cpu';p=E.start(t,xs[side],angle,power,side===0?1:-1);trails=[];sync();}
function fire(){if(!portrait.matches&&turn==='player')shot(0,aim.angle,aim.power);}
function update(){
 if(shake>0)shake--;
 if(slide){slide.frame++;if(slide.frame>=slide.frames)slide=null;}
 chips=chips.filter(a=>a.life>0);chips.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=.13;q.life--;});
 if(turn==='settling'&&--delay<=0){finishMatch();return;}
 if(turn==='cpu'&&--delay<=0){shot(1,cpuAim.angle,cpuAim.power);return;}
 if(turn==='recover'&&--delay<=0){turn='player';sync();return;}
 if(!p)return;
 const side=turn==='shoot-player'?0:1,other=rover(t,xs[1-side]),steps=E.flightSteps(p,t,other);
 let hit=null;
 for(let i=0;i<steps&&!hit;i++){if(p.age%3===0)trails.push([p.x,p.y]);hit=E.tick(p,wind,t,other);}
 if(!hit)return;
 p=null;
 if(side===0){prev=trails.slice();lastLand=hit.type==='miss'?null:{x:hit.x,hit:hit.type==='hit'};}
 const color=side===0?BLUE:RED, result=E.impact(t,hit,xs,side),scored=result.damage>0;
 if(scored)hp[1-side]--;
 if(result.slide){slide={...result.slide,frame:0,frames:23};detail=side===0?'Ledge collapse! Rival slid downhill.':'Your ledge gave way!';}
 else if(scored)detail=side===0?'Splat!':'Rival scored.';
 if(hit.type!=='miss'){dirty=true;splats.push({x:hit.x,y:hit.y,color,seed:Math.random()*80});if(splats.length>20)splats.shift();
  for(let i=0;i<(result.slide?36:20);i++)chips.push({x:hit.x,y:hit.y,vx:(Math.random()-.5)*8,vy:-Math.random()*5,life:15+Math.random()*20,color:i%3===0?'#ce8b57':color,r:1+Math.random()*4});shake=result.slide?12:scored?8:3;}
 if(hp[0]===0||hp[1]===0){
  turn='settling';delay=result.slide?25:12;sync();return;
 }
 const beat=result.slide?25:scored?13:6;
 if(side===0){turn='cpu';delay=beat;cpuAim=E.rookieShot(t,xs,wind,rival);}
 else {E.learnRookie(rival,hit,scored,other.x);turn='recover';delay=result.slide?25:scored?12:1;}
 sync();
}
function finishMatch(){turn='done';endText=hp[0]===0?'The rival wins':'You win!';$('result').textContent=endText;$('end').hidden=false;sync();$('again').focus();}
function roverPose(index){if(!slide||slide.target!==index)return rover(t,xs[index]);
 const u=slide.frame/slide.frames,blend=u*u*(3-2*u);
 const x=slide.from.x+(slide.to.x-slide.from.x)*blend;
 const y=Math.min(ground(t,x)-13,slide.from.y+(slide.to.y-slide.from.y)*u*u);
 return {x,y,tilt:Math.sign(slide.to.x-slide.from.x)*Math.sin(Math.PI*u)*.29};
}
function outline(){c.beginPath();c.moveTo(0,t[0]);for(let x=1;x<W;x++)c.lineTo(x,t[x]);c.lineTo(W,H);c.lineTo(0,H);c.closePath();}
let toyScale=1;
 new ResizeObserver(([entry])=>{const {width,height}=entry.contentRect;if(width&&height)toyScale=clamp((height/H)/(width/W),.48,1.7);}).observe(canvas);
function toy(q,color,side,angle,smile){c.save();c.translate(q.x,q.y);c.rotate(q.tilt||0);c.scale(side*toyScale,1);
 ellipse(0,12,21,4,'#40231969');c.save();c.rotate(-angle*Math.PI/180);box(0,-8,24,11,4,color);box(17,-9,8,13,4,color);ellipse(24,-2,3,4,INK);c.restore();
 box(-18,-13,28,17,6,color);box(-12,-11,17,14,4,'#ffe5ae');
 ellipse(-8,-6,1.25,2.1,INK);ellipse(-3,-6,1.25,2.1,INK);if(smile){c.beginPath();c.arc(-5.5,-3,2.7,0,Math.PI);c.strokeStyle=INK;c.lineWidth=1.2;c.stroke();}
 box(-21,0,40,10,3,color);ellipse(-1,5,4,2,PAPER);
 c.fillStyle='#604231';c.fillRect(-18,-29,2,17);path([[-17,-30],[-5,-26],[-17,-23]],color);
 for(const x of [-12,11]){ellipse(x,9,6.5,6.5,WHEELS);ellipse(x,9,3,3,'#e4af68');ellipse(x,8,1.25,1.25,'#f8d299');}c.restore();}
function cloud(x,y,s){c.save();c.translate(x,y);c.scale(s,s);box(-25,0,76,14,7,'#fff2d4');ellipse(-6,2,15,12,'#fff2d4');ellipse(13,-3,16,17,'#fff2d4');ellipse(32,3,12,9,'#fff2d4');c.restore();}
function cactus(x,y,s){c.save();c.translate(x,y);c.scale(s,s);box(-6,-50,12,55,6,'#667045');box(-20,-40,9,25,5,'#667045');box(-17,-23,17,8,4,'#667045');box(12,-33,8,17,5,'#667045');box(1,-22,18,7,4,'#667045');box(-4,-46,2,44,1,'#869056');c.restore();}
function paintScenery(){c=painted;
 c.fillStyle='#f6dfb4';c.fillRect(0,0,W,H);
 for(const [x,y,r,q] of flecks){if(y<H*.78)ellipse(x,y,r,r*.54,q>.52?'#fffcdf6b':'#9b68301b');}
 c.save();c.scale(W/420,H/530);ellipse(214,339,56,56,'#eeb854');cloud(12,137,.82);cloud(371,190,.66);
 path([[0,385],[38,365],[62,360],[83,288],[123,292],[149,356],[178,382],[201,338],[245,336],[266,398],[306,360],[329,302],[370,305],[388,361],[420,366],[420,530],[0,530]],'#ca7950');
 path([[0,416],[85,384],[126,393],[160,367],[186,398],[253,385],[281,406],[332,388],[370,370],[420,416],[420,530],[0,530]],'#b65e38');c.restore();
 outline();c.fillStyle='#dc9858';c.fill();
 c.save();outline();c.clip();
 const strata=[[15,13,'#eab370'],[47,8,'#be6c37'],[81,14,'#c67b40'],[132,16,'#a85b35']];
 for(const [depth,w,col] of strata){c.beginPath();for(let x=0;x<W;x++){const y=t[x]+depth+4*Math.sin(x*.035);if(x===0)c.moveTo(x,y);else c.lineTo(x,y);}c.lineWidth=w;c.strokeStyle=col;c.stroke();}
 for(const [x,y,r,q] of flecks){if(y>H*.18)ellipse(x,y,r,r*.55,q>.55?'#73402358':'#fff1b274');}
 for(const z of splats){for(let i=0;i<13;i++){const x=z.x+Math.cos(z.seed+i*2.4)*(i*2.05),y=z.y+4+Math.sin(z.seed+i*4.1)*i*1.9;ellipse(x,y,6+i%3*2,4+i%4*1.6,z.color);if(i%5===0)ellipse(x-1,y-1,2.5,1.2,'#ffffff78');}
 for(let j=-18;j<=18;j+=5){const x=z.x+j;if(x<0||x>=W)continue;const y=ground(t,x);if(Math.abs(y-z.y)<=34)ellipse(x,y+3,5,6+Math.abs(j%4),z.color);}}
 c.restore();
 c.beginPath();for(let x=0;x<W;x++){const y=t[x];if(x===0)c.moveTo(x,y);else c.lineTo(x,y);}c.strokeStyle='#f3bc80';c.lineWidth=2;c.stroke();
 cactus(17,H-9,.86);cactus(W-19,H-8,.74);c=live;dirty=false;}
function draw(){if(dirty)paintScenery();c.fillStyle='#f6dfb4';c.fillRect(0,0,W,H);c.save();if(shake)c.translate(Math.sin(shake*3)*shake*.22,0);c.drawImage(scenery,0,0);
 for(const [x,y] of prev)if(x>0&&x<W&&y<ground(t,x))ellipse(x,y,1.45,1.45,'#31538f72');
 if(guide){
  const color=guide.damage?'#1747ab':'#3e596cb3';
  for(const [x,y] of guide.points)if(x>=0&&x<W&&y>=0&&y<H)ellipse(x,y,2.1,2.1,color);
  const {hit}=guide;if(hit.type!=='miss'){c.beginPath();c.arc(hit.x,hit.y,guide.damage?7:5,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=2.4;c.stroke();}
 }
 if(lastLand&&!p){const x=clamp(lastLand.x,8,W-8),y=ground(t,x)-3;c.strokeStyle='#16408cc9';c.lineWidth=1.4;c.beginPath();c.arc(x,y,4.5,0,Math.PI*2);c.stroke();ellipse(x,y,1.2,1.2,BLUE);}
 toy(roverPose(0),BLUE,1,aim.angle,turn==='player');toy(roverPose(1),RED,-1,cpuAim?.angle??42,turn==='cpu');
 if(p){const col=turn==='shoot-player'?BLUE:RED;for(const [x,y] of trails.slice(-13))ellipse(x,y,1.7,1.7,'#62474575');ellipse(p.x,p.y,6,5.5,col);ellipse(p.x-2,p.y-2,1.8,1.4,'#ffffffc0');}
 for(const k of chips)ellipse(k.x,k.y,k.r,k.r*.75,k.color);
 c.restore();}
function coords(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];}
function move(e){if(!drag||e.pointerId!==drag.id)return;const [x,y]=coords(e),dx=drag.x-x,dy=y-drag.y,v=Math.hypot(dx,dy);
 if(v<6){drag.valid=false;return;}drag.valid=true;
 aim.angle=Math.round(clamp(Math.atan2(Math.max(0,dy),Math.max(0,dx))*180/Math.PI,5,85));aim.power=Math.round(clamp(v*.48+25,25,100));updateAim();}
canvas.addEventListener('pointerdown',e=>{if(portrait.matches||turn!=='player'||drag||e.button!==0)return;const [x,y]=coords(e);drag={x,y,id:e.pointerId,valid:false};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',move);
canvas.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;move(e);const valid=drag.valid;drag=null;if(valid)fire();});
canvas.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)drag=null;});
canvas.addEventListener('keydown',e=>{if(portrait.matches||turn!=='player')return;
 if(e.key===' '||e.key==='Enter'){e.preventDefault();fire();return;}
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){aim.angle=clamp(aim.angle+(e.key==='ArrowUp'?2:-2),5,85);}else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){aim.power=clamp(aim.power+(e.key==='ArrowRight'?2:-2),25,100);}else return;e.preventDefault();updateAim();});
 $('angle').oninput=e=>{aim.angle=+e.target.value;updateAim();};$('power').oninput=e=>{aim.power=+e.target.value;updateAim();};$('fire').onclick=fire;
 $('again').onclick=()=>{reset();canvas.focus();};$('restart').onclick=()=>{reset();canvas.focus();};
 const fsButton=$('fullscreen'), notice=$('screenNotice');
 const fullscreenElement=()=>document.fullscreenElement||document.webkitFullscreenElement;
 const syncFullscreen=()=>{
  const active=Boolean(fullscreenElement()),label=active?'Exit fullscreen':'Enter fullscreen';
  fsButton.setAttribute('aria-label',label);fsButton.title=label;fsButton.setAttribute('aria-pressed',String(active));
  $('fullscreenIcon').setAttribute('d',active?'M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5':'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5');
 };
 let noticeTimer;
 function showFullscreenNotice(){clearTimeout(noticeTimer);notice.textContent='Fullscreen is unavailable here. Try opening the game in your browser.';notice.hidden=false;noticeTimer=setTimeout(()=>notice.hidden=true,4500);}
 fsButton.addEventListener('click',async()=>{
  notice.hidden=true;
  try {
   if(fullscreenElement()){
    const exit=document.exitFullscreen||document.webkitExitFullscreen;if(!exit){showFullscreenNotice();return;}
    await exit.call(document);
   }else{
    const root=document.documentElement, enter=root.requestFullscreen||root.webkitRequestFullscreen;
    if(!enter){showFullscreenNotice();return;}
    await enter.call(root);
   }
   syncFullscreen();
  }catch{showFullscreenNotice();}
 });
 document.addEventListener('fullscreenchange',syncFullscreen);
 document.addEventListener('webkitfullscreenchange',syncFullscreen);
 function orientation(){drag=null;last=0;bank=0;$('rotate').hidden=!portrait.matches;$('match').hidden=portrait.matches;}portrait.addEventListener('change',orientation);
 function frame(now){if(portrait.matches){last=0;bank=0;requestAnimationFrame(frame);return;}bank+=last?Math.min(75,now-last):0;last=now;while(bank>=1000/60){update();bank-=1000/60;}draw();requestAnimationFrame(frame);}reset();orientation();requestAnimationFrame(frame);
})();
