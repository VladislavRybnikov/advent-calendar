const memory=new Map<string,Uint8Array>();
function database():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const request=indexedDB.open("dear-you-ar",1);request.onupgradeneeded=()=>request.result.createObjectStore("targets");request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});}
export async function cachedTarget(key:string):Promise<Uint8Array|undefined>{
  if(memory.has(key))return memory.get(key);
  try {const db=await database();return await new Promise((resolve)=>{const request=db.transaction("targets").objectStore("targets").get(key);request.onsuccess=()=>{db.close();const bytes=request.result instanceof Uint8Array?request.result:undefined;if(bytes)memory.set(key,bytes);resolve(bytes);};request.onerror=()=>{db.close();resolve(undefined);};});}catch{return undefined;}
}
export async function saveTarget(key:string,bytes:Uint8Array){memory.set(key,bytes);try{const db=await database();const tx=db.transaction("targets","readwrite");tx.objectStore("targets").put(bytes,key);tx.oncomplete=tx.onerror=()=>db.close();}catch{/* Memory cache still works. */}}
export async function clearTarget(key:string){memory.delete(key);try{const db=await database();const tx=db.transaction("targets","readwrite");tx.objectStore("targets").delete(key);tx.oncomplete=tx.onerror=()=>db.close();}catch{/* Storage optional. */}}
