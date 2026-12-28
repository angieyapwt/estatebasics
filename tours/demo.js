import {newProperty,newScene,uid} from './core.js';
import {importRecords} from './store.js';
export async function createDemo(){
  const p=newProperty('Practice apartment');p.sample=true;const assets=new Map();
  for(const [file,name] of [['entrance','Entrance'],['living','Living room'],['kitchen','Kitchen']]){
    const key=uid('photo-')+'.svg';const res=await fetch(`demo/${file}.svg`);if(!res.ok)throw Error('Could not load the sample scenes.');assets.set(key,await res.blob());p.scenes.push(newScene(name,key,4096,2048));
  }
  const [a,b,c]=p.scenes;a.links=[{target:b.id,pitch:-4,yaw:0}];b.links=[{target:a.id,pitch:-4,yaw:-90},{target:c.id,pitch:-4,yaw:0}];c.links=[{target:b.id,pitch:-4,yaw:0}];p.firstScene=a.id;
  await importRecords([p],assets);return p;
}
