import {assetKeys,validateProperty} from './core.js';
import {getAsset,importRecords,listProperties} from './store.js';
export const SITE_FILES=['index.html','tour.html','styles.css','connections.css','app.js','core.js','store.js','viewer.js','tour.js','export.js','demo.js','assets/favicon.svg','vendor/pannellum.js','vendor/pannellum.css','vendor/PANNELLUM-LICENSE.txt','vendor/jszip.min.js','vendor/JSZIP-LICENSE.txt','README.md','GETTING-STARTED.html','launch.py','START-TOUR.cmd','.nojekyll','demo/entrance.svg','demo/living.svg','demo/kitchen.svg'];
export function download(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
async function fileAt(path){const res=await fetch(path);if(!res.ok)throw Error(`Could not read ${path}. Open the studio using the launcher or its hosted address.`);return res.blob();}
export async function exportWebsite(properties,onProgress=()=>{}) {
  if(!properties.length)throw Error('Create a property first.');
  const zip=new JSZip();let i=0;
  for(const file of SITE_FILES){onProgress('Preparing the viewer…');zip.file(file,await fileAt(file));}
  for(const p of properties){validateProperty(p);zip.file(`properties/${p.id}/tour.json`,JSON.stringify(p,null,2));for(const key of assetKeys(p)){const blob=await getAsset(key);if(!blob)throw Error(`A photo is missing in ${p.title}. Restore a backup first.`);if(blob.size>25*1024*1024)throw Error('A media file exceeds the free host’s 25 MiB limit. Choose a smaller file.');zip.file(`properties/${p.id}/assets/${key}`,blob);onProgress(`Packing ${++i} media files…`);}}
  zip.file('TOUR-LINKS.txt',properties.map(p=>`${p.title}\ntour.html?tour=${p.id}\n`).join('\n'));
  onProgress('Creating your website ZIP…');download(await zip.generateAsync({type:'blob',compression:'STORE'}),'estatebasics-website.zip');
}
export async function exportBackup(properties,onProgress=()=>{}) {
  if(!properties.length)throw Error('There are no properties to back up yet.');
  const zip=new JSZip();const keys=[...new Set(properties.flatMap(assetKeys))];
  zip.file('estatebasics-backup.json',JSON.stringify({version:1,createdAt:new Date().toISOString(),properties},null,2));
  for(let i=0;i<keys.length;i++){onProgress(`Backing up media ${i+1} of ${keys.length}…`);const blob=await getAsset(keys[i]);if(!blob)throw Error('A media file is missing.');zip.file(`assets/${keys[i]}`,blob);}
  download(await zip.generateAsync({type:'blob',compression:'STORE'}),`estatebasics-backup-${new Date().toISOString().slice(0,10)}.zip`);
}
export async function importBackup(file,onProgress=()=>{}) {
  const zip=await JSZip.loadAsync(file);const manifest=zip.file('estatebasics-backup.json');if(!manifest)throw Error('Choose an Estate Basics backup ZIP, rather than a website export.');
  const data=JSON.parse(await manifest.async('string'));
  if(data.version!==1||!Array.isArray(data.properties)||data.properties.length>500)throw Error('Unsupported backup.');
  data.properties.forEach(validateProperty);
  if(new Set(data.properties.map(p=>p.id)).size!==data.properties.length)throw Error('Duplicate properties in backup.');
  const current=await listProperties();const overlap=data.properties.some(p=>current.some(x=>x.id===p.id));
  if(overlap&&!confirm('This backup contains properties already on this device. Replace those drafts with the backup versions?'))return false;
  const assets=new Map();for(const key of [...new Set(data.properties.flatMap(assetKeys))]){onProgress(`Restoring media ${assets.size+1}…`);const entry=zip.file(`assets/${key}`);if(!entry)throw Error('This backup has a missing media file. Nothing has been imported.');const bytes=await entry.async('uint8array');if(bytes.length>25*1024*1024)throw Error('A backup asset is too large.');const ext=key.split('.').pop();const mime={jpg:'image/jpeg',png:'image/png',webp:'image/webp',svg:'image/svg+xml',mp3:'audio/mpeg',m4a:'audio/mp4',ogg:'audio/ogg',wav:'audio/wav'}[ext];assets.set(key,new Blob([bytes],{type:mime}));}
  await importRecords(data.properties,assets);return true;
}
