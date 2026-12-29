import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {films} from '../content.mjs';
import {photographyCollections} from '../photos.mjs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const exists=f=>existsSync(new URL('../'+f,import.meta.url));
test('Every original gallery photo remains reachable in both published locales',()=>{
 for(const c of photographyCollections){
  for(const locale of ['','ar/']){
   const html=read('dist/'+locale+c.id+'.html');
   for(let i=1;i<=c.captions.length;i++){
    const path=`assets/photography/${c.id}/${String(i).padStart(2,'0')}.jpg`;
    assert.ok(html.includes(path),locale+c.id+' misses '+path);assert.ok(exists('dist/'+path));
   }
  }
 }
});
test('Full bilingual film pages retain all source stills, metadata and trailers',()=>{
 for(const film of films)for(const locale of ['','ar/']){
  const html=read(`dist/${locale}film-${film.id}.html`);
  for(const [asset] of film.stills)assert.ok(html.includes(asset));
  assert.ok(html.includes(film.id+'-poster.jpg'));assert.ok(html.includes('film-meta'));
  if(film.trailer)assert.ok(html.includes('data-trailer="'+film.trailer.youtubeId+'"'));
 }
});
test('Days with Amira publishes the bilingual visual diary without artwork, video or image viewers',()=>{
 for(const locale of ['','ar/']){
  const days=read('dist/'+locale+'days-with-amira.html');
  assert.match(days,/data-visual-diary/);
  assert.equal((days.match(/class="diary-chapter"/g)||[]).length,5);
  assert.equal((days.match(/<figure class="diary-photo/g)||[]).length,29);
  assert.doesNotMatch(days,/portrait-chosen-lettering|special-title-art|portrait-\w+\.mp4|<video\b|data-video-src|special-player|<dialog|data-original|data-lightbox/);
  for(const page of ['index','writing','beyond-the-frame'])assert.doesNotMatch(read('dist/'+locale+page+'.html'),/portrait-\w+\.mp4|<video/);
 }
});
test('One classic header, real legal controls, no obsolete public design switches',()=>{
 for(const locale of ['','ar/'])for(const page of ['index','films','art','writing','notes','collaborations','screenings','awards','endorsements','days-with-amira','beyond-the-frame']){
  const html=read('dist/'+locale+page+'.html');assert.equal((html.match(/<header\b/g)||[]).length,1);
  assert.ok(html.includes('id="siteMenu"'));assert.ok(html.includes('data-privacy-settings'));
  assert.doesNotMatch(html,/photo-mosaic|site-design-router\.js|demo-toolbar/);
 }
 for(const file of ['editorial.html','ar/editorial.html','content-studio.html'])assert.doesNotMatch(read('dist/'+file),/data-site-design-control|homepage-layout-editor\.js/);
});

test('Opportunities announcement is localized on both published homepages only',()=>{
 for(const locale of ['','ar/']){
  const html=read('dist/'+locale+'index.html');
  assert.equal((html.match(/data-education-announcement\b/g)||[]).length,1);
  assert.match(html,/education-announcement\.css\?v=/);
  assert.match(html,/education-announcement\.js\?v=/);
  const announcement=html.match(/<aside class="education-announcement"[\s\S]*?<\/aside>/)?.[0];
  assert.ok(announcement,'Missing homepage announcement: '+locale);
  assert.match(announcement,locale?/اشترك في فرص/:/Subscribe to Opportunities/);
  assert.doesNotMatch(announcement,/Notebook|دفتر الملاحظات|Field Notes/);
  assert.match(announcement,/<input\b[^>]*name="consent"[^>]*required/);
  assert.match(html,/data-education-signup/);
  assert.match(html,/aria-controls="education-signup"/);
  assert.match(html,/data-field-notes-form/);
  assert.match(html,/field-notes-native\.js\?v=/);
  const notes=read('dist/'+locale+'notes.html');
  const writing=read('dist/'+locale+'writing.html');
  assert.match(notes,/data-field-notes-form/);
  assert.match(notes,locale?/<h1>فرص\.<\/h1>/:/<h1>Opportunities\.<\/h1>/);
  assert.match(writing,locale?/<h1>دفتر الملاحظات\.<\/h1>/:/<h1>Notebook\.<\/h1>/);
  for(const page of ['films','art','writing','notes','beyond-the-frame'])assert.doesNotMatch(read('dist/'+locale+page+'.html'),/data-education-announcement|education-announcement\.js/);
 }
 assert.ok(exists('dist/education-announcement.css'));assert.ok(exists('dist/education-announcement.js'));
});

test('Work with Amira is a localized burger-menu-only page with services and a direct community link',()=>{
 for(const locale of ['','ar/']){
  const route='/'+locale+'work-with-amira';
  const label=locale?'العمل مع أميرة':'Work with Amira';
  for(const page of ['index','films','art','writing','notes','collaborations','about','contact','work-with-amira']){
   const html=read('dist/'+locale+page+'.html');
   const menu=html.match(/<nav\b[^>]*id="siteMenu"[^>]*>[\s\S]*?<\/nav>/i)?.[0];
   const primary=html.match(/<nav\b[^>]*class="header-primary-links"[^>]*>[\s\S]*?<\/nav>/i)?.[0];
   assert.ok(menu,locale+page);assert.ok(primary,locale+page);
   assert.equal((menu.match(new RegExp('href="'+route+'"','g'))||[]).length,1);
   assert.ok(menu.includes('href="'+route+'">'+label));
   assert.ok(!primary.includes(route));
  }
  const html=read('dist/'+locale+'work-with-amira.html');
  assert.match(html,/<html lang="(?:en|ar)" dir="(?:ltr|rtl)"/);
  assert.match(html,/<a aria-current="page" href="(?:\/ar)?\/work-with-amira">/);
  assert.match(html,/work-with-amira\.css\?v=/);
  const list=html.match(/<ul class="work-services-list">([\s\S]*?)<\/ul>/)?.[1];
  assert.ok(list);assert.equal((list.match(/<li>/g)||[]).length,6);
  assert.match(html,/class="outlined work-enquiry" href="(?:\/ar)?\/contact"/);
  assert.ok(html.indexOf('work-services-list')<html.indexOf('work-community-join'));
  assert.match(html,/class="filled work-community-join" href="https:\/\/chat\.whatsapp\.com\/FRCGRZUXYhSApg8PCEbcUv" target="_blank" rel="noopener noreferrer nofollow"/);
  assert.doesNotMatch(html,/<(?:iframe|script)\b[^>]*src="[^"]*whatsapp\.com/);
 }
 assert.ok(exists('dist/work-with-amira.css'));
});

test('Authored homepages and approved shell each contain the shared Work with Amira entry',()=>{
 const shell=JSON.parse(read('approved-shell.json'));
 for(const [key,header] of Object.entries(shell.headers)){
  assert.equal((header.match(/href="work-with-amira\.html"/g)||[]).length,1,key);
 }
 for(const locale of ['','ar/']){
  const home=read(locale+'index.html');
  assert.ok(home.includes('href="/'+locale+'work-with-amira"'));
  assert.ok(shell.headers[locale+'work-with-amira.html']);
 }
});
