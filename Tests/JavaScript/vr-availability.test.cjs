const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../../Resources/Public/JavaScript/vr-player.js'), 'utf8');
const settle = () => new Promise(resolve => setImmediate(resolve));
function node() {return {hidden:false,disabled:false,textContent:'VR starten',listeners:{},addEventListener(n,fn){this.listeners[n]=fn;},setAttribute(){}};}
function setup({xr, play, autoplay='1', muted='1'}={}) {
 const video=node(), start=node(), controls=node(), vr=node(), scene=node(), loader=node();
 let calls=0, enters=0;
 video.load=()=>{};video.pause=()=>{};video.play=()=>{calls++;return play?play(video,calls):Promise.resolve();};
 scene.enterVR=()=>{enters++;return Promise.resolve();};
 const map={'a-assets video, video':video,'.tp3-vr-video__start':start,'.tp3-vr-video__controls':controls,'[data-action="vr"]':vr,'a-scene':scene,'.tp3-vr-video__loader':loader};
 const root={dataset:{autoplay,muted,loop:'1'},classList:{add(){},remove(){}},querySelector:s=>map[s]||null,querySelectorAll:()=>[]};
 let init;vm.runInNewContext(source,{window:{addEventListener(n,fn){if(n==='load')init=fn;}},navigator:{xr},document:{querySelectorAll:()=>[root]},console});
 init();return {video,start,controls,vr,scene,get calls(){return calls;},get enters(){return enters;}};
}
(async()=>{
 let s=setup();await settle();assert.equal(s.calls,1);assert.equal(s.start.hidden,true);assert.equal(s.vr.hidden,true);
 s=setup({play:(v,n)=>n===1?Promise.reject(new Error('NotAllowed')):Promise.resolve(),muted:'0'});await settle();assert.equal(s.calls,2);assert.equal(s.video.muted,true);assert.equal(s.start.hidden,true);
 s=setup({play:()=>Promise.reject(new Error('NotAllowed'))});await settle();assert.equal(s.start.hidden,false);assert.equal(s.start.textContent,'Video starten');
 s=setup({autoplay:'0'});await settle();assert.equal(s.calls,0);assert.equal(s.start.hidden,false);
 s=setup({xr:{isSessionSupported:()=>Promise.resolve(false)}});await settle();assert.equal(s.vr.hidden,true);
 s.controls.listeners.click({target:{closest:()=>({getAttribute:()=> 'vr'})},preventDefault(){},stopPropagation(){}});assert.equal(s.enters,0);
 let change, supported=true;const xr={isSessionSupported:mode=>{assert.equal(mode,'immersive-vr');return Promise.resolve(supported);},addEventListener(n,fn){change=fn;}};
 s=setup({xr});await settle();assert.equal(s.vr.hidden,false);assert.equal(s.vr.disabled,false);
 s.controls.listeners.click({target:{closest:()=>({getAttribute:()=> 'vr'})},preventDefault(){},stopPropagation(){}});assert.equal(s.enters,1);
 supported=false;change();await settle();assert.equal(s.vr.hidden,true);assert.equal(s.vr.disabled,true);
 s=setup({xr:{isSessionSupported:()=>Promise.reject(new Error('SecurityError'))}});await settle();assert.equal(s.vr.hidden,true);
 console.log('PASS: autoplay, muted retry, blocked fallback, opt-out, XR unavailable/unsupported/supported/rejected, guarded entry and devicechange');
})().catch(error=>{console.error(error);process.exitCode=1;});
