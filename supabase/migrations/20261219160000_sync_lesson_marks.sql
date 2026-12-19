-- Only the authenticated server route can supply the Clerk account.
create or replace function public.sync_lesson_marks(account_id text, lesson_key text, language_code text, changes jsonb)
returns jsonb language plpgsql security invoker set search_path = ''
as $$
declare
  item jsonb;
  key_id uuid;
  expected integer;
  current_row public.lesson_annotations%rowtype;
  results jsonb := '[]';
  applied boolean;
begin
  if account_id is null or lesson_key is null or lesson_key !~ '^[A-Za-z0-9_/-]{1,160}$'
     or language_code not in ('de','en','fa')
     or jsonb_array_length(changes) not between 1 and 40 then
    raise exception 'Invalid annotation batch';
  end if;
  -- Stable lock order across devices. A lost response can be replayed safely.
  for item in select value from jsonb_array_elements(changes) order by value->>'id' loop
    key_id := (item->>'id')::uuid;
    expected := (item->>'revision')::integer;
    if expected = 0 and not (item ? 'deleted') then
      insert into public.lesson_annotations(user_id,lesson,lang,id,chapter,style,color,note,anchors)
      values(account_id,lesson_key,language_code,key_id,item->>'chapter',item->>'style',
             item->>'color',item->>'note',item->'anchors')
      on conflict do nothing;
    end if;
    select * into current_row from public.lesson_annotations
      where user_id=account_id and lesson=lesson_key and lang=language_code and id=key_id for update;
    applied := false;
    if item ? 'deleted' then
      if current_row.revision = expected then
        delete from public.lesson_annotations
          where user_id=account_id and lesson=lesson_key and lang=language_code and id=key_id;
        current_row := null;
      end if;
      applied := current_row.id is null;
    elsif current_row.chapter = item->>'chapter' then
      if current_row.anchors=item->'anchors' and current_row.note=item->>'note'
         and current_row.color=item->>'color' and current_row.style=item->>'style' then
        applied := true;
      elsif current_row.revision = expected
        and (current_row.anchors #- '{0,placement}') = ((item->'anchors') #- '{0,placement}') then
        update public.lesson_annotations set note=item->>'note',style=item->>'style',
          color=item->>'color',anchors=item->'anchors',revision=expected+1
          where user_id=account_id and lesson=lesson_key and lang=language_code and id=key_id
          returning * into current_row;
        applied := true;
      end if;
    end if;
    results := results || jsonb_build_array(
      jsonb_build_object('id',key_id,'revision',coalesce(current_row.revision,0)) ||
      case when applied then '{}'::jsonb else jsonb_build_object('conflict',
        case when current_row.id is not null then to_jsonb(current_row) - array['user_id','lesson','lang','created_at'] end) end);
  end loop;
  return results;
end;
$$;
revoke all on function public.sync_lesson_marks(text,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.sync_lesson_marks(text,text,text,jsonb) to service_role;

-- Preserve the existing endpoint for in-flight deployments and old CAA clients.
create or replace function public.sync_caa_marks(account_id text, language_code text, changes jsonb)
returns jsonb language sql security invoker set search_path = ''
as $$
  select public.sync_lesson_marks(account_id, 'caa', language_code, changes);
$$;
revoke all on function public.sync_caa_marks(text,text,jsonb) from public, anon, authenticated;
grant execute on function public.sync_caa_marks(text,text,jsonb) to service_role;
