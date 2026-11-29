// Build-only metadata and routing fixes. Authored body content stays untouched.
import { films } from './content.mjs';

const origin = 'https://amiraabdelfadil.com';
export const publicPath = file => '/' + file.replace(/index\.html$/, '').replace(/\.html$/, '');
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const descriptions = {
  'index.html': ['Films, photography and writing by Cairo-based filmmaker and visual artist Amira Abdelfadil.', 'أفلام وتصوير وكتابات صانعة الأفلام والفنانة البصرية أميرة عبد الفضيل.'],
  'films.html': ['Explore Amira Abdelfadil’s five documentaries, with original posters, synopses, film stills and production credits.', 'تعرّف على أفلام أميرة عبد الفضيل الوثائقية الخمسة، مع الملصقات الأصلية والملخصات ولقطات الأفلام وفرق العمل.'],
  'about.html': ['About Cairo-based filmmaker, photographer, writer and visual artist Amira Abdelfadil.', 'تعرّف على أميرة عبد الفضيل، صانعة الأفلام والمصورة والكاتبة والفنانة البصرية المقيمة في القاهرة.'],
  'writing.html': ['Essays by Amira Abdelfadil on memory, identity, the creative process and taking chances.', 'مقالات أميرة عبد الفضيل عن الذاكرة والهوية والعملية الإبداعية وخوض التجارب.'],
  'contact.html': ['Contact Amira Abdelfadil about films, photography, writing and creative collaborations.', 'تواصل مع أميرة عبد الفضيل بشأن الأفلام والتصوير والكتابة والتعاون الإبداعي.'],
  'collaborations.html': ['Discover Amira Abdelfadil’s documentary collaborations and upcoming creative projects.', 'اكتشف تعاونات أميرة عبد الفضيل في الأفلام الوثائقية ومشروعاتها الإبداعية القادمة.'],
  'notes.html': ['Subscribe to Notebook for updates from Amira Abdelfadil’s creative desk and upcoming educational content.', 'اشترك في دفتر الملاحظات لتصلك أخبار أعمال أميرة عبد الفضيل ومحتواها التعليمي القادم.'],
  'screenings.html': ['A chronological archive of film festivals, screenings and exhibitions featuring Amira Abdelfadil’s work.', 'أرشيف زمني للمهرجانات السينمائية والعروض والمعارض التي شاركت فيها أعمال أميرة عبد الفضيل.'],
  'awards.html': ['Awards and distinctions received by Amira Abdelfadil’s documentary films, with festival and production details.', 'الجوائز والتكريمات التي حصلت عليها أفلام أميرة عبد الفضيل الوثائقية، مع تفاصيل المهرجانات والإنتاج.']
};

export function applyPublicMetadata(html, file, ar, hasTranslation) {
  if (!/<link\b[^>]*rel="canonical"/i.test(html) || /<meta\b[^>]*name="robots"[^>]*content="[^"]*noindex/i.test(html)) return html;
  let description = descriptions[file]?.[ar ? 1 : 0];
  const film = films.find(item => file === 'film-' + item.id + '.html');
  if (film) {
    const name = html.match(/<title>([^<]*?)(?:\s*\|[^<]*)?<\/title>/i)?.[1] || film.title;
    description = ar ? 'الملصق الأصلي وملخص ولقطات وفريق عمل الفيلم الوثائقي «' + name + '» لأميرة عبد الفضيل.' : (film.excerpt || film.title + ', a documentary by Amira Abdelfadil. Explore the synopsis, original poster, film stills and production credits.');
  }
  // Replace only the old site-wide fallback; retain curated page descriptions.
  if (description) html = html.replace(/(<meta\b[^>]*name="description"[^>]*content=")([^"]*)(")/i, (tag, before, content, after) =>
    /^(?:Films, photography and writing by Cairo-based filmmaker Amira Abdelfadil\.|أفلام وتصوير وكتابات أميرة عبد الفضيل\.)$/.test(content) ? before + escape(description) + after : tag);
  if (ar && ['screenings.html', 'awards.html'].includes(file)) {
    const title = file === 'screenings.html' ? 'العروض والمعارض' : 'الجوائز والتميّز';
    html = html.replace(/<title>[^<]*<\/title>/i, '<title>' + title + ' | أميرة عبد الفضيل</title>');
  }
  if (hasTranslation && !/<link\b[^>]*hreflang=/i.test(html)) {
    const en = origin + publicPath(file), arabic = origin + publicPath('ar/' + file);
    html = html.replace(/<\/head>/i, '<link rel="alternate" hreflang="en" href="' + en + '">\n<link rel="alternate" hreflang="ar" href="' + arabic + '">\n</head>');
  }
  return html;
}

// Cloudflare redirects *.html to clean URLs. Link directly to existing public
// routes, preserving query strings/fragments and all private recovery URLs.
export function directPublicLinks(html, file, publicPaths) {
  return html.replace(/<a\b[^>]*>/gi, tag => tag.replace(/\bhref="([^"]*)"/i, (attribute, href) => {
    if (!/\.html(?:[?#]|$)/.test(href)) return attribute;
    const target = new URL(href.replaceAll('&amp;', '&'), origin + '/' + file);
    const path = publicPath(target.pathname.slice(1));
    if (target.origin !== origin || !publicPaths.has(path)) return attribute;
    return 'href="' + escape(path + target.search + target.hash) + '"';
  }));
}
