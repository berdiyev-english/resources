export type SeoResource={id:string;section:string;title:string;description:string;url:string;image:string};
export type PublicPage={path:string;title:string;description:string;heading:string;kind:'home'|'collection'|'game';section?:string};
export const SITE_URL=(import.meta.env.VITE_SITE_URL||'https://bemat.ru').replace(/\/+$/,'');
export const PUBLIC_PAGES:PublicPage[]=[
 {path:'/',title:'Английский по 15 минут в день — бесплатно | BEMAT',description:'Изучай английский по 15 минут в день: план под твою цель и уровень, интересные ресурсы и игры. Начни бесплатно, без регистрации.',heading:'Выучи английский, занимаясь 15 минут в день',kind:'home'},
 {path:'/catalog',title:'Ресурсы для изучения английского — книги, видео и практика | BEMAT',description:'Каталог ресурсов для английского: книги с переводом, видео, аудирование, грамматика, разговорная практика и материалы для экзаменов.',heading:'Каталог ресурсов',kind:'collection'},
 {path:'/books',title:'Книги и тексты на английском с переводом | BEMAT',description:'Читай по-английски: книги с переводом, короткие истории, новости и мемы. Выбирай ресурсы для чтения под свой уровень и интересы.',heading:'Книги и тексты на английском',kind:'collection',section:'books'},
 {path:'/video',title:'Видео и аудирование на английском — ресурсы по уровням | BEMAT',description:'Видео, подкасты и материалы с субтитрами для английского: тренируй понимание речи на слух и выбирай то, что тебе интересно.',heading:'Видео и аудирование на английском',kind:'collection',section:'video'},
 {path:'/practice',title:'Практика английского — грамматика, слова и упражнения | BEMAT',description:'Закрепляй английский на практике: грамматика, слова, перевод и произношение. Подборка тренажёров, словарей и упражнений.',heading:'Практика английского',kind:'collection',section:'practice'},
 {path:'/speak',title:'Разговорный английский — ресурсы для практики речи | BEMAT',description:'Практикуй разговорный английский: языковой обмен, общение, произношение и полезные тренажёры для уверенной речи.',heading:'Разговорный английский',kind:'collection',section:'speak'},
 {path:'/courses',title:'Курсы английского для самостоятельных занятий | BEMAT',description:'Ресурсы с курсами английского: основы, грамматика, видеоуроки и подкасты. Выбирай материалы для самостоятельных занятий.',heading:'Курсы английского',kind:'collection',section:'courses'},
 {path:'/bots',title:'Подготовка к ЕГЭ, ОГЭ, IELTS и TOEFL — ресурсы | BEMAT',description:'Материалы для подготовки к ЕГЭ, ОГЭ, IELTS и TOEFL: банки заданий, пробная практика, полезные сайты и помощники.',heading:'Экзамены и помощники',kind:'collection',section:'bots'},
 {path:'/games',title:'Игры для изучения английского — тренировка слов | BEMAT',description:'Проверь английские слова и грамматику в короткой игре. Выбирай ответы, разбирай ошибки и сохраняй свой результат в BEMAT.',heading:'Игры для изучения английского',kind:'game'},
];
const privateTitles:Record<string,string>={'/dashboard':'Мой план английского | BEMAT','/profile':'Мой профиль и прогресс | BEMAT','/favorites':'Избранные ресурсы | BEMAT','/onboarding':'Подбор плана английского | BEMAT','/login':'Начать занятия | BEMAT','/register':'Начать занятия | BEMAT','/app':'Мой план английского | BEMAT','/index.html':'Мой план английского | BEMAT','/app-shell.html':'Мой план английского | BEMAT'};
export function absolute(path:string){return SITE_URL+(path==='/'?'/':path.startsWith('/')?path:'/'+path);}
export function pageMetadata(pathname:string,search=''){
 let path=pathname.replace(/\/+$/,'')||'/';
 if(path==='/catalog'){const section=new URLSearchParams(search).get('section');if(PUBLIC_PAGES.some(p=>p.section===section))path='/'+section;}
 const page=PUBLIC_PAGES.find(p=>p.path===path);
 return {path,title:page?.title||privateTitles[path]||'Страница не найдена | BEMAT',description:page?.description||'Твой персональный план английского, задания и прогресс в BEMAT.',heading:page?.heading||'BEMAT',kind:page?.kind,section:page?.section,indexable:!!page&&!new URLSearchParams(search).has('q'),canonical:page?absolute(path):null,robots:page&&!new URLSearchParams(search).has('q')?'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1':'noindex, follow'};
}
export function schemaFor(pathname:string,resources:SeoResource[]=[]){
 const meta=pageMetadata(pathname);if(!meta.indexable)return null;
 const siteId=absolute('/')+'#website',orgId=absolute('/')+'#organization',pageId=absolute(meta.path)+'#webpage';
 const graph:Record<string,unknown>[]=[
  {'@type':'Organization','@id':orgId,name:'BEMAT',url:absolute('/'),logo:{'@type':'ImageObject',url:absolute('/images/pwa-wema-512.png'),width:512,height:512}},
  {'@type':'WebSite','@id':siteId,url:absolute('/'),name:'BEMAT',inLanguage:'ru',description:PUBLIC_PAGES[0].description,publisher:{'@id':orgId}},
  {'@type':meta.kind==='collection'?'CollectionPage':'WebPage','@id':pageId,url:absolute(meta.path),name:meta.title,description:meta.description,inLanguage:'ru',isPartOf:{'@id':siteId},publisher:{'@id':orgId}},
 ];
 if(meta.path!=='/'){
  const trail=[{name:'Главная',url:absolute('/')}];if(meta.section)trail.push({name:'Каталог ресурсов',url:absolute('/catalog')});trail.push({name:meta.heading,url:absolute(meta.path)});
  graph.push({'@type':'BreadcrumbList','@id':absolute(meta.path)+'#breadcrumbs',itemListElement:trail.map((item,i)=>({'@type':'ListItem',position:i+1,name:item.name,item:item.url}))});
 }
 if(meta.kind==='collection'&&resources.length){const items=meta.section?resources.filter(r=>r.section===meta.section):resources;graph.push({'@type':'ItemList','@id':absolute(meta.path)+'#resources',name:meta.heading,numberOfItems:items.length,itemListElement:items.map((r,i)=>({'@type':'ListItem',position:i+1,name:r.title,url:r.url}))});graph[2].mainEntity={'@id':absolute(meta.path)+'#resources'};}
 return {'@context':'https://schema.org','@graph':graph};
}
function metaTag(attribute:'name'|'property',name:string,value:string){let element=document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`);if(!element){element=document.createElement('meta');element.setAttribute(attribute,name);document.head.appendChild(element);}element.content=value;}
export function updatePageMetadata(pathname:string,search=''){
 const meta=pageMetadata(pathname,search);document.title=meta.title;document.documentElement.lang='ru';
 metaTag('name','description',meta.description);metaTag('name','robots',meta.robots);
 metaTag('property','og:title',meta.title);metaTag('property','og:description',meta.description);metaTag('property','og:url',meta.canonical||absolute(meta.path));metaTag('property','og:site_name','BEMAT');metaTag('property','og:locale','ru_RU');metaTag('property','og:image',absolute('/images/og-wema-launch.png'));
 metaTag('name','twitter:title',meta.title);metaTag('name','twitter:description',meta.description);metaTag('name','twitter:image',absolute('/images/og-wema-launch.png'));
 let canonical=document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');if(meta.canonical){if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical);}canonical.href=meta.canonical;}else canonical?.remove();
 let script=document.getElementById('bemat-structured-data') as HTMLScriptElement|null;
 if(!meta.indexable){script?.remove();return;}
 if(script?.dataset.path===meta.path)return;
 if(!script){script=document.createElement('script');script.id='bemat-structured-data';script.type='application/ld+json';document.head.appendChild(script);}script.dataset.path=meta.path;script.textContent=JSON.stringify(schemaFor(meta.path)).replace(/</g,'\\u003c');
}
