import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build, loadEnv } from 'vite';
import { cleanHtml } from './clean-html.mjs';
import { DEFAULT_API_BASE_URL } from '../config/public-api.mjs';

const root=process.cwd(),env={...loadEnv('production',root,''),...process.env};
const temp=path.join(root,'.seo-build');
const escapeHtml=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const escapeXml=escapeHtml;
function setMeta(html,attribute,name,value){const tag=`<meta ${attribute}="${name}" content="${escapeHtml(value)}" />`;const regex=new RegExp(`<meta\\b(?=[^>]*\\b${attribute}="${name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}")[^>]*>`, 'i');return regex.test(html)?html.replace(regex,()=>tag):html.replace('</head>',tag+'\n</head>');}
function rootContent(html,content){const regex=/<div id="root"[^>]*>[\s\S]*?<\/div>\s*<template id="bemat-seo-end"><\/template>/;if(!regex.test(html))throw new Error('SEO root marker is missing from index.html');return html.replace(regex,()=>`<div id="root">${content}</div>`);}
try{
 await build({configFile:false,logLevel:'error',mode:'production',build:{ssr:'src/seo/render.tsx',outDir:temp,emptyOutDir:true,minify:false,rollupOptions:{output:{entryFileNames:'render.mjs'}}}});
 const {SITE_URL,PUBLIC_PAGES,pageMetadata,schemaFor,renderPublicPage}=await import(pathToFileURL(path.join(temp,'render.mjs')).href);
 const source=cleanHtml(await fs.readFile(path.join(root,'dist/index.html'),'utf8'));
 const url=env.NEXT_PUBLIC_SUPABASE_URL||env.VITE_SUPABASE_URL,anon=env.NEXT_PUBLIC_SUPABASE_ANON_KEY||env.VITE_SUPABASE_ANON_KEY;
 let rows,questions;
 if(url&&anon){const {createClient}=await import('@supabase/supabase-js');const db=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false}});const [resourceResult,questionResult]=await Promise.all([db.from('bemat_resources').select('*').order('id'),db.from('bemat_questions').select('id,prompt,choices,explanation').order('id')]);if(resourceResult.error)throw resourceResult.error;if(questionResult.error)throw questionResult.error;rows=resourceResult.data;questions=questionResult.data;}
 else{const base=(env.VITE_API_BASE_URL||DEFAULT_API_BASE_URL).replace(/\/+$/,'');const read=async endpoint=>{const response=await fetch(base+'/'+endpoint,{signal:AbortSignal.timeout(30000)});if(!response.ok)throw new Error(`Не удалось загрузить публичные SEO-данные: ${endpoint} (${response.status})`);const data=await response.json();if(!Array.isArray(data))throw new Error('Некорректный ответ публичного API');return data;};[rows,questions]=await Promise.all([read('resources?v=7'),read('games')]);}
 const resources=rows.map(r=>({...r,image:`/images/resources/${encodeURIComponent(r.id)}.webp`}));
 function head(html,meta){
  html=html.replace(/<title>[\s\S]*?<\/title>/i,()=>`<title>${escapeHtml(meta.title)}</title>`);
  for(const [attribute,name,value] of [['name','description',meta.description],['name','robots',meta.robots],['property','og:title',meta.title],['property','og:description',meta.description],['property','og:url',meta.canonical||SITE_URL+'/'],['property','og:site_name','BEMAT'],['property','og:locale','ru_RU'],['property','og:image',SITE_URL+'/images/og-wema-launch.png'],['name','twitter:title',meta.title],['name','twitter:description',meta.description],['name','twitter:image',SITE_URL+'/images/og-wema-launch.png']])html=setMeta(html,attribute,name,value);
  html=html.replace(/<link\b(?=[^>]*\brel="canonical")[^>]*>\s*/gi,'');
  if(meta.canonical)html=html.replace('</head>',`<link rel="canonical" href="${escapeHtml(meta.canonical)}" />\n</head>`);
  html=html.replace(/<script\b(?=[^>]*\bid="bemat-structured-data")[^>]*>[\s\S]*?<\/script>\s*/gi,'');
  const schema=schemaFor(meta.path,resources);if(schema)html=html.replace('</head>',`<script type="application/ld+json" id="bemat-structured-data" data-path="${escapeHtml(meta.path)}">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>\n</head>`);
  return html;
 }
 // A separate noindex shell prevents personal routes from inheriting the landing's SEO.
 let shell=head(source,pageMetadata('/dashboard'));shell=shell.replace(/<template id="bemat-seo-end"><\/template>/,'');
 await fs.writeFile(path.join(root,'dist/app-shell.html'),shell);
 for(const privatePath of ['/dashboard','/profile','/favorites','/onboarding','/app','/login','/register']){const destination=path.join(root,'dist',privatePath.slice(1),'index.html');await fs.mkdir(path.dirname(destination),{recursive:true});await fs.writeFile(destination,head(shell,pageMetadata(privatePath)));}
 for(const page of PUBLIC_PAGES){const output=page.path==='/'?'index.html':page.path.slice(1)+'/index.html';const destination=path.join(root,'dist',output);await fs.mkdir(path.dirname(destination),{recursive:true});await fs.writeFile(destination,head(rootContent(source,renderPublicPage(page.path,resources,questions)),pageMetadata(page.path)));}
 await fs.writeFile(path.join(root,'dist/404.html'),head(rootContent(source,renderPublicPage('/404',resources,questions)),pageMetadata('/404')));
 const sitemap=`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PUBLIC_PAGES.map(p=>`  <url><loc>${escapeXml(SITE_URL+(p.path==='/'?'/':p.path))}</loc></url>`).join('\n')}\n</urlset>\n`;
 await fs.writeFile(path.join(root,'dist/sitemap.xml'),sitemap);
 const robots=`# Public content is crawlable; personal pages carry noindex in HTML and HTTP headers.\nUser-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /app-shell.html\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
 await fs.writeFile(path.join(root,'dist/robots.txt'),robots);
 const llms=`# BEMAT\n\n> Русскоязычное приложение для самостоятельного изучения английского: персональный план, открытый каталог ресурсов и короткая игра.\n\nПлан учитывает цель, уровень, время и интересы. Регистрация не требуется. Грамматика и заучивание слов в рекомендациях ведут в BeWords; для других навыков используются разные ресурсы. Некоторые внешние сервисы могут иметь собственные условия доступа.\n\n## Публичные страницы\n${PUBLIC_PAGES.map(p=>`- [${p.heading}](${SITE_URL+(p.path==='/'?'/':p.path)}): ${p.description}`).join('\n')}\n\n## Машиночитаемые файлы\n- [Карта сайта](${SITE_URL}/sitemap.xml)\n- [Правила обхода](${SITE_URL}/robots.txt)\n\nЛичные страницы с планом, профилем, избранным и опросом не предназначены для поисковой индексации. Этот файл описывает сайт и не гарантирует доступность или условия сторонних сервисов.\n`;
 await fs.writeFile(path.join(root,'dist/llms.txt'),llms);await fs.writeFile(path.join(root,'dist/llm.txt'),llms);
 console.log(`SEO: ${PUBLIC_PAGES.length} public pages rendered with HTML content; ${resources.length} real resources; sitemap, robots and llms files generated.`);
}finally{await fs.rm(temp,{recursive:true,force:true});}
