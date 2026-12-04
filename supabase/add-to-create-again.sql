-- The owner explicitly supplied this article for the Articles section.
-- Preserve any existing placements; add only this article if it is not configured.
update public.cms_sections
set heading_en='Articles', heading_ar='المقالات',
    body_en=case when exists (
      select 1 from jsonb_array_elements(body_en::jsonb->'articles') item
      where item->>'id'='to-create-again'
    ) then body_en else jsonb_set(body_en::jsonb,'{articles}',
      (body_en::jsonb->'articles') || '[{"id":"to-create-again","featured":true,"order":0}]'::jsonb)::text end,
    updated_at=now()
where key='writing_features';
