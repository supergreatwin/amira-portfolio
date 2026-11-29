// Small display copies use the same framing. img.src continues to identify the
// untouched original used by the gallery's enlargement control.
export function responsivePhotography(html, manifest) {
  const collection = /class="photography-collections"/.test(html);
  const landscape = /photography-grid--landscape/.test(html);
  const sizes = collection
    ? '(max-width: 860px) calc((100vw - 65px) / 2), 256px'
    : '(max-width: 590px) calc((100vw - 50px) / 2), (max-width: 860px) calc((100vw - 90px) / 3), ' + (landscape ? '420px' : '320px');
  return html.replace(/<picture\b[^>]*>[\s\S]*?<\/picture>/gi, picture => {
    if (/<source\b/i.test(picture)) return picture;
    const src = picture.match(/<img\b[^>]*\bsrc="([^"]+)"/i)?.[1];
    const key = src?.match(/(?:^|\/)(assets\/photography\/[^?#]+\.jpg)$/)?.[1];
    const image = manifest[key];
    if (!image) return picture;
    const prefix = src.slice(0, src.indexOf('assets/'));
    const variants = [...new Map(image.variants.map(variant => [variant.width, variant])).values()];
    const source = '<source type="image/webp" srcset="' + variants.map(variant => prefix + variant.path + ' ' + variant.width + 'w').join(', ') + '" sizes="' + sizes + '">';
    return picture.replace(/(<picture\b[^>]*>)/i, '$1' + source);
  });
}
