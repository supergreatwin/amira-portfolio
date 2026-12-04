import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {articles,initialSelection,emptySelection,validateSelection,partitionArticles,renderWriting} from '../writing-model.mjs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('Only the explicitly supplied article is initially placed in Articles; all existing links remain',()=>{
  const result=partitionArticles();
  assert.deepEqual(result.featured.map(a=>a.id),['to-create-again']);
  assert.deepEqual(result.remaining,articles.slice(1));
  assert.equal(partitionArticles(emptySelection()).featured.length,0);
  for(const locale of ['en','ar']) {
    const html=renderWriting(initialSelection(),locale);
    assert.ok(html.indexOf('writing-featured-heading')<html.indexOf('writing-remaining-heading'));
    for(const article of articles)assert.equal(html.split('href="'+article.url+'"').length-1,1);
    assert.match(html,/Essays on art and culture/);
    assert.doesNotMatch(html,/Browse the writings below|تصفّحوا الكتابات أدناه|Featured Articles|مقالات مختارة/);
    assert.equal((html.match(/class="essay-link writing-card"/g)||[]).length,6);
  }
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
    for(const article of articles){const href=article.internal?'/'+prefix+'to-create-again':article.url;assert.equal(built.split('href="'+href+'"').length-1,1);}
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
