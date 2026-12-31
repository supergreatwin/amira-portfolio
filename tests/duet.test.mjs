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
