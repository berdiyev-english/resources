import type { DayTask, Progress } from './learning';
export function localDay(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
export function toggleProgress(current:Progress|null,task:DayTask,completed:boolean):Progress|null{
 if(!current||task.completed===completed)return current;
 const delta=completed?1:-1,today=current.today||localDay();
 const days=current.days.map(d=>({...d}));let day=days.find(d=>d.day===today);
 if(!day){day={day:today,visited:true,frozen:false,completed:0,minutes:0};days.push(day);}
 day.completed=Math.max(0,day.completed+delta);day.minutes=Math.max(0,day.minutes+delta*task.minutes);
 const studying=new Set(days.filter(d=>d.completed>0).map(d=>d.day));const effective=new Set(days.filter(d=>d.completed>0||d.frozen).map(d=>d.day));const shift=(d:string,n:number)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
 let cursor=effective.has(today)?today:shift(today,-1),streak=0;while(effective.has(cursor)){if(studying.has(cursor))streak++;cursor=shift(cursor,-1);}
 let best=0,run=0,previous='';for(const d of [...effective].sort()){if(!previous||Date.parse(d)-Date.parse(previous)!==86400000)run=0;if(studying.has(d))run++;best=Math.max(best,run);previous=d;}
 return {...current,days,streak,best_streak:best,active_days:studying.size,completed:Math.max(0,current.completed+delta),minutes:Math.max(0,current.minutes+delta*task.minutes),today_completed:day.completed};
}
