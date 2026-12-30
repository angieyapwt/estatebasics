export const SCHEMA = 1;
export const DEFAULT_MUSIC='assets/tour-background.mp3';
export const cleanRoomLabel=name=>String(name).trim().replace(/(?:\.(?:jpe?g|png|webp|avif|heic|heif|jfif|bmp|tiff?|gif|svg))+$/i,'').trim();
export const uid = (prefix='') => prefix + crypto.randomUUID();
export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, Number(n) || 0));
export const wrap = n => ((n + 180) % 360 + 360) % 360 - 180;
export const CONNECTION_ICONS={arrow:{label:'Arrow',path:'M12 21V3m-7 7 7-7 7 7'},chevron:{label:'Chevron',path:'m5 15 7-7 7 7m-14 5 7-7 7 7'},door:{label:'Doorway',path:'M4 21V3h16v18M8 21V6l9-2v17M13 13h1'},pin:{label:'Location pin',path:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM9 10a3 3 0 1 0 6 0 3 3 0 0 0-6 0'},steps:{label:'Footsteps',path:'M5 11c-4-3-2-9 1-9s5 5 3 8Zm-1 3 4-1 1 5-4 1Zm11-3c-2-3 0-8 3-7s4 7 0 9Zm0 3 4 1-1 5-4-1Z'},ring:{label:'Circle',path:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'}};
export function connectionStyle(link){return {icon:Object.hasOwn(CONNECTION_ICONS,link.icon)?link.icon:'ring',surface:link.surface==='wall'?'wall':'floor',size:clamp(link.size??40,24,72),rotation:clamp(link.rotation??0,-180,180),transparent:link.transparent!==false};}
export function reorderScene(property,sourceId,targetId,after=false){
  const source=property.scenes.findIndex(s=>s.id===sourceId),target=property.scenes.findIndex(s=>s.id===targetId);
  if(source<0||target<0||source===target)return false;
  const [photo]=property.scenes.splice(source,1);const position=property.scenes.findIndex(s=>s.id===targetId)+(after?1:0);property.scenes.splice(position,0,photo);property.firstScene=property.scenes[0].id;return true;
}
export function angularDistance(a, b) {
  const rad = Math.PI / 180;
  const cos = Math.sin(a.pitch*rad)*Math.sin(b.pitch*rad) + Math.cos(a.pitch*rad)*Math.cos(b.pitch*rad)*Math.cos(wrap(a.yaw-b.yaw)*rad);
  return Math.acos(clamp(cos,-1,1))/rad;
}
export function pickLink(links, point, tolerance=60) {
  if (point.pitch > 65) return null;
  return links.map(link=>({link,distance:angularDistance(link,point)})).filter(x=>x.distance<=tolerance).sort((a,b)=>a.distance-b.distance)[0]?.link || null;
}
export const COLOUR_KEYS=['brightness','contrast','saturation','hue'];
export function colourSettings(scene){return{brightness:scene.brightness??100,contrast:scene.contrast??100,saturation:scene.saturation??100,hue:scene.hue??0};}
export function photoFilter(scene){const s=colourSettings(scene);return s.brightness===100&&s.contrast===100&&s.saturation===100&&s.hue===0?'none':`brightness(${s.brightness}%) contrast(${s.contrast}%) saturate(${s.saturation}%) hue-rotate(${s.hue}deg)`;}
export function backupAssetKeys(p){return [...new Set([...assetKeys(p),...p.scenes.map(s=>s.originalAsset).filter(Boolean)])];}
export function publicProperty(p){const copy=structuredClone(p);delete copy.publication;for(const scene of copy.scenes)delete scene.originalAsset;return copy;}
export function newProperty(title) {
  return {version:SCHEMA,id:uid('t-'),title,updatedAt:Date.now(),firstScene:null,scenes:[],fade:700,radius:60,showMarkers:true,showLogo:true,wideViewDefaults:1,volume:0.25,logo:null,music:null,musicEnabled:true};
}
export function newScene(name,asset,width,height) {
  return {id:uid('s-'),name,asset,width,height,yaw:0,pitch:0,hfov:120,brightness:100,contrast:100,saturation:100,hue:0,roll:0,horizonPitch:0,links:[]};
}
export function assetKeys(p) { return [...new Set([...p.scenes.map(s=>s.asset),p.logo,p.music].filter(Boolean))]; }
export const validAsset = s => typeof s==='string' && /^[a-zA-Z0-9-]+\.(jpg|png|webp|mp3|ogg|wav|m4a|svg)$/.test(s);
function num(x,lo,hi) {return typeof x==='number' && Number.isFinite(x) && x>=lo && x<=hi;}
export function validateProperty(p) {
  if(!p || p.version!==SCHEMA || !/^t-[a-zA-Z0-9-]{1,75}$/.test(p.id) || typeof p.title!=='string' || p.title.length>120 || !Array.isArray(p.scenes) || p.scenes.length>250) throw Error('This is not a supported Estate Basics tour.');
  if(!num(p.fade,0,3000)||!num(p.radius,10,90)||!num(p.volume,0,1)||typeof p.showMarkers!=='boolean') throw Error('Invalid tour settings.');
  if(p.musicEnabled!==undefined&&typeof p.musicEnabled!=='boolean')throw Error('Invalid music setting.');
  if(p.showLogo!==undefined&&typeof p.showLogo!=='boolean')throw Error('Invalid logo visibility.');
  const ids=new Set(p.scenes.map(s=>s.id));
  if(ids.size!==p.scenes.length || (p.scenes.length && !ids.has(p.firstScene))) throw Error('Invalid tour entrance or duplicate photo IDs.');
  for(const s of p.scenes) {
    if(!/^s-[a-zA-Z0-9-]{1,75}$/.test(s.id)||typeof s.name!=='string'||s.name.length>100||!validAsset(s.asset)||!num(s.yaw,-360,360)||!num(s.pitch,-90,90)||!num(s.hfov,30,120)||!num(s.brightness,60,150)||!num(s.contrast,60,150)||!num(s.roll,-45,45)||!num(s.horizonPitch,-45,45)||!Array.isArray(s.links)||s.links.length>250) throw Error('Invalid photo settings.');
    if((s.saturation!==undefined&&!num(s.saturation,0,200))||(s.hue!==undefined&&!num(s.hue,-180,180))||(s.originalAsset!==undefined&&!validAsset(s.originalAsset)))throw Error('Invalid colour or original-photo settings.');
    for(const l of s.links) {
      if(!ids.has(l.target)||l.target===s.id||!num(l.yaw,-360,360)||!num(l.pitch,-90,90)) throw Error('A connection points to a missing photo.');
      if((l.icon!==undefined&&!Object.hasOwn(CONNECTION_ICONS,l.icon))||(l.surface!==undefined&&!['wall','floor'].includes(l.surface))||(l.size!==undefined&&!num(l.size,24,72))||(l.rotation!==undefined&&!num(l.rotation,-180,180))||(l.transparent!==undefined&&typeof l.transparent!=='boolean'))throw Error('Invalid connection appearance.');
    }
  }
  if((p.logo&&!validAsset(p.logo))||(p.music&&!validAsset(p.music))) throw Error('Invalid media filename.');
  return p;
}
export function getShare(base,id) {
  const url=new URL(base);
  if(!['https:','http:'].includes(url.protocol)) throw Error('Enter a full https:// website address.');
  url.search='';url.hash='';if(!url.pathname.endsWith('/'))url.pathname+='/';
  const tour=new URL('tour.html',url);tour.searchParams.set('tour',id);
  const escaped=tour.href.replaceAll('&','&amp;').replaceAll('"','&quot;');
  return {link:tour.href,embed:`<iframe src="${escaped}" title="360-degree property tour" width="100%" height="600" style="border:0;border-radius:12px" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe>`,button:`<a href="${escaped}" target="_blank" rel="noopener">Take a 360° tour</a>`};
}
