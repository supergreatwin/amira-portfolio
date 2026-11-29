// Missing work identifiers are not indexable content. Run independently of the
// external CMS module so this also works when that dependency cannot load.
(() => {
  if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(new URLSearchParams(location.search).get('slug') || '')) return;
  let robots = document.querySelector('meta[name="robots"]');
  if (!robots) { robots = document.createElement('meta'); robots.name = 'robots'; document.head.append(robots); }
  robots.content = 'noindex,follow';
})();
