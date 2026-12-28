export const SCHEMA = 1;
export const uid = (prefix='') => prefix + crypto.randomUUID();
export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, Number(n) || 0));
export const wrap = n => ((n + 180) % 360 + 360) % 360 - 180;
export function angularDistance(a, b) {
  const rad = Math.PI / 180;
  const cos = Math.sin(a.pitch*rad)*Math.sin(b.pitch*rad) + Math.cos(a.pitch*rad)*Math.cos(b.pitch*rad)*Math.cos(wrap(a.yaw-b.yaw)*rad);
  return Math.acos(clamp(cos,-1,1))/rad;
}
export function pickLink(links, point, tolerance=60) {
  if (point.pitch > 65) return null;
  return links.map(link=>({link,distance:angularDistance(link,point)})).filter(x=>x.distance<=tolerance).sort((a,b)=>a.distance-b.distance)[0]?.link || null;
}
export function newProperty(title) {
  return {version:SCHEMA,id:uid('t-'),title,updatedAt:Date.now(),firstScene:null,scenes:[],fade:700,radius:60,showMarkers:true,volume:0.25,logo:null,music:null};
}
export function newScene(name,asset,width,height) {
  return {id:uid('s-'),name,asset,width,height,yaw:0,pitch:0,hfov:95,brightness:100,contrast:100,roll:0,horizonPitch:0,links:[]};
}
export function assetKeys(p) { return [...new Set([...p.scenes.map(s=>s.asset),p.logo,p.music].filter(Boolean))]; }
export const validAsset = s => typeof s==='string' && /^[a-zA-Z0-9-]+\.(jpg|png|webp|mp3|ogg|wav|m4a|svg)$/.test(s);
function num(x,lo,hi) {return typeof x==='number' && Number.isFinite(x) && x>=lo && x<=hi;}
export function validateProperty(p) {
  if(!p || p.version!==SCHEMA || !/^t-[a-zA-Z0-9-]{1,75}$/.test(p.id) || typeof p.title!=='string' || p.title.length>120 || !Array.isArray(p.scenes) || p.scenes.length>250) throw Error('This is not a supported Estate Basics tour.');
  if(!num(p.fade,0,3000)||!num(p.radius,10,90)||!num(p.volume,0,1)||typeof p.showMarkers!=='boolean') throw Error('Invalid tour settings.');
  const ids=new Set(p.scenes.map(s=>s.id));
  if(ids.size!==p.scenes.length || (p.scenes.length && !ids.has(p.firstScene))) throw Error('Invalid tour entrance or duplicate photo IDs.');
  for(const s of p.scenes) {
    if(!/^s-[a-zA-Z0-9-]{1,75}$/.test(s.id)||typeof s.name!=='string'||s.name.length>100||!validAsset(s.asset)||!num(s.yaw,-360,360)||!num(s.pitch,-90,90)||!num(s.hfov,30,120)||!num(s.brightness,60,150)||!num(s.contrast,60,150)||!num(s.roll,-45,45)||!num(s.horizonPitch,-45,45)||!Array.isArray(s.links)||s.links.length>250) throw Error('Invalid photo settings.');
    for(const l of s.links) if(!ids.has(l.target)||l.target===s.id||!num(l.yaw,-360,360)||!num(l.pitch,-90,90)) throw Error('A connection points to a missing photo.');
  }
  if((p.logo&&!validAsset(p.logo))||(p.music&&!validAsset(p.music))) throw Error('Invalid media filename.');
  return p;
}
export function getShare(base,id) {
  const url=new URL(base);
  if(!['https:','http:'].includes(url.protocol)) throw Error('Enter a full https:// website address.');
  url.search='';url.hash='';if(!url.pathname.endsWith('/'))url.pathname+='/';
  const tour=new URL('tour.html',url);tour.searchParams.set('tour',id);
  return {link:tour.href,embed:`<iframe src="${tour.href.replaceAll('&','&amp;').replaceAll('"','&quot;')}" title="360-degree property tour" width="100%" height="600" style="border:0;border-radius:12px" allow="fullscreen" allowfullscreen loading="lazy"></iframe>`};
}
