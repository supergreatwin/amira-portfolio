import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {directPublicLinks} from '../technical-seo.mjs';
const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');
const urls=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(match=>match[1]);
const routes=new Set(urls.map(url=>new URL(url).pathname));

test('Every sitemap URL has an existing indexable page, a matching canonical and reciprocal language links',()=>{
  assert.equal(urls.length,56);assert.equal(routes.size,urls.length);
  const descriptions=new Set();
  for(const url of urls){
    const path=new URL(url).pathname;
    const file=path.endsWith('/')?path.slice(1)+'index.html':path.slice(1)+'.html';
    assert.ok(existsSync(new URL('../dist/'+file,import.meta.url)),file);
    const html=read(file);
    assert.equal(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1],url,file);
    assert.doesNotMatch(html,/<meta[^>]*name="robots"[^>]*content="[^"]*noindex/i,file);
    const en='https://amiraabdelfadil.com'+path.replace(/^\/ar\//,'/');
    const ar=en.replace('https://amiraabdelfadil.com/','https://amiraabdelfadil.com/ar/');
    for(const [lang,href] of [['en',en],['ar',ar]])assert.ok(html.includes('hreflang="'+lang+'" href="'+href+'"'),file+' '+lang);
    const description=html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    assert.ok(description,file+' missing description');assert.ok(!descriptions.has(description),file+' repeats a description');descriptions.add(description);
  }
  assert.equal(read('robots.txt'),'User-agent: *\nAllow: /\nSitemap: https://amiraabdelfadil.com/sitemap.xml\n');
  assert.doesNotMatch(read('sitemap.xml'),/editorial|studio|the-process|recovery/);
});

test('Navigation bypasses HTML redirects while retaining queries, anchors and private recovery links',()=>{
  const input='<a href="../films.html?from=menu&amp;lang=en#work">Films</a><a href="index.html">Home</a><a href="../the-process/index.html?type=recovery#token">Private</a><a href="https://example.com/about.html">External</a>';
  const html=directPublicLinks(input,'ar/about.html',routes);
  assert.match(html,/href="\/films\?from=menu&amp;lang=en#work"/);
  assert.match(html,/href="\/ar\/"/);
  assert.match(html,/href="\.\.\/the-process\/index.html\?type=recovery#token"/);
  assert.match(html,/href="https:\/\/example.com\/about.html"/);
  for(const url of urls){
    const path=new URL(url).pathname,file=path.endsWith('/')?path.slice(1)+'index.html':path.slice(1)+'.html';
    for(const match of read(file).matchAll(/<a\b[^>]*href="([^"]+)"/g)){
      const target=new URL(match[1].replaceAll('&amp;','&'),url);
      if(target.origin==='https://amiraabdelfadil.com'&&routes.has(target.pathname.replace(/index\.html$/,'').replace(/\.html$/,'')))assert.ok(!target.pathname.endsWith('.html'),file+' '+match[1]);
    }
  }
});

test('Private applications retain noindex and no-store protection',()=>{
  for(const file of ['editorial.html','ar/editorial.html','content-studio.html','portfolio-studio.html','education-studio.html','the-process/index.html']){
    assert.match(read(file),/<meta[^>]*name="robots"[^>]*content="noindex,nofollow,noarchive"/);
    assert.doesNotMatch(read(file),/<link[^>]*rel="canonical"/);
  }
  assert.match(read('_headers'),/\/the-process\/\*\n  X-Robots-Tag: noindex, nofollow, noarchive\n  Cache-Control: private, no-store/);
  assert.match(read('404.html'),/<meta name="robots" content="noindex">/);
});
