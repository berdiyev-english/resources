import supabase from './db-client.js';
import { visitor } from './visitor-session.js';
export default async function handler(req,res){
 res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS');res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization, X-Timezone-Offset');res.setHeader('Cache-Control','no-store');if(req.method==='OPTIONS')return res.status(204).end();
 try{const user=visitor(req,res);
 if(req.method==='GET'){const {data,error}=await supabase.from('bemat_favorites').select('*').eq('user_id',user.id);if(error)throw error;return res.status(200).json(data);}
 if(req.method==='POST'){const {resource_id}=req.body;const {data:old,error:oe}=await supabase.from('bemat_favorites').select('*').eq('user_id',user.id).eq('resource_id',resource_id).maybeSingle();if(oe)throw oe;const result=old?await supabase.from('bemat_favorites').delete().eq('id',old.id).eq('user_id',user.id):await supabase.from('bemat_favorites').insert({user_id:user.id,resource_id}).select('*');if(result.error)throw result.error;return res.status(200).json({saved:!old});}
 return res.status(405).json({error:'Method not allowed'});
 }catch(e){return res.status(500).json({error:e.message});}
}