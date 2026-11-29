import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
function context(search,existing=true){
  const metas=existing?[{name:'robots',content:'index,follow'}]:[];
  return {metas,URLSearchParams,location:{search},document:{querySelector:()=>metas[0],createElement:()=>({}),head:{append:node=>metas.push(node)}}};
}
test('Empty and invalid work URLs become noindex without requiring the external CMS dependency',()=>{
  for(const query of ['', '?slug=', '?slug=../private', '?slug=not_valid'])for(const existing of [true,false]){
    const ctx=context(query,existing);vm.runInNewContext(read('cms-route-meta.js'),ctx);
    assert.equal(ctx.metas.length,1);assert.equal(ctx.metas[0].content,'noindex,follow');
  }
  for(const locale of ['','ar/'])for(const page of ['film','collection'])assert.match(read('dist/'+locale+page+'.html'),/script defer src="(?:\.\.\/)?cms-route-meta.js\?v=[a-f0-9]+"/);
});
test('Valid published work identifiers remain crawlable and unavailable records become noindex',()=>{
  const ctx=context('?slug=published-film');vm.runInNewContext(read('cms-route-meta.js'),ctx);assert.equal(ctx.metas[0].content,'index,follow');
  const status={textContent:''};
  const source=read('cms-display.js');
  vm.runInNewContext(source.slice(source.indexOf('const empty='),source.indexOf('const text='))+'\nempty("Unavailable");',{...ctx,status});
  assert.equal(status.textContent,'Unavailable');assert.equal(ctx.metas[0].content,'noindex,follow');
});
