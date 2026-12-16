alter table public.hiking_groups drop constraint hiking_groups_check1;
alter table public.hiking_groups add constraint hiking_groups_reserved_seats_check
  check (reserved_seats >= 0 and reserved_seats <= seats_total);
update public.hiking_groups set reserved_seats = 6 where title = 'Пик Ленина: экспедиция';
