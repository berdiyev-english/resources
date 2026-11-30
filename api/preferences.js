import supabase from './db-client.js';
import {visitor} from './visitor-session.js';
export default async function handler(req,res){
 res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Methods','GET, PUT, OPTIONS');res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization, X-Timezone-Offset');res.setHeader('Cache-Control','no-store');if(req.method==='OPTIONS')return res.status(204).end();
 try{const user=visitor(req,res);if(req.method==='GET'){const {data,error}=await supabase.from('bemat_preferences').select('*').eq('user_id',user.id).maybeSingle();if(error)throw error;return res.status(200).json(data||{notifications:false,hour:18,minute:0});}
 if(req.method==='PUT'){const {notifications,hour,minute}=req.body;if(typeof notifications!=='boolean'||!Number.isInteger(hour)||hour<0||hour>23||!Number.isInteger(minute)||minute<0||minute>59)return res.status(400).json({error:'Укажите время напоминания'});const {data,error}=await supabase.from('bemat_preferences').upsert({user_id:user.id,notifications,hour,minute}).select('*').single();if(error)throw error;return res.status(200).json(data);}return res.status(405).json({error:'Method not allowed'});
 }catch(e){return res.status(500).json({error:e.message});}
}
