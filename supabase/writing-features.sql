-- Extend the existing registry; retain its editor-only writes and enabled-only reads.
-- No article is selected by this migration.
begin;
alter table public.cms_sections drop constraint cms_sections_key_check;
alter table public.cms_sections add constraint cms_sections_key_check check (
  key in ('homepage_hero','homepage_intro','about_intro','writing_intro','art_intro','contact_intro','homepage_feature','days_with_amira','days_with_amira_draft','writing_features')
  or key ~ '^days_with_amira_asset_[a-f0-9-]{36}_(480|960|1600)$'
);
insert into public.cms_sections (key,heading_en,heading_ar,body_en,enabled)
values ('writing_features','Featured Articles','مقالات مختارة','{"version":1,"articles":[]}',true)
on conflict (key) do nothing;
commit;
