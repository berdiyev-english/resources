import supabase from './supabase';
export function signInWithGoogle(){
 const clientId=import.meta.env.VITE_GOOGLE_CLIENT_ID;const redirectUri=import.meta.env.VITE_GOOGLE_AUTH_PROXY;
 if(!clientId||!redirectUri)throw new Error('Вход через Google недоступен. Используйте почту и пароль.');
 const state=btoa(JSON.stringify({origin:window.location.origin,appName:'BEMAT',supabaseUrl:import.meta.env.VITE_SUPABASE_URL||import.meta.env.NEXT_PUBLIC_SUPABASE_URL,supabaseAnonKey:import.meta.env.VITE_SUPABASE_ANON_KEY||import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}));
 const popup=window.open(`https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=openid%20email%20profile&prompt=select_account&state=${encodeURIComponent(state)}`,'google-auth',/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)?'':'width=500,height=600');
 if(!popup)throw new Error('Разрешите всплывающее окно для входа.');
 const handler=async(event:MessageEvent)=>{if(event.source!==popup)return;if(event.data?.type==='google-auth-denied'){window.removeEventListener('message',handler);return;}if(event.data?.type!=='google-auth-success')return;window.removeEventListener('message',handler);await supabase.auth.setSession({access_token:event.data.access_token,refresh_token:event.data.refresh_token});};window.addEventListener('message',handler);
}
export async function handleGoogleRedirect(){const fragment=new URLSearchParams(window.location.hash.slice(1));if(!fragment.has('google_auth_popup'))return;const {data}=await supabase.auth.getSession();if(data.session)window.close();}
