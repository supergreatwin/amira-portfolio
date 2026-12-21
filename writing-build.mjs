import {readFile,writeFile} from 'node:fs/promises';
import {articles,renderWriting} from './writing-model.mjs';
const root=new URL('./',import.meta.url);
const sitemapPath=new URL('sitemap.xml',root);
let sitemap=await readFile(sitemapPath,'utf8');
const layouts={
  'to-create-again':{
    first:'To Create',last:'Again.',byline:'A personal letter from Amira',
    descriptionAr:'رسالة شخصية من أميرة عن استعادة الإبداع وشجاعة البدء من جديد.'
  },
  'where-cairo-goes-quiet':{
    first:'Where Cairo',last:'Goes Quiet',byline:'By Amira Abdelfadil',
    descriptionAr:'تتأمل أميرة عبد الفضيل بيوت فناني القاهرة وما تمنحنا إياه مساحاتنا الخاصة من هدوء وشعور بالانتماء.'
  }
};
const documents=await Promise.all(articles.filter(entry=>entry.internal).map(async entry=>{
  const article=JSON.parse(await readFile(new URL(`assets/writing/${entry.id}.json`,root),'utf8'));
  const layout=layouts[entry.id];
  if(article.title!==entry.title || article.subtitle!==entry.excerpt || layout.first+' '+layout.last!==article.title)
    throw Error('Article header and card disagree for '+entry.id);
  return {...entry,article,layout};
}));
const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const renderBody=article=>article.body.map(block=>{
  if(block.type==='quote')return `<blockquote class="article-pullquote">“${escape(block.text)}”</blockquote>`;
  if(block.type==='signature')return `<p>${escape(block.text)}<br><span class="article-signature">${escape(block.name)}</span></p>`;
  if(block.type==='letter')return `<blockquote class="article-letter"><p class="eyebrow">From the archive · A letter</p><h2>${escape(block.heading)}</h2><p class="article-letter-date">${escape(block.date)}</p>${block.paragraphs.map(text=>`<p>${escape(text)}</p>`).join('')}</blockquote>`;
  return `<p>${escape(block.text)}</p>`;
}).join('\n');
for(const ar of [false,true]) {
  const folder=ar?'ar/':'';
  const path=new URL(folder+'writing.html',root);
  let writing=await readFile(path,'utf8');
  writing=writing.replace(/(<div class="content writing-sections" data-writing-sections>)[\s\S]*?(<\/div><\/section><\/main>)/,(_,start,end)=>start+renderWriting(undefined,ar?'ar':'en')+end);
  await writeFile(path,writing);
  for(const {id,url,article,layout,publication} of documents) {
    const description=ar?layout.descriptionAr:article.subtitle;
    const canonical='https://amiraabdelfadil.com/'+folder+id;
    if(!sitemap.includes('<loc>'+canonical+'</loc>'))sitemap=sitemap.replace('</urlset>',`  <url><loc>${canonical}</loc></url>\n</urlset>`);
    const [section,month]=publication.split(' · ');
    const main=`<main class="site-main" id="main" tabindex="-1"><article class="page active writing-article" lang="en" dir="ltr"><header class="content page-head"><p class="eyebrow">${escape(section)} · <time datetime="${escape(article.date)}">${escape(month)}</time></p><h1>${escape(layout.first)}<br> <em>${escape(layout.last)}</em></h1><p class="article-subtitle">${escape(article.subtitle)}</p></header><div class="content article-body"><p class="eyebrow">${escape(layout.byline)}</p>${renderBody(article)}</div></article></main>`;
    let html=writing.replace(/<main\b[\s\S]*?<\/main>/,main)
      .replace(/<title>[\s\S]*?<\/title>/,`<title>${escape(article.title)} | ${ar?'أميرة عبد الفضيل':'Amira Abdelfadil'}</title>`)
      .replace(/(<meta name="description" content=")[^"]*(")/,'$1'+escape(description)+'$2')
      .replace(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${canonical}">`)
      .replace(/(hreflang="(?:en|ar)" href="[^"]*)writing/g,'$1'+id)
      .replace(/<meta\b[^>]*(?:property|name)="(?:og:|twitter:)[^"]*"[^>]*>\s*/g,'')
      .replace(/<script type="module" src="[^"]*writing-public\.js"><\/script>/,'')
      .replace('writing-features.css','writing-article.css');
    const schema={'@context':'https://schema.org','@type':'Article',headline:article.title,description:article.subtitle,inLanguage:'en',author:{'@type':'Person',name:'Amira Abdelfadil',url:'https://amiraabdelfadil.com/about'},mainEntityOfPage:canonical};
    html=html.replace('</head>',`<meta property="og:type" content="article"><script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script></head>`);
    await writeFile(new URL(folder+url,root),html);
  }
}
await writeFile(sitemapPath,sitemap);
