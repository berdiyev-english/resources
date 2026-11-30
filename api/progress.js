import supabase from './db-client.js';
import { visitor, localDay } from './visitor-session.js';
export default async function handler(req,res){
 res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Methods','GET, OPTIONS');res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization, X-Timezone-Offset');res.setHeader('Cache-Control','no-store');if(req.method==='OPTIONS')return res.status(204).end();
 try{if(req.method!=='GET')return res.status(405).json({error:'Method not allowed'});const user=visitor(req,res);
 const today=localDay(req),shift=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
 const [{data:activity,error:ae},{data:games,error:ge},{data:visits,error:ve},{data:freezes,error:fe},{error:visitError}]=await Promise.all([supabase.from('bemat_activity').select('*').eq('user_id',user.id).order('day'),supabase.from('bemat_game_results').select('score,total').eq('user_id',user.id),supabase.from('bemat_visits').select('day').eq('user_id',user.id),supabase.from('bemat_freezes').select('day').eq('user_id',user.id),supabase.from('bemat_visits').upsert({id:`${user.id}-${today}`,user_id:user.id,day:today}).select('*')]);if(ae)throw ae;if(ge)throw ge;if(ve)throw ve;if(fe)throw fe;if(visitError)throw visitError;if(!visits.some(v=>v.day===today))visits.push({day:today});
 const studyDays=new Set(activity.map(a=>a.day)),frozenDays=new Set(freezes.map(f=>f.day));
 const earned=1+Math.floor(studyDays.size/7),yesterday=shift(today,-1),available=Math.max(0,Math.min(2,earned-frozenDays.size));
 const missing=[];let anchor=yesterday;while(!studyDays.has(anchor)&&!frozenDays.has(anchor)&&missing.length<available){missing.push(anchor);anchor=shift(anchor,-1);}
 if(missing.length&&(studyDays.has(anchor)||frozenDays.has(anchor))){const {error}=await supabase.from('bemat_freezes').upsert(missing.map(day=>({id:`${user.id}-${day}`,user_id:user.id,day})),{onConflict:'id',ignoreDuplicates:true}).select('*');if(error)throw error;missing.forEach(day=>frozenDays.add(day));}
 const effective=new Set([...studyDays,...frozenDays]);let best=0,run=0,previous='';for(const day of [...effective].sort()){if(!previous||Date.parse(day)-Date.parse(previous)!==86400000)run=0;if(studyDays.has(day))run++;best=Math.max(best,run);previous=day;}
 let cursor=effective.has(today)?today:yesterday,streak=0;while(effective.has(cursor)){if(studyDays.has(cursor))streak++;cursor=shift(cursor,-1);}
 const allDays=[...new Set([...studyDays,...frozenDays,...visits.map(v=>v.day)])].sort();
 const days=allDays.map(day=>({day,visited:visits.some(v=>v.day===day),frozen:frozenDays.has(day),completed:activity.filter(a=>a.day===day).length,minutes:activity.filter(a=>a.day===day).reduce((sum,a)=>sum+a.minutes,0)}));
 return res.status(200).json({today,days,freezes_available:Math.max(0,Math.min(2,earned-frozenDays.size)),freezes_used:frozenDays.size,streak,best_streak:best,completed:activity.length,minutes:activity.reduce((sum,a)=>sum+a.minutes,0),active_days:studyDays.size,games:games.length,best_score:games.reduce((best,g)=>Math.max(best,g.total?Math.round(g.score/g.total*100):0),0),today_completed:activity.filter(a=>a.day===today).length});
 }catch(e){return res.status(500).json({error:e.message});}
}
