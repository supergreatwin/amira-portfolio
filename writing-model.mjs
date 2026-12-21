// Existing publication links plus the articles explicitly supplied by the owner.
export const articles = [
  {id:'to-create-again',category:'notebook',title:'To Create Again.',url:'to-create-again.html',internal:true,publication:'Notebook · December 2026',excerpt:'On creative paralysis, rediscovery, and the quiet courage to begin again.'},
  {id:'where-cairo-goes-quiet',category:'culture',title:'Where Cairo Goes Quiet',url:'where-cairo-goes-quiet.html',internal:true,publication:'Art & Culture · December 2026',excerpt:'On the spaces we inhabit, the selves we reveal, and what it means to feel at home.',regularOrder:1},
  {id:'capturing-memories',category:'personal',title:'The Beauty of Capturing Memories',url:'https://thought.is/the-beauty-of-capturing-memories/'},
  {id:'masterpiece',category:'personal',title:'Maybe One Day I’ll Write a Masterpiece',url:'https://thought.is/maybe-one-day-ill-write-a-masterpiece/'},
  {id:'romance-movies',category:'culture',title:'Romance Movies Have Affected How We Perceive Love',url:'https://movieweb.com/the-danger-of-romantic-movies-in-how-we-perceive-love/'},
  {id:'racism-documentaries',category:'culture',title:'The 11 All-Time Best Documentaries About Racism',url:'https://movieweb.com/the-best-documentaries-about-racism/'},
  {id:'blue-lock',category:'culture',title:'Blue Lock: 11 Life Lessons We All Can Learn from the Popular Soccer Anime TV Show',url:'https://movieweb.com/blue-lock-life-lessons-we-can-learn/'},
];
export const emptySelection = () => ({version:1,articles:[]});
export const initialSelection = () => ({version:1,articles:[{id:'to-create-again',featured:true,order:0}]});
export function validateSelection(input) {
  const value = typeof input === 'string' ? JSON.parse(input) : input;
  if(value?.version !== 1 || !Array.isArray(value.articles)) throw Error('Invalid featured articles settings.');
  const seen = new Set();
  for(const row of value.articles) {
    if(!articles.some(article=>article.id===row.id) || seen.has(row.id) || typeof row.featured!=='boolean' || !Number.isSafeInteger(row.order) || row.order<0 || row.order>9999) throw Error('Invalid article or display order.');
    if(row.inArticles!==undefined && typeof row.inArticles!=='boolean') throw Error('Invalid article placement.');
    seen.add(row.id);
  }
  return {version:1,articles:value.articles.map(({id,featured,order,inArticles})=>({id,featured,order,...(inArticles?{inArticles:true}:{})}))};
}
// Older settings contain only the featured placements. A newly added regular
// article gets its catalog position until an editor explicitly places it.
export function resolveSelection(input) {
  const selection=validateSelection(input);
  for(const {id,regularOrder} of articles) {
    if(regularOrder!==undefined && !selection.articles.some(row=>row.id===id))
      selection.articles.push({id,featured:false,inArticles:true,order:regularOrder});
  }
  return selection;
}
export function articlePlacement(article,checked,order) {
  return article.regularOrder===undefined
    ? {id:article.id,featured:checked,order}
    : {id:article.id,featured:false,inArticles:checked,order};
}
export function partitionArticles(selection=initialSelection()) {
  const settings=resolveSelection(selection).articles;
  const rows=settings.filter(row=>row.featured || row.inArticles)
    .sort((a,b)=>a.order-b.order || articles.findIndex(x=>x.id===a.id)-articles.findIndex(x=>x.id===b.id));
  const lookup=row=>articles.find(article=>article.id===row.id);
  const listed=rows.map(lookup);
  const featured=rows.filter(row=>row.featured).map(lookup);
  return {listed,featured,remaining:articles.filter(article=>!listed.includes(article))};
}
const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const articleLink=(article,ar)=>`<a class="essay-link writing-card" data-writing-id="${article.id}" href="${escape(article.url)}" lang="en" dir="ltr"${article.internal?'':' target="_blank" rel="noopener noreferrer"'}><span class="writing-card-copy"><span class="writing-card-title">${escape(article.title)}</span><span class="writing-card-meta">${escape(article.publication || (article.url.includes('movieweb.com')?'MovieWeb':'Thought.is'))}</span>${article.excerpt?`<span class="writing-card-excerpt">${escape(article.excerpt)}</span>`:''}</span><span class="writing-card-arrow" aria-hidden="true">${article.internal?'→':'↗'}</span></a>`;
export function renderWriting(selection=initialSelection(),locale='en') {
  const ar=locale==='ar', {listed,remaining}=partitionArticles(selection);
  const groups=[['notebook','Notebook'],['personal','Personal essays'],['culture','Essays on art and culture']].map(([key,label])=>{
    const entries=remaining.filter(article=>article.category===key);
    return entries.length ? `<section class="essay-group" lang="en" dir="ltr" aria-labelledby="writing-${key}"><h3 class="essay-label" id="writing-${key}">${label}</h3><div class="writing-card-grid">${entries.map(article=>articleLink(article,ar)).join('')}</div></section>` : '';
  }).join('');
  return `<section class="writing-featured" aria-labelledby="writing-featured-heading"><h2 class="writing-section-heading" id="writing-featured-heading">${ar?'المقالات':'Articles'}</h2><div class="essays writing-featured-links writing-card-grid" lang="en" dir="ltr">${listed.map(article=>articleLink(article,ar)).join('')}</div></section><section class="writing-remaining" aria-labelledby="writing-remaining-heading"${remaining.length?'':' hidden'}><h2 class="writing-section-heading" id="writing-remaining-heading">${ar?'جميع الكتابات':'All Writings'}</h2><div class="essays" lang="en" dir="ltr">${groups}</div></section>`;
}
