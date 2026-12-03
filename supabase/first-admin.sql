-- ONE-TIME SETUP: promote the first administrator.
-- 1) Register normally at /register with the admin email and confirm it.
-- 2) Run this in the Supabase SQL editor (never from the browser).
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = 'eslamahmed1552@gmail.com'
on conflict (user_id, role) do nothing;
