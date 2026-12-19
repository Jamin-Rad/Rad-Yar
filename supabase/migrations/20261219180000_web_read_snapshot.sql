-- Only the server can supply the verified legacy IDs. Annotation keys never
-- use email aliases. Do not fetch anchors, quotes, or notes on this path.
create or replace function public.web_read_snapshot(account_id text, lookup_ids text[])
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'rows', coalesce((
      select jsonb_agg(to_jsonb(p)) from (
        select thema_id,read_pct,updated_at,change_id,learned_at
        from public.user_progress where user_id = any(lookup_ids)
        order by user_id,thema_id
      ) p
    ), '[]'::jsonb),
    'resets', coalesce((
      select jsonb_agg(jsonb_build_object('changed_at',changed_at,'change_id',change_id))
      from public.learning_progress_resets where user_id = any(lookup_ids)
    ), '[]'::jsonb),
    'books', coalesce((
      select jsonb_agg(distinct lang || ':' || lesson)
      from public.lesson_annotations where user_id = account_id
    ), '[]'::jsonb)
  );
$$;
revoke all on function public.web_read_snapshot(text,text[]) from public, anon, authenticated;
grant execute on function public.web_read_snapshot(text,text[]) to service_role;
