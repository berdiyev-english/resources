import { DEFAULT_API_BASE_URL } from '../../config/public-api.mjs';
export const API_BASE_URL=(import.meta.env.VITE_API_BASE_URL||DEFAULT_API_BASE_URL).replace(/\/+$/,'');
export function apiEndpoint(path:string){
 const origin=window.location.origin;
 const target=new URL(path.replace(/^\//,''),new URL(API_BASE_URL+'/',origin));
 return target.origin===origin?target.pathname+target.search:target.href;
}
