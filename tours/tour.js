import {validateProperty,assetKeys,cleanRoomLabel} from './core.js';
import {TourViewer} from './viewer.js';
const $=id=>document.getElementById(id);let tour,audio,urls=[],toastTimer;
function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,4000);}
function musicLabel(playing){const b=$('public-music');b.querySelector('.control-label').textContent=playing?'Pause music':'Play music';b.querySelector('.control-icon').textContent=playing?'Ⅱ':'♫';b.setAttribute('aria-label',playing?'Pause music':'Play music');b.setAttribute('aria-pressed',String(playing));b.title=playing?'Pause music':'Play music';}
function error(message){$('tour-error').hidden=false;$('tour-error').replaceChildren();const h=document.createElement('h2');h.textContent='This tour could not open.';const p=document.createElement('p');p.textContent=String(message);$('tour-error').append(h,p);$('title').textContent='Estate Basics';}
async function main(){const params=new URLSearchParams(location.search);const preview=params.get('preview');const id=preview||params.get('tour');if(!id||!/^t-[a-zA-Z0-9-]{1,75}$/.test(id))throw Error('Open a property’s full tour link, including its tour ID.');let property,assetUrl;
  if(preview){if(!['127.0.0.1','localhost'].includes(location.hostname))throw Error('Draft previews are available only in the private local editor. Open the public tour link to view a published property.');const {listProperties,getAsset}=await import('./store.js');property=(await listProperties()).find(p=>p.id===id);if(!property)throw Error('This draft is only available in the browser where you created it.');const map=new Map();for(const key of assetKeys(property)){const blob=await getAsset(key);if(!blob)throw Error('A draft photo is missing.');const url=URL.createObjectURL(blob);urls.push(url);map.set(key,url);}assetUrl=key=>map.get(key);}
  else {const path=`properties/${id}/`;const res=await fetch(path+'tour.json');if(!res.ok)throw Error('The tour files have not been published at this address. Open the private studio and publish this property first.');property=await res.json();assetUrl=key=>path+'assets/'+key;}
  validateProperty(property);for(const s of property.scenes)s.name=cleanRoomLabel(s.name)||'Room';if(!property.scenes.length)throw Error('There are no photos in this tour yet.');document.title=property.title+' · Estate Basics';$('title').textContent=property.title;
  $('logo').hidden=property.showLogo===false;$('logo').parentElement.classList.toggle('without-logo',property.showLogo===false);
  if(property.logo){$('logo').replaceChildren();const logo=document.createElement('img');logo.src=assetUrl(property.logo);logo.alt='Estate Basics';$('logo').append(logo);}
  const choose=id=>{for(const button of $('public-rooms').children)button.classList.toggle('active',button.dataset.scene===id);const index=property.scenes.findIndex(s=>s.id===id);$('room-label').textContent=(preview?'DRAFT PREVIEW · ':'')+property.scenes[index].name;$('public-previous').disabled=index===0;$('public-next').disabled=index===property.scenes.length-1;};
  for(const s of property.scenes){const button=document.createElement('button');button.textContent=s.name;button.dataset.scene=s.id;button.onclick=()=>tour.go(s.id);$('public-rooms').append(button);}
  tour=new TourViewer('panorama',property,assetUrl,{onScene:choose,onMiss:()=>toast('Try a connected doorway, or choose a room below.'),onError:error});choose(property.firstScene);
  $('public-home').onclick=()=>tour.reset();$('public-fullscreen').onclick=()=>tour.fullscreen();
  $('public-previous').onclick=()=>{const index=property.scenes.findIndex(s=>s.id===tour.scene);if(index>0)tour.go(property.scenes[index-1].id);};
  $('public-next').onclick=()=>{const index=property.scenes.findIndex(s=>s.id===tour.scene);if(index<property.scenes.length-1)tour.go(property.scenes[index+1].id);};
  if(property.music){audio=new Audio(assetUrl(property.music));audio.loop=true;audio.volume=property.volume;$('public-music').hidden=false;$('public-music').onclick=async()=>{if(audio.paused){try{await audio.play();musicLabel(true);}catch{toast('Music could not play. Check the uploaded audio file.');}}else{audio.pause();musicLabel(false);}};}
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&audio){audio.pause();musicLabel(false);}});
  window.addEventListener('pagehide',()=>{audio?.pause();for(const url of urls)URL.revokeObjectURL(url);},{once:true});
}
main().catch(e=>{console.error(e);error(e.message);});
