-- CARVO schema: Supabase / PostgreSQL. Secrets never live here.
create extension if not exists pg_trgm;
create type user_role as enum ('buyer','seller','dealer','admin');
create type car_status as enum ('pending','active','paused','rejected','sold','expired');
create type report_status as enum ('open','reviewed','dismissed');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 80),
  phone text check (phone ~ '^\+?[0-9]{10,15}$'),
  whatsapp text, city text, avatar_url text,
  roles user_role[] not null default '{buyer}',
  is_verified boolean not null default false,
  is_suspended boolean not null default false,
  locale text not null default 'ar' check (locale in ('ar','en')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());

create table brands (id serial primary key, name text unique not null, name_ar text not null, logo_url text, is_active boolean default true);
create table models (id serial primary key, brand_id int not null references brands on delete cascade, name text not null, name_ar text, unique(brand_id,name));

create table cars (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  seller_id uuid not null references profiles on delete cascade,
  brand_id int not null references brands, model_id int not null references models,
  trim text, year int not null check (year between 1990 and 2100),
  mileage_km int not null check (mileage_km >= 0),
  transmission text not null check (transmission in ('automatic','manual')),
  fuel text not null check (fuel in ('petrol','diesel','hybrid','electric','gas')),
  engine_cc int check (engine_cc between 400 and 8000),
  body_type text not null check (body_type in ('sedan','suv','hatchback','coupe','pickup','van','convertible')),
  condition text not null check (condition in ('excellent','good','fair','needs_work')),
  exterior_color text, interior_color text,
  price_egp bigint not null check (price_egp > 0), negotiable boolean not null default true,
  description text check (char_length(description) <= 4000), maintenance_history text,
  city text not null, contact_name text not null, contact_phone text not null, contact_whatsapp text,
  status car_status not null default 'pending',
  is_featured boolean not null default false,
  rejection_reason text, view_count int not null default 0,
  expires_at timestamptz not null default now() + interval '60 days',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index on cars (status, created_at desc);
create index on cars (brand_id, model_id);
create index on cars (price_egp); create index on cars (year); create index on cars (mileage_km);
create index on cars (seller_id); create index on cars (city);
create index cars_search on cars using gin (description gin_trgm_ops);

create table car_images (id uuid primary key default gen_random_uuid(), car_id uuid not null references cars on delete cascade,
  storage_path text not null, position int not null default 0, is_primary boolean not null default false, created_at timestamptz default now());
create index on car_images (car_id, position);
create unique index one_primary_image on car_images (car_id) where is_primary;

create table favorites (user_id uuid references profiles on delete cascade, car_id uuid references cars on delete cascade, created_at timestamptz default now(), primary key (user_id, car_id));
create table saved_searches (id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles on delete cascade, name text not null, filters jsonb not null, notify boolean default true, created_at timestamptz default now());
create table inquiries (id uuid primary key default gen_random_uuid(), car_id uuid not null references cars on delete cascade, buyer_id uuid references profiles on delete set null,
  name text not null, phone text not null, message text not null check (char_length(message) between 5 and 1000), is_read boolean default false, created_at timestamptz default now());
create index on inquiries (car_id);
create table notifications (id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles on delete cascade, type text not null, title text not null, body text, link text, is_read boolean default false, created_at timestamptz default now());
create index on notifications (user_id, is_read);
create table reports (id uuid primary key default gen_random_uuid(), car_id uuid not null references cars on delete cascade, reporter_id uuid references profiles on delete set null, reason text not null, details text, status report_status default 'open', created_at timestamptz default now());
create table admin_activity_logs (id bigserial primary key, admin_id uuid references profiles on delete set null, action text not null, entity text not null, entity_id text, meta jsonb, created_at timestamptz default now());

create or replace function is_admin() returns boolean language sql security definer stable set search_path=public as
$$ select exists (select 1 from profiles where id = auth.uid() and 'admin' = any(roles) and not is_suspended) $$;
create or replace function touch_updated() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
create trigger t_profiles before update on profiles for each row execute function touch_updated();
create trigger t_cars before update on cars for each row execute function touch_updated();

create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path=public as
$$ begin insert into profiles (id, full_name, phone) values (new.id, coalesce(nullif(new.raw_user_meta_data->>'full_name',''), nullif(new.raw_user_meta_data->>'name',''), nullif(split_part(coalesce(new.email,''),'@',1),''), 'CARVO user'), case when new.phone ~ '^[0-9]{10,15}$' then new.phone end); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- Privilege-escalation guards (RLS cannot restrict columns; triggers can)
create or replace function guard_profile() returns trigger language plpgsql as $$
begin if not is_admin() and (new.roles is distinct from old.roles or new.is_verified <> old.is_verified or new.is_suspended <> old.is_suspended)
  then raise exception 'forbidden field change'; end if; return new; end $$;
create trigger g_profile before update on profiles for each row execute function guard_profile();

create or replace function guard_car() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    if not is_admin() then new.status := 'pending'; new.is_featured := false; new.view_count := 0; end if;
  elsif not is_admin() then
    new.is_featured := old.is_featured; new.view_count := old.view_count; new.rejection_reason := old.rejection_reason; new.seller_id := old.seller_id;
    if new.status is distinct from old.status and not
      ((old.status='active' and new.status in ('paused','sold')) or (old.status='paused' and new.status='active') or (old.status='expired' and new.status='pending'))
    then raise exception 'status change not allowed'; end if;
  end if; return new;
end $$;
create trigger g_car before insert or update on cars for each row execute function guard_car();

create or replace function increment_views(p_car uuid) returns void language sql security definer set search_path=public as
$$ update cars set view_count = view_count + 1 where id = p_car and status = 'active' $$;

alter table profiles enable row level security; alter table cars enable row level security; alter table car_images enable row level security;
alter table brands enable row level security; alter table models enable row level security; alter table favorites enable row level security;
alter table saved_searches enable row level security; alter table inquiries enable row level security; alter table notifications enable row level security;
alter table reports enable row level security; alter table admin_activity_logs enable row level security;

create policy p_sel on profiles for select using (true);
create policy p_upd on profiles for update using (id = auth.uid() or is_admin());
create policy b_sel on brands for select using (true); create policy b_all on brands for all using (is_admin()) with check (is_admin());
create policy m_sel on models for select using (true); create policy m_all on models for all using (is_admin()) with check (is_admin());
create policy c_sel on cars for select using (status='active' or seller_id=auth.uid() or is_admin());
create policy c_ins on cars for insert with check (seller_id=auth.uid() and exists (select 1 from profiles where id=auth.uid() and not is_suspended));
create policy c_upd on cars for update using (seller_id=auth.uid() or is_admin());
create policy c_del on cars for delete using (seller_id=auth.uid() or is_admin());
create policy i_sel on car_images for select using (exists (select 1 from cars c where c.id=car_id and (c.status='active' or c.seller_id=auth.uid() or is_admin())));
create policy i_mod on car_images for all using (exists (select 1 from cars c where c.id=car_id and (c.seller_id=auth.uid() or is_admin())))
  with check (exists (select 1 from cars c where c.id=car_id and (c.seller_id=auth.uid() or is_admin())));
create policy f_all on favorites for all using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy s_all on saved_searches for all using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy q_ins on inquiries for insert with check (buyer_id is null or buyer_id=auth.uid());
create policy q_sel on inquiries for select using (buyer_id=auth.uid() or is_admin() or exists (select 1 from cars c where c.id=car_id and c.seller_id=auth.uid()));
create policy q_upd on inquiries for update using (exists (select 1 from cars c where c.id=car_id and c.seller_id=auth.uid()));
create policy n_all on notifications for all using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy r_ins on reports for insert with check (reporter_id=auth.uid());
create policy r_adm on reports for select using (is_admin()); create policy r_upd on reports for update using (is_admin());
create policy l_adm on admin_activity_logs for all using (is_admin()) with check (is_admin());

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('car-images','car-images',true,5242880,array['image/jpeg','image/png','image/webp']) on conflict do nothing;
create policy st_read on storage.objects for select using (bucket_id='car-images');
create policy st_ins on storage.objects for insert with check (bucket_id='car-images' and (storage.foldername(name))[1]=auth.uid()::text);
create policy st_del on storage.objects for delete using (bucket_id='car-images' and ((storage.foldername(name))[1]=auth.uid()::text or is_admin()));

insert into brands (name,name_ar) values ('Toyota','تويوتا'),('Hyundai','هيونداي'),('Kia','كيا'),('Nissan','نيسان'),('Chevrolet','شيفروليه'),('Mercedes-Benz','مرسيدس'),('BMW','بي إم دبليو'),('Skoda','سكودا') on conflict do nothing;
insert into models (brand_id,name,name_ar) select b.id,m.n,m.a from brands b join (values
 ('Toyota','Corolla','كورولا'),('Toyota','Yaris','يارس'),('Hyundai','Elantra','إلنترا'),('Hyundai','Tucson','توسان'),
 ('Kia','Sportage','سبورتاج'),('Kia','Cerato','سيراتو'),('Nissan','Sunny','صني'),('Nissan','Qashqai','قاشقاي'),
 ('Chevrolet','Optra','أوبترا'),('Mercedes-Benz','C200','سي 200'),('BMW','320i','320i'),('Skoda','Octavia','أوكتافيا')) m(bn,n,a) on m.bn=b.name on conflict do nothing;
-- Admin bootstrap (once, after first signup): update profiles set roles='{admin}' where id='<your-uuid>';
