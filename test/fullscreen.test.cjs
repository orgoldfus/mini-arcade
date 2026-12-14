const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const script=fs.readFileSync(require.resolve('../games/splat-valley/game.js'),'utf-8');
function mount(support){
 const nodes=new Map(),get=id=>{
  if(!nodes.has(id))nodes.set(id,{attrs:{},handlers:{},hidden:true,setAttribute(name,value){this.attrs[name]=value;},
    getContext:()=>({}),focus(){},addEventListener(name,fn){this.handlers[name]=fn;}});
  return nodes.get(id);
 };
 const orientation={matches:false,addEventListener(){}}, handlers={};
 const document={getElementById:get,createElement:()=>get('offscreen'),documentElement:{},addEventListener:(name,fn)=>handlers[name]=fn};
 if(support==='standard'||support==='denied'){
  document.documentElement.requestFullscreen=async function(){assert.equal(this,document.documentElement);if(support==='denied')throw new Error('denied');document.fullscreenElement=this;handlers.fullscreenchange();};
  document.exitFullscreen=async function(){assert.equal(this,document);document.fullscreenElement=null;handlers.fullscreenchange();};
 }
 vm.runInNewContext(script,{window:{SplatEngine:require('../games/splat-valley/engine.js')},document,matchMedia:()=>orientation,ResizeObserver:class{observe(){}},requestAnimationFrame:()=>0,setTimeout:()=>0,clearTimeout(){}});
 return {document,button:get('fullscreen'),notice:get('screenNotice'),handlers};
}
test('fullscreen button enters and exits, including external exit',async()=>{
 const {document,button,notice,handlers}=mount('standard');
 await button.handlers.click();assert.equal(document.fullscreenElement,document.documentElement);assert.equal(button.attrs['aria-pressed'],'true');assert.equal(button.attrs['aria-label'],'Exit fullscreen');
 await button.handlers.click();assert.equal(document.fullscreenElement,null);assert.equal(button.attrs['aria-pressed'],'false');
 await button.handlers.click();document.fullscreenElement=null;handlers.fullscreenchange();assert.equal(button.attrs['aria-label'],'Enter fullscreen');assert.ok(notice.hidden);
});
test('missing or denied fullscreen leaves the game in place and explains the fallback',async()=>{
 for(const mode of ['missing','denied']){
  const {button,notice}=mount(mode);await button.handlers.click();assert.equal(notice.hidden,false);assert.match(notice.textContent,/Try opening the game in your browser/);
 }
});
