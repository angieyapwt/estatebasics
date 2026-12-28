import {newProperty,newScene,uid,assetKeys,getShare,wrap,clamp} from './core.js';
import * as store from './store.js';
import {TourViewer} from './viewer.js';
import {exportWebsite,exportBackup,importBackup} from './export.js';
import {createDemo} from './demo.js';
const $=id=>document.getElementById(id);
let properties=[],property=null,sceneId=null,tour=null,preview=false,placementTarget=null,saveTimer=null,saveQueue=Promise.resolve(),toastTimer,urls=new Map(),persistAsked=false;
const scene=()=>property?.scenes.find(s=>s.id===sceneId);
function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,5000);}
function progress(message){$('busy-message').textContent=message;}
async function busy(message,fn){$('busy').hidden=false;progress(message);try{return await fn();}catch(e){console.error(e);toast(e.message||'Something went wrong.');return null;}finally{$('busy').hidden=true;}}
function safe(fn){return async(...args)=>{try{await fn(...args);}catch(e){console.error(e);toast(e.message||'Something went wrong.');}};}
function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
async function assetUrl(key){if(!urls.has(key)){const blob=await store.getAsset(key);if(!blob)throw Error('A photo is missing. Restore your backup or import it again.');urls.set(key,URL.createObjectURL(blob));}return urls.get(key);}
function releaseUrls(){for(const url of urls.values())URL.revokeObjectURL(url);urls.clear();}
function queueSave(){if(!property)return;property.updatedAt=Date.now();$('save-status').textContent='Saving…';clearTimeout(saveTimer);saveTimer=setTimeout(()=>{saveTimer=null;void commit().catch(e=>{console.error(e);toast('Could not save. Download a backup before closing.');});},350);}
async function commit(){clearTimeout(saveTimer);saveTimer=null;if(!property)return;const snapshot=structuredClone(property);saveQueue=saveQueue.catch(()=>{}).then(()=>store.saveProperty(snapshot));try{await saveQueue;$('save-status').textContent='Saved on this device';}catch(e){$('save-status').textContent='Save failed · back up now';throw e;}}
async function refreshLibrary(){properties=(await store.listProperties()).sort((a,b)=>b.updatedAt-a.updatedAt);$('property-count').textContent=`(${properties.length})`;$('property-grid').replaceChildren();
  for(const p of properties){const card=node('article','property-card');const cover=node('div','property-cover');if(p.scenes.length){const image=node('img');image.src=await assetUrl(p.scenes.find(s=>s.id===p.firstScene)?.asset||p.scenes[0].asset);image.alt='';cover.append(image);}cover.append(node('span','badge',p.sample?'ILLUSTRATED SAMPLE':'360° PROPERTY TOUR'));const body=node('div','property-card-body');body.append(node('h3','',p.title),node('p','',`${p.scenes.length} photos · ${new Date(p.updatedAt).toLocaleDateString()}`));const actions=node('div','actions');const open=node('button','primary','Open studio →');open.onclick=safe(()=>openProperty(p.id));const del=node('button','quiet danger','Delete');del.onclick=safe(async()=>{if(!confirm(`Delete “${p.title}” from this browser? Published copies are unaffected. Download a backup first if you want to keep it.`))return;await store.deleteProperty(p.id);const remaining=await store.listProperties();const used=new Set(remaining.flatMap(assetKeys));await store.deleteAssets(assetKeys(p).filter(k=>!used.has(k)));await refreshLibrary();});actions.append(open,del);body.append(actions);card.append(cover,body);$('property-grid').append(card);}
  if(!properties.length){const empty=node('div','empty-library');empty.append(node('h2','','Your first property belongs here.'),node('p','','Start with your photos, or use the practice tour below. No account or subscription needed.'));$('property-grid').append(empty);}
}
async function openProperty(id){if(property)await commit();tour?.destroy();tour=null;releaseUrls();property=structuredClone((await store.listProperties()).find(p=>p.id===id));if(!property)throw Error('Property not found.');sceneId=property.firstScene||property.scenes[0]?.id;preview=false;placementTarget=null;document.body.classList.remove('previewing');$('preview').textContent='Preview tour';$('mode-label').textContent='EDITING';$('library').hidden=true;$('editor').hidden=false;$('property-title').value=property.title;$('tour-id').textContent=property.id;await renderScenes();await renderViewer();renderInspector();if(!persistAsked){persistAsked=true;navigator.storage?.persist?.().catch(()=>{});}}
async function renderScenes(){const list=$('scene-list');list.replaceChildren();$('scene-count').textContent=property.scenes.length;for(const s of property.scenes){const button=node('button','scene-item'+(s.id===sceneId?' active':''));const image=node('img');image.src=await assetUrl(s.asset);image.alt='';const name=node('span','',s.name);name.append(node('small','',s.id===property.firstScene?'Tour entrance':`${s.links.length} connections`));button.append(image,name);button.onclick=safe(async()=>{if(tour&&!tour.loading){cancelPlacement();tour.go(s.id);}else if(!tour){sceneId=s.id;await renderViewer();renderInspector();}});list.append(button);}}
async function renderViewer(preserve){tour?.destroy();tour=null;$('empty-view').hidden=!!property.scenes.length;if(!property.scenes.length){$('scene-label').textContent='Your tour starts here';return;}
  for(const key of assetKeys(property))await assetUrl(key);
  tour=new TourViewer('panorama',property,key=>urls.get(key),{scene:sceneId,editing:!preview,onScene:id=>{sceneId=id;renderInspector();void renderScenes();$('scene-label').textContent=scene().name;},onPoint:point=>{if(!placementTarget)return;const s=scene();s.links.push({target:placementTarget,pitch:point.pitch,yaw:wrap(point.yaw)});cancelPlacement();queueSave();void renderViewer(tour.getView()).then(()=>{renderInspector();void renderScenes();});toast('Connection added. Add a return connection from the other photo too.');},onMiss:()=>toast('No connected room in that direction. Try a doorway or choose a room.'),onError:message=>toast(String(message))});
  $('scene-label').textContent=scene().name;if(preserve)tour.viewer.on('load',()=>tour.viewer.lookAt(preserve.pitch,preserve.yaw,preserve.hfov,false));
}
function renderInspector(){const s=scene();$('scene-controls').hidden=!s;$('inspector-empty').hidden=!!s;if(!s)return;$('scene-name').value=s.name;$('view-values').textContent=`Direction ${s.yaw.toFixed(1)}° · Pitch ${s.pitch.toFixed(1)}° · Zoom ${s.hfov.toFixed(0)}°`;$('make-first').textContent=s.id===property.firstScene?'✓ This is the tour entrance':'Set as tour entrance';
  for(const [id,key,suffix] of [['brightness','brightness','%'],['contrast','contrast','%'],['roll','roll','°'],['horizon-pitch','horizonPitch','°']]){$(id).value=s[key];$(id+'-value').value=s[key]+suffix;}
  $('link-target').replaceChildren();for(const other of property.scenes.filter(x=>x.id!==s.id)){const option=node('option','',other.name);option.value=other.id;$('link-target').append(option);}$('add-link').disabled=property.scenes.length<2;
  $('connections').replaceChildren();for(const [index,link]of s.links.entries()){const row=node('div','connection');row.append(node('span','',property.scenes.find(x=>x.id===link.target)?.name||'Missing room'));const remove=node('button','quiet','×');remove.setAttribute('aria-label','Remove connection');remove.onclick=safe(async()=>{const view=tour.getView();s.links.splice(index,1);queueSave();await renderViewer(view);renderInspector();await renderScenes();});row.append(remove);$('connections').append(row);}
}
function cancelPlacement(){placementTarget=null;if(tour)tour.placing=false;$('placing-banner').hidden=true;$('viewer-wrap').classList.remove('placing');}
async function importPhotos(files){if(!files.length||!property)return;await commit();const max=Number($('import-resolution').value);const failures=[];
  await busy('Preparing your panoramas…',async()=>{for(const [i,file]of [...files].entries()){
    progress(`Optimising photo ${i+1} of ${files.length}…`);
    try{if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Choose JPG, PNG or WebP.');const bitmap=await createImageBitmap(file);try{if(Math.abs(bitmap.width/bitmap.height-2)>0.06)throw Error('A full stitched panorama should be 2:1, such as 8000 × 4000.');const width=Math.min(max,bitmap.width);const height=Math.round(width/2);const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;canvas.getContext('2d').drawImage(bitmap,0,0,width,height);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.91));if(!blob)throw Error('Could not process this image.');const key=uid('photo-')+'.jpg';await store.putAsset(key,blob);const s=newScene(file.name.replace(/\.[^.]+$/,'').slice(0,100),key,width,height);property.scenes.push(s);if(!property.firstScene){property.firstScene=s.id;sceneId=s.id;}}finally{bitmap.close();}}catch(e){failures.push(`${file.name}: ${e.message}`);}
  }await commit();await renderScenes();await renderViewer();renderInspector();});
  if(failures.length)alert('Some photos could not be added:\n\n'+failures.join('\n\n'));else toast('Photos added. Choose a starting view for each room.');
}
function shareUpdate(){try{const {link,embed}=getShare($('base-url').value,property.id);$('public-link').value=link;$('embed-code').value=embed;}catch{$('public-link').value='Enter your published website address above.';$('embed-code').value='';}}
async function copy(id){const value=$(id).value;if(!value||value.startsWith('Enter '))return;try{await navigator.clipboard.writeText(value);toast('Copied.');}catch{$(id).focus();$(id).select();toast('Press Ctrl+C to copy the selected text.');}}
async function importMedia(file,kind){if(!file)return;if(file.size>25*1024*1024)throw Error('Choose a file under 25 MiB for the free host.');let ext;
  if(kind==='logo'){if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Use a PNG, JPG or WebP logo.');ext={'image/png':'png','image/jpeg':'jpg','image/webp':'webp'}[file.type];const img=await createImageBitmap(file);img.close();}
  else {ext={'audio/mpeg':'mp3','audio/ogg':'ogg','audio/wav':'wav','audio/x-wav':'wav','audio/mp4':'m4a'}[file.type];if(!ext)throw Error('Use MP3, OGG, WAV or M4A audio.');}
  const key=uid(kind+'-')+'.'+ext;await store.putAsset(key,file);property[kind]=key;queueSave();toast(kind==='logo'?'Your custom logo is ready for preview and export.':'Music added. Visitors choose when to play it.');
}
async function showPreview(){if(!property.scenes.length){toast('Add some photos first.');return;}cancelPlacement();await commit();$('visitor-frame').src=`tour.html?preview=${encodeURIComponent(property.id)}`;$('visitor-dialog').showModal();}
// Save operations are queued so a slow disk cannot write an older snapshot over a newer edit.
$('new-property').onclick=()=>{$('new-name').value='';$('name-dialog').showModal();$('new-name').focus();};
$('name-dialog').addEventListener('close',safe(async()=>{if($('name-dialog').returnValue!=='create')return;const title=$('new-name').value.trim();if(!title)return;const p=newProperty(title);await store.saveProperty(p);await openProperty(p.id);}));
$('back').onclick=safe(async()=>{await commit();cancelPlacement();tour?.destroy();tour=null;property=null;sceneId=null;releaseUrls();document.body.classList.remove('previewing');$('editor').hidden=true;$('library').hidden=false;await refreshLibrary();});
$('property-title').oninput=()=>{property.title=$('property-title').value.slice(0,120);queueSave();};
$('scene-name').oninput=()=>{scene().name=$('scene-name').value.slice(0,100);$('scene-label').textContent=scene().name;queueSave();};
$('scene-name').onchange=safe(renderScenes);
$('add-photos').onclick=$('add-photos-empty').onclick=()=>$('photo-files').click();
$('photo-files').onchange=safe(async e=>{await importPhotos(e.target.files);e.target.value='';});
$('save-view').onclick=()=>{if(!tour||tour.loading)return;Object.assign(scene(),tour.getView());scene().yaw=wrap(scene().yaw);queueSave();renderInspector();toast('Starting view saved for this photo.');};
$('make-first').onclick=safe(async()=>{property.firstScene=sceneId;queueSave();renderInspector();await renderScenes();toast('Tour entrance updated.');});
for(const [id,key,suffix]of[['brightness','brightness','%'],['contrast','contrast','%'],['roll','roll','°'],['horizon-pitch','horizonPitch','°']])$(id).oninput=()=>{scene()[key]=Number($(id).value);$(id+'-value').value=$(id).value+suffix;tour?.adjust();queueSave();};
$('reset-adjustments').onclick=()=>{Object.assign(scene(),{brightness:100,contrast:100,roll:0,horizonPitch:0});tour.adjust();queueSave();renderInspector();};
$('add-link').onclick=()=>{if(!tour||tour.loading)return;placementTarget=$('link-target').value;if(!placementTarget)return;tour.placing=true;$('placing-banner').hidden=false;$('viewer-wrap').classList.add('placing');};
$('cancel-placement').onclick=cancelPlacement;
$('delete-scene').onclick=safe(async()=>{const s=scene();if(!confirm(`Remove “${s.name}” and its connections from this draft?`))return;property.scenes=property.scenes.filter(x=>x.id!==s.id);for(const other of property.scenes)other.links=other.links.filter(l=>l.target!==s.id);if(property.firstScene===s.id)property.firstScene=property.scenes[0]?.id||null;sceneId=property.firstScene;cancelPlacement();await commit();await renderScenes();await renderViewer();renderInspector();});
$('home-view').onclick=()=>tour?.reset();$('fullscreen').onclick=()=>tour?.fullscreen();$('preview').onclick=safe(showPreview);
$('close-visitor').onclick=()=>$('visitor-dialog').close();$('visitor-dialog').addEventListener('close',()=>{$('visitor-frame').src='about:blank';});
$('property-settings').onclick=()=>{$('transition').value=property.fade;$('radius').value=property.radius;$('radius-value').value=property.radius+'°';$('show-markers').checked=property.showMarkers;$('volume').value=property.volume;$('logo-file').value='';$('music-file').value='';$('settings-dialog').showModal();};
$('transition').onchange=()=>{property.fade=Number($('transition').value);queueSave();};
$('radius').oninput=()=>{property.radius=Number($('radius').value);$('radius-value').value=property.radius+'°';queueSave();};
$('show-markers').onchange=()=>{property.showMarkers=$('show-markers').checked;queueSave();};
$('volume').oninput=()=>{property.volume=Number($('volume').value);queueSave();};
$('logo-file').onchange=safe(e=>importMedia(e.target.files[0],'logo'));$('music-file').onchange=safe(e=>importMedia(e.target.files[0],'music'));
$('remove-logo').onclick=()=>{property.logo=null;queueSave();toast('Estate Basics wordmark selected.');};$('remove-music').onclick=()=>{property.music=null;queueSave();toast('Music removed.');};
$('settings-dialog').addEventListener('close',safe(async()=>{await commit();if(tour)await renderViewer(tour.getView());}));
$('help').onclick=()=>$('help-dialog').showModal();
$('demo').onclick=safe(async()=>{await busy('Preparing the practice tour…',async()=>{const p=await createDemo();await openProperty(p.id);});});
$('export-one').onclick=safe(async()=>{await commit();if(!property.scenes.length){toast('Add at least one panorama before exporting.');return;}await busy('Preparing your tour…',()=>exportWebsite([property],progress));});
$('export-all').onclick=safe(async()=>{await busy('Preparing your website…',async()=>{const all=(await store.listProperties()).filter(p=>p.scenes.length);await exportWebsite(all,progress);});});
$('backup').onclick=safe(async()=>{await busy('Preparing your backup…',async()=>exportBackup(await store.listProperties(),progress));});
$('restore').onclick=()=>$('backup-file').click();$('backup-file').onchange=safe(async e=>{const file=e.target.files[0];if(!file)return;await busy('Opening your backup…',async()=>{if(await importBackup(file,progress)){releaseUrls();await refreshLibrary();toast('Backup restored.');}});e.target.value='';});
$('share').onclick=()=>{$('base-url').value=localStorage.getItem('estatebasics-publish-base')||(location.hostname!=='localhost'&&location.hostname!=='127.0.0.1'?new URL('./',location.href).href:'');shareUpdate();$('share-dialog').showModal();};
$('base-url').oninput=()=>{localStorage.setItem('estatebasics-publish-base',$('base-url').value);shareUpdate();};$('copy-link').onclick=()=>copy('public-link');$('copy-embed').onclick=()=>copy('embed-code');
window.addEventListener('beforeunload',e=>{if(saveTimer){e.preventDefault();e.returnValue='';}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&property)void commit().catch(()=>{});});
if(location.protocol==='file:'){$('save-status').textContent='Open using START-TOUR.cmd';toast('Use START-TOUR.cmd or a hosted website to open the editor.');}else void refreshLibrary().catch(e=>{console.error(e);$('save-status').textContent='Browser storage unavailable';toast('This browser could not open local storage. Try a normal Chrome or Edge window.');});
