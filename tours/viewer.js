import {pickLink,connectionStyle,CONNECTION_ICONS,clamp,wrap} from './core.js?v=20261229-smooth';
export class TourViewer {
  constructor(container,property,assetUrl,{scene,editing=false,onScene=()=>{},onPoint=()=>{},onMiss=()=>{},onError=()=>{},onConnectionSelect=()=>{},onConnectionMove=()=>{}}={}) {
    if(typeof container==='string')container=document.getElementById(container);
    Object.assign(this,{property,container,editing,onScene,onPoint,onMiss,onConnectionSelect,onConnectionMove});
    this.urls=assetUrl;this.placing=false;this.loading=true;this.scene=scene||property.firstScene;this.selection=null;this.markerDrag=null;this.viewAspect=this.aspect();container.classList.remove('tour-ready');
    this.abort=new AbortController();const scenes={};for(const s of property.scenes)scenes[s.id]=this.config(s);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.viewer=pannellum.viewer(container,{default:{firstScene:this.scene,autoLoad:true,showControls:false,showFullscreenCtrl:false,showZoomCtrl:false,sceneFadeDuration:reduced?1:Math.max(1,property.fade),escapeHTML:true,mouseZoom:true,keyboardZoom:true,friction:0.2},scenes});
    this.viewer.on('scenechange',id=>{const previous=this.current();if(previous)this.container.querySelectorAll('.pnlm-fade-img').forEach(n=>n.style.filter=`brightness(${previous.brightness}%) contrast(${previous.contrast}%)`);this.scene=id;this.selection=null;this.loading=true;this.applyFilter();this.onScene(id);});
    this.viewer.on('load',()=>{this.loading=false;this.container.classList.add('tour-ready');this.container.setAttribute('aria-busy','false');this.viewer.setHfovBounds([this.displayHfov(30),this.displayHfov(120)]);this.viewer.setHfov(this.displayHfov(this.current().hfov),false);this.applyFilter();this.preloadNext();});
    this.viewer.on('error',message=>{this.loading=false;this.container.setAttribute('aria-busy','false');onError(message);});
    this.resizeObserver=new ResizeObserver(()=>{const aspect=this.aspect();if(Math.abs(aspect-this.viewAspect)<.001)return;const hfov=this.canonicalHfov(this.viewer.getHfov());this.viewAspect=aspect;this.viewer.resize();this.viewer.setHfovBounds([this.displayHfov(30),this.displayHfov(120)]);this.viewer.setHfov(this.displayHfov(hfov),false);});this.resizeObserver.observe(container);
    this.down=null;this.maxMove=0;this.multitouch=false;const options={capture:true,signal:this.abort.signal};
    container.addEventListener('pointerdown',e=>{if(e.button!==0 || e.target.closest('button,.pnlm-hotspot-base,.pnlm-controls'))return;if(!e.isPrimary){this.multitouch=true;return;}this.multitouch=false;this.down={x:e.clientX,y:e.clientY,time:performance.now(),id:e.pointerId};this.maxMove=0;},options);
    container.addEventListener('pointermove',e=>{if(this.down&&e.pointerId===this.down.id)this.maxMove=Math.max(this.maxMove,Math.hypot(e.clientX-this.down.x,e.clientY-this.down.y));},options);
    container.addEventListener('pointercancel',()=>{this.down=null;},options);
    container.addEventListener('pointerup',e=>{const d=this.down;if(!d||d.id!==e.pointerId)return;this.down=null;if(this.multitouch||Math.max(this.maxMove,Math.hypot(e.clientX-d.x,e.clientY-d.y))>8||performance.now()-d.time>650||this.loading||e.target.closest('button,.pnlm-hotspot-base,.pnlm-controls'))return;const point=this.coords(e);if(this.placing){this.onPoint(point);return;}const link=pickLink(this.current().links,point,this.property.radius);if(link)this.go(link.target);else this.onMiss();},options);
  }
  coords(e){const rect=this.container.getBoundingClientRect();const [pitch,yaw]=this.viewer.mouseEventToCoords({clientX:clamp(e.clientX,rect.left,rect.right),clientY:clamp(e.clientY,rect.top,rect.bottom)});return {pitch:clamp(pitch,-89,89),yaw:wrap(yaw)};}
  aspect(){return Math.min(1,this.container.clientWidth/Math.max(1,this.container.clientHeight));}
  displayHfov(hfov){return 2*Math.atan(Math.tan(hfov*Math.PI/360)*this.viewAspect)*180/Math.PI;}
  canonicalHfov(hfov){return clamp(2*Math.atan(Math.tan(hfov*Math.PI/360)/this.viewAspect)*180/Math.PI,30,120);}
  setView(view,duration=false){this.viewer.lookAt(view.pitch,view.yaw,this.displayHfov(view.hfov),duration);}
  config(s){return {type:'equirectangular',panorama:this.urls(s.asset),yaw:s.yaw,pitch:s.pitch,hfov:this.displayHfov(s.hfov),minHfov:this.displayHfov(30),maxHfov:this.displayHfov(120),horizonRoll:s.roll,horizonPitch:s.horizonPitch,hotSpots:this.hotspots(s)};}
  hotspots(s){return (this.editing||this.property.showMarkers)?s.links.map((link,index)=>({id:`link-${index}`,pitch:link.pitch,yaw:link.yaw,type:'info',cssClass:'doorway',createTooltipFunc:node=>this.makeMarker(node,link,index),clickHandlerFunc:()=>{if(!this.editing)this.go(link.target);}})):[];}
  makeMarker(node,link,index){
    const style=connectionStyle(link);const name=this.property.scenes.find(x=>x.id===link.target)?.name||'Next room';
    node.dataset.linkIndex=index;node.dataset.surface=style.surface;node.dataset.transparent=String(style.transparent);node.classList.toggle('editable-marker',this.editing);node.classList.toggle('selected-marker',this.selection===index);
    node.style.setProperty('--marker-size',style.size+'px');node.style.setProperty('--marker-rotation',style.rotation+'deg');node.setAttribute('role','button');node.setAttribute('tabindex','0');node.setAttribute('aria-label',this.editing?`Edit connection to ${name}`:`Go to ${name}`);
    const face=document.createElement('span');face.className='doorway-face';const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',CONNECTION_ICONS[style.icon].path);svg.append(path);face.append(svg);
    node.append(face);
    if(this.editing)node.title='Drag this marker to move it. Select it to change its icon, wall/floor style, size or rotation. Arrow keys move it; Shift + arrow moves faster.';
    node.addEventListener('keydown',e=>{
      if(this.editing&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.stopPropagation();const step=e.shiftKey?5:1;this.select(index);this.moveConnection(index,{yaw:wrap(link.yaw+(e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0)),pitch:clamp(link.pitch+(e.key==='ArrowUp'?step:e.key==='ArrowDown'?-step:0),-89,89)},true);}
      else if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();if(this.editing)this.select(index);else this.go(link.target);}
      else if(e.key==='Escape'&&this.markerDrag){e.preventDefault();this.finishDrag(true);}
    });
    if(!this.editing)return;
    node.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();this.select(index);},true);
    node.addEventListener('mousedown',e=>e.stopPropagation());node.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
    node.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary||this.loading)return;e.preventDefault();e.stopPropagation();this.down=null;node.focus({preventScroll:true});this.select(index);const rect=node.getBoundingClientRect();this.markerDrag={node,index,pointerId:e.pointerId,origin:{pitch:link.pitch,yaw:link.yaw},start:{x:e.clientX,y:e.clientY},grabX:e.clientX-rect.left-rect.width/2,grabY:e.clientY-rect.top-rect.height/2,moved:false,frame:null,latest:null};node.setPointerCapture(e.pointerId);node.classList.add('dragging-marker');this.viewer.stopMovement();});
    node.addEventListener('pointermove',e=>{const d=this.markerDrag;if(!d||d.node!==node||d.pointerId!==e.pointerId)return;e.preventDefault();e.stopPropagation();if(Math.hypot(e.clientX-d.start.x,e.clientY-d.start.y)>3)d.moved=true;d.latest={clientX:e.clientX-d.grabX,clientY:e.clientY-d.grabY};if(d.moved&&!d.frame)d.frame=requestAnimationFrame(()=>{d.frame=null;if(this.markerDrag===d)this.flushMarkerDrag(d);});});
    node.addEventListener('pointerup',e=>{const d=this.markerDrag;if(!d||d.pointerId!==e.pointerId)return;e.preventDefault();e.stopPropagation();d.latest={clientX:e.clientX-d.grabX,clientY:e.clientY-d.grabY};this.finishDrag(false);});
    node.addEventListener('pointercancel',()=>this.finishDrag(true));
    node.addEventListener('lostpointercapture',()=>{if(this.markerDrag?.node===node)this.finishDrag(true);});
  }
  select(index){if(this.selection===index)return;this.selection=index;this.container.querySelectorAll('.doorway').forEach(n=>n.classList.toggle('selected-marker',Number(n.dataset.linkIndex)===index));this.onConnectionSelect(index);}
  flushMarkerDrag(d){if(d.moved&&d.latest)this.moveConnection(d.index,this.coords(d.latest),false);}
  moveConnection(index,point,finished=false){const link=this.current().links[index];if(!link)return;link.pitch=clamp(point.pitch,-89,89);link.yaw=wrap(point.yaw);const hotspot=this.viewer.getConfig().hotSpots?.find(h=>h.id===`link-${index}`);if(hotspot){hotspot.pitch=link.pitch;hotspot.yaw=link.yaw;this.viewer.setUpdate(false);}this.onConnectionMove(index,{pitch:link.pitch,yaw:link.yaw},finished);}
  finishDrag(cancelled){const d=this.markerDrag;if(!d)return;if(d.frame)cancelAnimationFrame(d.frame);if(!cancelled)this.flushMarkerDrag(d);this.markerDrag=null;d.node.classList.remove('dragging-marker');if(d.node.hasPointerCapture(d.pointerId))d.node.releasePointerCapture(d.pointerId);if(cancelled)this.moveConnection(d.index,d.origin,true);else if(d.moved){const l=this.current().links[d.index];this.onConnectionMove(d.index,{pitch:l.pitch,yaw:l.yaw},true);}}
  refreshConnections(){this.finishDrag(false);for(const hotspot of [...(this.viewer.getConfig().hotSpots||[])])this.viewer.removeHotSpot(hotspot.id,this.scene);for(const hotspot of this.hotspots(this.current()))this.viewer.addHotSpot(hotspot,this.scene);}
  current(){return this.property.scenes.find(s=>s.id===this.scene);}
  go(id){if(this.loading||this.placing||this.markerDrag||id===this.scene)return;const s=this.property.scenes.find(x=>x.id===id);if(s){this.loading=true;this.container.setAttribute('aria-busy','true');this.viewer.loadScene(id,s.pitch,s.yaw,this.displayHfov(s.hfov));}}
  reset(){this.setView(this.current(),400);}
  preloadNext(){const s=this.current(),index=this.property.scenes.indexOf(s),id=s.links[0]?.target||this.property.scenes[index+1]?.id,next=this.property.scenes.find(scene=>scene.id===id);if(!next||this.prefetch?.asset===next.asset)return;const image=new Image();image.decoding='async';image.fetchPriority='low';image.src=this.urls(next.asset);this.prefetch={asset:next.asset,image};}
  applyFilter(){const s=this.current();if(!s)return;const filter=s.brightness===100&&s.contrast===100?'none':`brightness(${s.brightness}%) contrast(${s.contrast}%)`;this.container.querySelectorAll('.pnlm-render-container canvas').forEach(node=>{if(node.style.filter!==filter)node.style.filter=filter;});}
  getView(){return {yaw:this.viewer.getYaw(),pitch:this.viewer.getPitch(),hfov:this.canonicalHfov(this.viewer.getHfov())};}
  adjust(){const s=this.current();this.viewer.setHorizonRoll(s.roll);this.viewer.setHorizonPitch(s.horizonPitch);this.applyFilter();}
  fullscreen(){this.viewer.toggleFullscreen();}
  destroy(){this.finishDrag(false);this.prefetch=null;this.resizeObserver.disconnect();this.abort.abort();this.viewer.destroy();}
}
