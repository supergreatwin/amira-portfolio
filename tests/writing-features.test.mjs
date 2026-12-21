import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {articles,initialSelection,emptySelection,validateSelection,resolveSelection,articlePlacement,partitionArticles,renderWriting} from '../writing-model.mjs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('The Cairo essay sits beside To Create Again without a second feature',()=>{
  const result=partitionArticles();
  assert.deepEqual(result.featured.map(a=>a.id),['to-create-again']);
  assert.deepEqual(result.listed.map(a=>a.id),['to-create-again','where-cairo-goes-quiet']);
  assert.deepEqual(result.remaining,articles.slice(2));
  assert.equal(partitionArticles(emptySelection()).featured.length,0);
  for(const locale of ['en','ar']) {
    const html=renderWriting(initialSelection(),locale);
    assert.ok(html.indexOf('writing-featured-heading')<html.indexOf('writing-remaining-heading'));
    for(const article of articles)assert.equal(html.split('href="'+article.url+'"').length-1,1);
    const row=html.split('id="writing-remaining-heading"')[0];
    assert.deepEqual(Array.from(row.matchAll(/data-writing-id="([^"]+)"/g),m=>m[1]),['to-create-again','where-cairo-goes-quiet']);
    assert.match(html,/Essays on art and culture/);
    assert.doesNotMatch(html,/Browse the writings below|تصفّحوا الكتابات أدناه|Featured Articles|مقالات مختارة/);
    assert.equal((html.match(/class="essay-link writing-card"/g)||[]).length,7);
  }
});
test('Legacy placements and new editor saves keep the essay in Articles as a regular card',()=>{
  const legacy={version:1,articles:[{id:'to-create-again',order:0,featured:true}]};
  const loaded=resolveSelection(JSON.stringify(legacy));
  const essay=articles.find(a=>a.id==='where-cairo-goes-quiet');
  const setting=loaded.articles.find(row=>row.id===essay.id);
  assert.deepEqual(setting,{id:essay.id,featured:false,inArticles:true,order:1});
  const saved={version:1,articles:[...legacy.articles,articlePlacement(essay,true,1)]};
  assert.deepEqual(partitionArticles(saved),partitionArticles(legacy));
  assert.equal(saved.articles[1].featured,false);
  saved.articles[1]=articlePlacement(essay,false,1);
  assert.ok(partitionArticles(saved).remaining.includes(essay));
  assert.throws(()=>validateSelection({version:1,articles:[{...setting,inArticles:'false'}]}));
});
test('Explicit flags and order partition every article exactly once in both languages',()=>{
  // Exercise every subset, including all-featured, and deterministic ties.
  for(let mask=0;mask<2**articles.length;mask++) {
    const selection={version:1,articles:articles.map((article,index)=>({id:article.id,featured:!!(mask & (1<<index)),order:articles.length-index}))};
    const {featured,remaining}=partitionArticles(selection);
    assert.equal(new Set([...featured,...remaining].map(a=>a.id)).size,articles.length);
    assert.deepEqual(featured.map(a=>a.id),selection.articles.filter(a=>a.featured).reverse().map(a=>a.id));
    for(const locale of ['en','ar']) {
      const html=renderWriting(selection,locale);
      for(const article of articles)assert.equal(html.split('data-writing-id="'+article.id+'"').length-1,1);
      assert.equal(html.includes('writing-remaining-heading" hidden'),remaining.length===0);
    }
  }
  const tied={version:1,articles:articles.map(a=>({id:a.id,featured:true,order:1}))};
  assert.deepEqual(partitionArticles(tied).featured,articles);
});
test('Malformed, duplicate, unknown and unsafe CMS settings fail closed',()=>{
  for(const value of [null,'bad JSON',{version:2,articles:[]},{version:1,articles:[{id:'unknown',featured:true,order:0}]},
    ...[NaN,-1,1.5,10000,'1'].map(order=>({version:1,articles:[{id:articles[0].id,featured:true,order}]})),
    {version:1,articles:[{id:articles[0].id,featured:'false',order:1}]},
    {version:1,articles:[{id:articles[0].id,featured:true,order:1},{id:articles[0].id,featured:true,order:2}]}]) {
    assert.throws(()=>validateSelection(value));
  }
});
test('Production bundles include bilingual controls, stable static fallback and all required assets',()=>{
  for(const prefix of ['','ar/']) {
    const source=read(prefix+'writing.html'),built=read('dist/'+prefix+'writing.html'),editor=read('dist/'+prefix+'editorial.html');
    assert.ok(source.includes(renderWriting(initialSelection(),prefix?'ar':'en')));
    assert.match(built,/writing-public\.js\?v=/);
    assert.match(editor,/data-writing-editor/);
    assert.match(editor,/writing-editor\.js\?v=/);
    for(const article of articles){const href=article.internal?'/'+prefix+article.id:article.url;assert.equal(built.split('href="'+href+'"').length-1,1);}
  }
  for(const path of ['writing-public.js','writing-editor.js','writing-features.css','writing-model.mjs'])assert.ok(read('dist/'+path).length);
  assert.match(read('writing-public.js'),/\.eq\('enabled',true\)/);
  assert.match(read('writing-editor.js'),/\.eq\('updated_at',revision\)/);
});

test('The supplied article is complete, readable and linked in both language shells',()=>{
  const article=JSON.parse(read('assets/writing/to-create-again.json'));
  const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  for(const prefix of ['','ar/']) {
    const html=read('dist/'+prefix+'to-create-again.html');
    assert.match(html,/<article[^>]*lang="en" dir="ltr"/);
    assert.match(html,/To Create<br> <em>Again\.<\/em>/);
    for(const block of article.body)for(const text of (block.paragraphs||[block.text]))assert.ok(html.includes(escape(text)));
    assert.match(html,/writing-article\.css\?v=/);
    assert.match(html,/aria-current="location" href="\/(?:ar\/)?writing"/);
  }
});

test('Both Cairo pages contain all seven paragraphs with the correct author, article metadata and navigation',()=>{
  const article=JSON.parse(read('assets/writing/where-cairo-goes-quiet.json'));
  assert.equal(article.body.length,7);
  for(const prefix of ['','ar/']) {
    const html=read('dist/'+prefix+'where-cairo-goes-quiet.html');
    assert.match(html,/<article[^>]*lang="en" dir="ltr"/);
    assert.match(html,/Where Cairo<br> <em>Goes Quiet<\/em>/);
    assert.ok(html.includes('href="/'+(prefix?'':'ar/')+'where-cairo-goes-quiet"'));
    assert.ok(html.includes('aria-current="location" href="/'+prefix+'writing"'));
    assert.match(html,/writing-article\.css\?v=/);
    assert.doesNotMatch(html,/writing-public\.js|A personal letter from Amira/);
    const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]);
    assert.equal(schema.author.name,'Amira Abdelfadil');
    assert.equal(schema.headline,article.title);
    assert.equal(schema.mainEntityOfPage,'https://amiraabdelfadil.com/'+prefix+'where-cairo-goes-quiet');
    const paragraphs=Array.from(html.matchAll(/<p>([^<]*)<\/p>/g),m=>m[1].replaceAll('&quot;','"').replaceAll('&amp;','&'));
    assert.deepEqual(paragraphs,article.body.map(block=>block.text));
  }
});

// Run on Linux with Chrome, including the hosted build. Use only the compiled
// markup and styles so responsive checks do not contact the production CMS.
test('Writing cards and essay fit desktop, tablet and phone widths in both themes and locales',async t=>{
  const {existsSync,mkdtempSync,writeFileSync,rmSync}=await import('node:fs');
  const {tmpdir}=await import('node:os');
  const {join}=await import('node:path');
  const {pathToFileURL}=await import('node:url');
  const {execFileSync}=await import('node:child_process');
  const chrome='/usr/bin/google-chrome';
  if(!existsSync(chrome))return t.skip('Requires Google Chrome on Linux');
  const dir=mkdtempSync(join(tmpdir(),'writing-layout-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const pages=[];
  for(const prefix of ['','ar/'])for(const slug of ['writing','where-cairo-goes-quiet']){
    const source=read('dist/'+prefix+slug+'.html');
    const css=Array.from(source.matchAll(/<link rel="stylesheet" href="(?:\.\.\/)?([\w-]+\.css)/g),m=>read('dist/'+m[1])).join('\n');
    const body=source.match(/<body\b[\s\S]*?<\/body>/)[0].replace(/<script\b[\s\S]*?<\/script>/g,'');
    pages.push({path:prefix+slug,html:'<!doctype html>'+source.match(/<html[^>]*>/)[0]+'<head><style>'+css+'</style></head>'+body+'</html>'});
  }
  function checkLayout(pages) {
    const errors=[];
    for(const {path,html} of pages)for(const width of [320,390,700,701,768,1280]) {
      const frame=document.createElement('iframe');
      frame.width=width;frame.height=860;
      document.body.append(frame);
      const doc=frame.contentDocument;
      doc.open();doc.write(html);doc.close();
      for(const theme of ['light','dark']){
        doc.documentElement.dataset.theme=theme;
        const check=(ok,what)=>{if(!ok)errors.push([path,width,theme,what].join(' '))};
        check(doc.documentElement.scrollWidth<=width,'page overflows');
        if(path.endsWith('writing')){
          const cards=[...doc.querySelectorAll('.writing-featured-links a')];
          const [a,b]=cards.map(c=>c.getBoundingClientRect());
          check(width>700 ? a.top===b.top && a.right<b.left && a.height===b.height : a.bottom<b.top && a.left===b.left,'wrong card positions');
          const colors=cards.map(c=>frame.contentWindow.getComputedStyle(c).backgroundColor);
          check(colors[0]!==colors[1],'essay received feature styling');
        }else{
          const [head,body]=[...doc.querySelectorAll('.writing-article .content')].map(el=>el.getBoundingClientRect());
          check(head.left===body.left && head.width===body.width,'misaligned article');
          check([...doc.querySelectorAll('article h1,article p')].every(el=>el.scrollWidth<=el.clientWidth+1),'text overflows');
        }
      }
      frame.remove();
    }
    document.body.textContent=errors.length?errors.join(', '):'48 responsive layouts passed';
  }
  const file=join(dir,'layout.html');
  writeFileSync(file,'<!doctype html><meta charset="utf-8"><body><script>('+checkLayout+')('+JSON.stringify(pages).replaceAll('<','\\u003c')+')</script>');
  const output=execFileSync(chrome,['--headless','--disable-gpu','--disable-background-networking','--user-data-dir='+join(dir,'profile'),'--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:30000,stdio:['ignore','pipe','pipe']});
  assert.match(output.slice(0,1600),/<body>48 responsive layouts passed<\/body>/);
});
