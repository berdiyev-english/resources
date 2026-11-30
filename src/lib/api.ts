import { apiEndpoint } from './api-origin';
let deviceToken='';
type Entry={at:number;data:unknown};
const memory=new Map<string,Entry>();
const requests=new Map<string,Promise<unknown>>();
const revisions=new Map<string,number>();
const ttl:Record<string,number>={resources:600000,games:600000,profile:60000,preferences:60000,favorites:30000,tasks:20000,progress:20000};
function resource(path:string){return path.split('?')[0];}
function scope(){try{deviceToken=localStorage.getItem('bemat-device')||deviceToken;}catch{}return deviceToken.split('.')[0]||'new';}
function key(path:string){const d=new Date();return `bemat-data-v7:${['resources','games'].includes(resource(path))?'public':scope()}:${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}:${path}`;}
export function getCached<T>(path:string):T|undefined{
 const k=key(path);let entry=memory.get(k);
 if(!entry){try{const raw=sessionStorage.getItem(k);if(raw)entry=JSON.parse(raw);}catch{}}
 if(!entry||Date.now()-entry.at>(ttl[resource(path)]||0))return undefined;
 memory.set(k,entry);return entry.data as T;
}
export function setCached(path:string,data:unknown){if(data==null)return;const k=key(path),entry={at:Date.now(),data};memory.set(k,entry);try{sessionStorage.setItem(k,JSON.stringify(entry));}catch{}}
export function invalidate(...paths:string[]){for(const path of paths){revisions.set(path,(revisions.get(path)||0)+1);for(const k of memory.keys())if(k.endsWith(':'+path))memory.delete(k);try{for(let i=sessionStorage.length-1;i>=0;i--){const k=sessionStorage.key(i);if(k?.startsWith('bemat-data-v7:')&&k.endsWith(':'+path))sessionStorage.removeItem(k);}}catch{}}}
function affected(path:string){const r=resource(path);return r==='tasks'?['tasks','progress']:r==='profile'?['profile','tasks','progress']:r==='games'?['progress']:r==='favorites'?['favorites']:[r];}
export async function api<T>(path:string,method='GET',body?:unknown,options:{force?:boolean}={}):Promise<T>{
 const r=resource(path);const write=method!=='GET';
 if(!write&&!options.force){const hit=getCached<T>(path);if(hit!==undefined)return hit;}
 const epoch=revisions.get(r)||0;const requestKey=key(path)+':'+epoch;
 if(!write&&requests.has(requestKey))return requests.get(requestKey) as Promise<T>;
 if(write)invalidate(...affected(path));
 const execute=async()=>{
  try{
   const url=apiEndpoint(path+(r==='resources'?(path.includes('?')?'&':'?')+'v=7':''));
   const publicRead=!write&&['resources','games'].includes(r);
   const res=await fetch(url,{method,credentials:'same-origin',cache:publicRead?'default':'no-store',headers:publicRead?{}:{...(write?{'Content-Type':'application/json'}:{}),'X-Timezone-Offset':String(new Date().getTimezoneOffset()),...(deviceToken?{'X-Bemat-Device':deviceToken}:{})},...(body?{body:JSON.stringify(body)}:{})});
   const token=res.headers.get('X-Bemat-Device');if(token){deviceToken=token;try{localStorage.setItem('bemat-device',token);}catch{}}
   let data;try{data=await res.json();}catch{throw new Error('Сервис временно недоступен. Попробуйте ещё раз.');}
   if(!res.ok)throw new Error(data.error||'Не удалось сохранить. Попробуйте ещё раз.');
   if(write){invalidate(...affected(path));if(r==='profile'||r==='preferences')setCached(r,data);}
   else if(epoch===(revisions.get(r)||0))setCached(path,data);
   return data as T;
  }catch(error){if(write)invalidate(...affected(path));throw error;}
  finally{if(!write)requests.delete(requestKey);}
 };
 const promise=execute();if(!write)requests.set(requestKey,promise);return promise;
}
