export type LearningProfile={user_id:string;name:string;goal:string;level:string;minutes:number;onboarded:boolean;interests?:string[]};
export type DayTask={id:string;title:string;hint:string;minutes:number;url:string;category:string;completed:boolean;custom:boolean;created_at?:string};
export type ProgressDay={day:string;visited:boolean;frozen:boolean;completed:number;minutes:number};
export type Progress={streak:number;best_streak:number;completed:number;minutes:number;active_days:number;games:number;best_score:number;today_completed:number;today:string;days:ProgressDay[];freezes_available:number;freezes_used:number};
export type Preferences={notifications:boolean;hour:number;minute:number};
