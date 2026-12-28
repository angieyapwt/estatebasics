import {pickLink} from './core.js';
export class TourViewer {
  constructor(container,property,assetUrl,{scene,editing=false,onScene=()=>{},onPoint=()=>{},onMiss=()=>{},onError=()=>{}}={}) {
    if(typeof container==='string')container=document.getElementById(container);
    this.property=property;this.container=container;this.editing=editing;this.onScene=onScene;this.onPoint=onPoint;this.onMiss=onMiss;this.urls=assetUrl;this.placing=false;this.loading=true;this.scene=scene||property.firstScene;
    const scenes={};for(const s of property.scenes)scenes[s.id]=this.config(s);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.viewer=pannellum.viewer(container,{default:{firstScene:this.scene,autoLoad:true,showControls:false,showFullscreenCtrl:false,showZoomCtrl:false,sceneFadeDuration:reduced?0:property.fade,escapeHTML:true,mouseZoom:true,keyboardZoom:true,friction:0.2},scenes});
    this.viewer.on('scenechange',id=>{this.scene=id;this.loading=true;this.applyFilter();this.onScene(id);});
    this.viewer.on('load',()=>{this.loading=false;this.applyFilter();});
    this.viewer.on('error',message=>{this.loading=false;onError(message);});
    this.down=null;this.maxMove=0;this.multitouch=false;this.abort=new AbortController();const options={capture:true,signal:this.abort.signal};
    container.addEventListener('pointerdown',e=>{if(e.button!==0 || e.target.closest('button,.pnlm-hotspot-base,.pnlm-controls'))return;if(!e.isPrimary){this.multitouch=true;return;}this.multitouch=false;this.down={x:e.clientX,y:e.clientY,time:performance.now(),id:e.pointerId};this.maxMove=0;},options);
    container.addEventListener('pointermove',e=>{if(this.down&&e.pointerId===this.down.id)this.maxMove=Math.max(this.maxMove,Math.hypot(e.clientX-this.down.x,e.clientY-this.down.y));},options);
    container.addEventListener('pointercancel',()=>{this.down=null;},options);
    container.addEventListener('pointerup',e=>{const d=this.down;if(!d||d.id!==e.pointerId)return;this.down=null;if(this.multitouch||Math.max(this.maxMove,Math.hypot(e.clientX-d.x,e.clientY-d.y))>8||performance.now()-d.time>650||this.loading||e.target.closest('button,.pnlm-hotspot-base,.pnlm-controls'))return;const [pitch,yaw]=this.viewer.mouseEventToCoords(e);if(this.placing){this.onPoint({pitch,yaw});return;}const source=this.current();const link=pickLink(source.links,{pitch,yaw},this.property.radius);if(link)this.go(link.target);else this.onMiss();},options);
  }
  config(s) {
    return {type:'equirectangular',panorama:this.urls(s.asset),yaw:s.yaw,pitch:s.pitch,hfov:s.hfov,minHfov:30,maxHfov:120,horizonRoll:s.roll,horizonPitch:s.horizonPitch,hotSpots:(this.editing||this.property.showMarkers)?s.links.map((l,i)=>({id:`link-${i}`,pitch:l.pitch,yaw:l.yaw,type:'info',cssClass:'doorway',createTooltipFunc:node=>{node.textContent='↑';node.setAttribute('role','button');node.setAttribute('tabindex','0');const name=this.property.scenes.find(x=>x.id===l.target)?.name||'Next room';node.setAttribute('aria-label',`Go to ${name}`);const label=document.createElement('span');label.className='doorway-label';label.textContent=name;node.append(label);node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();this.go(l.target);}});},clickHandlerFunc:()=>this.go(l.target)})):[]};
  }
  current(){return this.property.scenes.find(s=>s.id===this.scene);}
  go(id){if(this.loading||this.placing||id===this.scene)return;const s=this.property.scenes.find(x=>x.id===id);if(s){this.loading=true;this.viewer.loadScene(id,s.pitch,s.yaw,s.hfov);}}
  reset(){const s=this.current();this.viewer.lookAt(s.pitch,s.yaw,s.hfov,400);}
  applyFilter(){const s=this.current();if(!s)return;this.container.querySelectorAll('.pnlm-render-container').forEach(node=>node.style.filter=`brightness(${s.brightness}%) contrast(${s.contrast}%)`);}
  getView(){return {yaw:this.viewer.getYaw(),pitch:this.viewer.getPitch(),hfov:this.viewer.getHfov()};}
  adjust(){const s=this.current();this.viewer.setHorizonRoll(s.roll);this.viewer.setHorizonPitch(s.horizonPitch);this.applyFilter();}
  fullscreen(){this.viewer.toggleFullscreen();}
  destroy(){this.abort.abort();this.viewer.destroy();}
}
