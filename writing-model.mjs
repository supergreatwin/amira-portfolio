// Only articles already published on the Writing page belong in this catalog.
export const articles = [
  {id:'capturing-memories',category:'personal',title:'The Beauty of Capturing Memories',url:'https://thought.is/the-beauty-of-capturing-memories/'},
  {id:'masterpiece',category:'personal',title:'Maybe One Day I’ll Write a Masterpiece',url:'https://thought.is/maybe-one-day-ill-write-a-masterpiece/'},
  {id:'romance-movies',category:'culture',title:'Romance Movies Have Affected How We Perceive Love',url:'https://movieweb.com/the-danger-of-romantic-movies-in-how-we-perceive-love/'},
  {id:'racism-documentaries',category:'culture',title:'The 11 All-Time Best Documentaries About Racism',url:'https://movieweb.com/the-best-documentaries-about-racism/'},
  {id:'blue-lock',category:'culture',title:'Blue Lock: 11 Life Lessons We All Can Learn from the Popular Soccer Anime TV Show',url:'https://movieweb.com/blue-lock-life-lessons-we-can-learn/'},
];
export const emptySelection = () => ({version:1,articles:[]});
export function validateSelection(input) {
  const value = typeof input === 'string' ? JSON.parse(input) : input;
  if(value?.version !== 1 || !Array.isArray(value.articles)) throw Error('Invalid featured articles settings.');
  const seen = new Set();
  for(const row of value.articles) {
    if(!articles.some(article=>article.id===row.id) || seen.has(row.id) || typeof row.featured!=='boolean' || !Number.isSafeInteger(row.order) || row.order<0 || row.order>9999) throw Error('Invalid article or display order.');
    seen.add(row.id);
  }
  return {version:1,articles:value.articles.map(({id,featured,order})=>({id,featured,order}))};
}
export function partitionArticles(selection=emptySelection()) {
  const settings=validateSelection(selection).articles;
  const featured=settings.filter(row=>row.featured).sort((a,b)=>a.order-b.order || articles.findIndex(x=>x.id===a.id)-articles.findIndex(x=>x.id===b.id)).map(row=>articles.find(article=>article.id===row.id));
  const selected=new Set(featured.map(article=>article.id));
  return {featured,remaining:articles.filter(article=>!selected.has(article.id))};
}
const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const articleLink=article=>`<a class="essay-link" data-writing-id="${article.id}" href="${escape(article.url)}" lang="en" dir="ltr" target="_blank" rel="noopener noreferrer"><span>${escape(article.title)}</span><span aria-hidden="true">↗</span></a>`;
export function renderWriting(selection=emptySelection(),locale='en') {
  const ar=locale==='ar', {featured,remaining}=partitionArticles(selection);
  const groups=[['personal','Personal essays'],['culture','Essays on art and culture']].map(([key,label])=>{
    const entries=remaining.filter(article=>article.category===key);
    return entries.length ? `<section class="essay-group" lang="en" dir="ltr" aria-labelledby="writing-${key}"><h3 class="essay-label" id="writing-${key}">${label}</h3>${entries.map(articleLink).join('')}</section>` : '';
  }).join('');
  return `<section class="writing-featured" aria-labelledby="writing-featured-heading"><h2 class="writing-section-heading" id="writing-featured-heading">${ar?'مقالات مختارة':'Featured Articles'}</h2><div class="essays writing-featured-links" lang="en" dir="ltr">${featured.length?featured.map(articleLink).join(''):`<p class="writing-empty" lang="${locale}" dir="${ar?'rtl':'ltr'}">${ar?'تصفّحوا الكتابات أدناه.':'Browse the writings below.'}</p>`}</div></section><section class="writing-remaining" aria-labelledby="writing-remaining-heading"${remaining.length?'':' hidden'}><h2 class="writing-section-heading" id="writing-remaining-heading">${ar?'جميع الكتابات':'All Writings'}</h2><div class="essays" lang="en" dir="ltr">${groups}</div></section>`;
}
