let dbPromise;
function db() {
  return dbPromise ||= new Promise((resolve,reject)=>{
    const req=indexedDB.open('estatebasics-tour-studio',1);
    req.onupgradeneeded=()=>{req.result.createObjectStore('properties',{keyPath:'id'});req.result.createObjectStore('assets');};
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
}
async function transaction(names,mode,action) {
  const database=await db();
  return new Promise((resolve,reject)=>{const tx=database.transaction(names,mode);let result;
    tx.oncomplete=()=>resolve(result?.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Saving was interrupted.'));
    try{result=action(tx);}catch(e){tx.abort();reject(e);}
  });
}
export const listProperties=()=>transaction(['properties'],'readonly',tx=>tx.objectStore('properties').getAll());
export const getAsset=key=>transaction(['assets'],'readonly',tx=>tx.objectStore('assets').get(key));
export const putAsset=(key,blob)=>transaction(['assets'],'readwrite',tx=>tx.objectStore('assets').put(blob,key));
export const saveProperty=p=>transaction(['properties'],'readwrite',tx=>tx.objectStore('properties').put(structuredClone(p)));
export const deleteProperty=id=>transaction(['properties'],'readwrite',tx=>tx.objectStore('properties').delete(id));
export const deleteAssets=keys=>transaction(['assets'],'readwrite',tx=>{for(const key of keys)tx.objectStore('assets').delete(key);});
export const importRecords=(properties,assets)=>transaction(['properties','assets'],'readwrite',tx=>{for(const p of properties)tx.objectStore('properties').put(p);for(const [key,blob] of assets)tx.objectStore('assets').put(blob,key);});
