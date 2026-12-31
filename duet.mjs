// Shared by the English and Arabic Cloudflare Pages builds.
const assets = '/assets/duet/';
export const icons = `<link rel="icon" type="image/png" sizes="32x32" href="${assets}Icon-32.png">
<link rel="icon" type="image/svg+xml" sizes="any" href="${assets}favicon.svg">
<link rel="apple-touch-icon" sizes="180x180" href="${assets}Icon-180.png">`;

export function masthead(ar) {
  const file = ar ? 'Icon' : 'Icon-text';
  const name = ar ? 'أميرة عبد الفضيل' : 'Amira Abdelfadil';
  const image = variant => `<img class="duet-${variant}" src="${assets}${file}${variant==='night'?'-dark':''}.svg" width="${ar?1024:2100}" height="${ar?1024:484}" alt="${ar?'':name}">`;
  return `<span class="duet-masthead">${image('day')}${image('night')}${ar?'<span lang="ar">'+name+'</span>':''}</span>`;
}

export function brandedFooter(footer, ar) {
  const links = [
    ['about', 'About', 'عن أميرة'],
    ['contact', 'Contact', 'تواصل معي'],
    ['notes', 'Opportunities newsletter', 'نشرة فرص']
  ];
  const home = ar ? 'أميرة عبد الفضيل، الرئيسية' : 'Amira Abdelfadil, home';
  const row = `<div class="content duet-signoff">
    <a href="index.html" aria-label="${home}"><img width="1440" height="1220" src="${assets}Logo-ivory.svg" alt=""></a>
    <nav aria-label="${ar?'روابط سريعة':'Quick links'}">${links.map(([key,en,arabic])=>`<a href="${key}.html">${ar?arabic:en}</a>`).join('')}</nav>
  </div>`;
  return footer.replace('<footer class="site-footer">', '<footer class="site-footer duet-footer">'+row);
}
