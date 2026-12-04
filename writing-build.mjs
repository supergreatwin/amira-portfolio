import {readFile,writeFile} from 'node:fs/promises';
import {renderWriting} from './writing-model.mjs';
const root=new URL('./',import.meta.url);
const sitemapPath=new URL('sitemap.xml',root);
let sitemap=await readFile(sitemapPath,'utf8');
for(const path of ['to-create-again','ar/to-create-again'])if(!sitemap.includes('https://amiraabdelfadil.com/'+path+'</loc>'))sitemap=sitemap.replace('</urlset>',`  <url><loc>https://amiraabdelfadil.com/${path}</loc></url>\n</urlset>`);
await writeFile(sitemapPath,sitemap);
const article=JSON.parse(await readFile(new URL('assets/writing/to-create-again.json',root),'utf8'));
const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const body=article.body.map(block=>{
  if(block.type==='quote')return `<blockquote class="article-pullquote">“${escape(block.text)}”</blockquote>`;
  if(block.type==='signature')return `<p>${escape(block.text)}<br><span class="article-signature">${escape(block.name)}</span></p>`;
  if(block.type==='letter')return `<blockquote class="article-letter"><p class="eyebrow">From the archive · A letter</p><h2>${escape(block.heading)}</h2><p class="article-letter-date">${escape(block.date)}</p>${block.paragraphs.map(text=>`<p>${escape(text)}</p>`).join('')}</blockquote>`;
  return `<p>${escape(block.text)}</p>`;
}).join('\n');
for(const ar of [false,true]) {
  const folder=ar?'ar/':'',prefix=ar?'../':'';
  const path=new URL(folder+'writing.html',root);
  let writing=await readFile(path,'utf8');
  writing=writing.replace(/(<div class="content writing-sections" data-writing-sections>)[\s\S]*?(<\/div><\/section><\/main>)/,(_,start,end)=>start+renderWriting(undefined,ar?'ar':'en')+end);
  await writeFile(path,writing);
  const description=ar?'رسالة شخصية من أميرة عن استعادة الإبداع وشجاعة البدء من جديد.':article.subtitle;
  const canonical='https://amiraabdelfadil.com/'+folder+'to-create-again';
  const main=`<main class="site-main" id="main" tabindex="-1"><article class="page active writing-article" lang="en" dir="ltr"><header class="content page-head"><p class="eyebrow">Notebook · <time datetime="2026-12">December 2026</time></p><h1>To Create<br> <em>Again.</em></h1><p class="article-subtitle">${escape(article.subtitle)}</p></header><div class="content article-body"><p class="eyebrow">A personal letter from Amira</p>${body}</div></article></main>`;
  let html=writing.replace(/<main\b[\s\S]*?<\/main>/,main)
    .replace(/<title>[\s\S]*?<\/title>/,`<title>${article.title} | ${ar?'أميرة عبد الفضيل':'Amira Abdelfadil'}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/,'$1'+escape(description)+'$2')
    .replace(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${canonical}">`)
    .replace(/(hreflang="(?:en|ar)" href="[^"]*)writing/g,'$1to-create-again')
    .replace(/<meta\b[^>]*(?:property|name)="(?:og:|twitter:)[^"]*"[^>]*>\s*/g,'')
    .replace(/<script type="module" src="[^"]*writing-public\.js"><\/script>/,'')
    .replace('writing-features.css','writing-article.css');
  const schema={'@context':'https://schema.org','@type':'Article',headline:article.title,description:article.subtitle,inLanguage:'en',author:{'@type':'Person',name:'Amira Abdelfadil',url:'https://amiraabdelfadil.com/about'},mainEntityOfPage:canonical};
  html=html.replace('</head>',`<meta property="og:type" content="article"><script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script></head>`);
  await writeFile(new URL(folder+'to-create-again.html',root),html);
}
