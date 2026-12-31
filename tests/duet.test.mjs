import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';

test('Duet is attached once to the shared header and footer in each language',()=>{
  for(const dir of ['dist','dist/ar']){
    let count=0;
    for(const page of readdirSync(dir).filter(name=>name.endsWith('.html'))){
      const html=readFileSync(dir+'/'+page,'utf8');
      if(!html.includes('classic-site-header'))continue;
      count++;
      assert.equal(html.match(/<header\b[^>]*>[\s\S]*?class="duet-masthead"/g)?.length,1,page);
      assert.equal(html.match(/class="site-footer duet-footer"/g)?.length,1,page);
      assert.match(html,/duet\.css\?v=/);
      assert.match(html,/duet\/favicon\.svg/);
      const footer=html.match(/<footer\b[\s\S]*?<\/footer>/)[0];
      assert.ok(footer.includes('data-privacy-settings'));
      assert.ok(footer.includes('href="'+(dir==='dist'?'':'/ar')+'/notes"'));
      for(const [,path] of html.matchAll(/(?:href|src)="(\/assets\/duet\/[^"]+)"/g))assert.ok(existsSync('dist'+path),path);
    }
    assert.ok(count>20);
  }
});

test('Both homepages keep a single Duet name, the film anchor and the original still',()=>{
  for (const locale of ['','ar/']) {
    const home=readFileSync('dist/'+locale+'index.html','utf8');
    assert.equal(home.match(/id="heroTitle"/g)?.length,1);
    assert.ok(home.includes(locale?'أميرة <em>عبد الفضيل</em>':'Amira <em>Abdelfadil</em>'));
    const original=readFileSync(locale+'index.html','utf8').match(/<p class="hero-intro">.*?<\/p>/)[0];
    assert.ok(home.includes(original));
    assert.ok(home.includes('href="#work"'));
    assert.ok(home.includes('href="/'+locale+'about"'));
    assert.ok(home.includes('id="liveStill"'));
  }
  assert.ok(existsSync('dist/assets/duet/aref-ruqaa/ArefRuqaa-Regular.ttf'));
});
