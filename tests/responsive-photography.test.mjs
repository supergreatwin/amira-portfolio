import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=file=>readFileSync(new URL('../'+file,import.meta.url));
const manifest=JSON.parse(read('assets/optimized/photography/manifest.json'));
test('Display derivatives retain the framing and every original photo remains byte-identical',()=>{
  for(const [file,image] of Object.entries(manifest)){
    assert.equal(createHash('sha256').update(read(file)).digest('hex'),image.originalSha256,file);
    for(const variant of image.variants){
      const data=read(variant.path);assert.equal(data.toString('ascii',8,12),'WEBP');
      assert.equal(data.length,variant.bytes);assert.ok(variant.width<=image.originalWidth);
      assert.ok(Math.abs(variant.width/variant.height-image.originalWidth/image.originalHeight)<0.01,file+' changes aspect ratio');
    }
  }
});
test('Both languages serve responsive WebP previews and retain original JPEG enlargement targets',()=>{
  for(const locale of ['','ar/'])for(const file of ['art','italy','alexandria','zamalek','west-el-balad','between-stone-and-sea']){
    const html=read('dist/'+locale+file+'.html').toString();
    assert.match(html,/<source type="image\/webp" srcset="[^\"]+480w[^\"]*" sizes=/);
    for(const image of html.matchAll(/<img\b[^>]*src="((?:\.\.\/)?assets\/photography\/[^\"]+)"/g))assert.ok(manifest[image[1].replace(/^\.\.\//,'')],image[1]);
  }
  assert.match(read('approved-classic.js').toString(),/button.dataset.original=img.src/);
});
