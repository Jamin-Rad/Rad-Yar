-- All existing colours remain valid. Replace the enum-like check in one statement.
alter table public.lesson_annotations
  drop constraint lesson_annotations_color_check,
  add constraint lesson_annotations_color_check check (color in (
    'amber','mint','sky','rose','violet','coral','lime','turquoise','indigo','ruby',
    'gold','silver','copper','roseGold','titanium'
  ));
