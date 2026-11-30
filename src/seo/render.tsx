import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { Header, Landing, Catalog, Games, type Resource, type Question } from '../App';
export { SITE_URL, PUBLIC_PAGES, pageMetadata, schemaFor } from '../lib/seo';
export function renderPublicPage(path:string,resources:Resource[],questions:Question[]){
 return renderToStaticMarkup(<StaticRouter location={path}><Header/>{path==='/'?<Landing initialResources={resources}/>:path==='/games'?<Games initialQuestions={questions}/>:path==='/404'?<main className="empty-state"><h1>Здесь пока ничего нет</h1><p>Но в каталоге точно найдётся что-нибудь интересное.</p><a href="/catalog" className="btn primary">Открыть каталог</a></main>:<Catalog initialResources={resources}/>}</StaticRouter>);
}
