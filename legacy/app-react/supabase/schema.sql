-- Amanas Salón de Belleza – esquema de reservas
-- Ejecutar en Supabase > SQL Editor (una vez). Luego ejecutar seed.sql (generado con `npm run seed`).

-- ============ Tablas ============

create table if not exists public.services (
  id             text primary key,
  category_id    text not null,
  category_name  text not null,
  category_note  text,
  category_promo boolean not null default false,
  category_sort  int not null default 0,
  sort           int not null default 0,
  name           text not null,
  price_type     text not null check (price_type in ('fixed', 'from', 'size', 'quote')),
  price          int,
  duration       int,          -- minutos (fixed / from)
  prices         jsonb,        -- [Ss, S, M, L, XL, XxL]
  durations      jsonb,        -- minutos por talla
  variants       jsonb,        -- [{ id, label, prices: [...] }]
  note           text,
  active         boolean not null default true
);

create table if not exists public.working_hours (
  weekday     int primary key check (weekday between 0 and 6), -- 0 = domingo
  open        boolean not null default true,
  start_time  time not null,
  end_time    time not null,
  lunch_start time,
  lunch_end   time,
  check (end_time > start_time)
);

-- Configuración general (una sola fila, id = 1)
create table if not exists public.settings (
  id                  int primary key default 1 check (id = 1),
  promo_active        boolean not null default true,
  promo_text          text not null default 'Alisados profesionales 20% OFF – Promoción de invierno',
  promo_percent       int not null default 20 check (promo_percent between 0 and 90),
  hours_text          text not null default 'Lun a Sáb – consultar',
  slot_minutes        int not null default 15,
  min_lead_minutes    int not null default 60,
  booking_window_days int not null default 60
);

create table if not exists public.bookings (
  id                    uuid primary key default gen_random_uuid(),
  start_at              timestamptz not null,
  end_at                timestamptz not null,
  customer_name         text not null check (char_length(customer_name) between 2 and 120),
  customer_phone        text not null check (customer_phone ~ '^\+569\d{8}$'),
  customer_email        text check (customer_email is null or customer_email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  notes                 text check (notes is null or char_length(notes) <= 500),
  size                  text check (size is null or size in ('Ss', 'S', 'M', 'L', 'XL', 'XxL')),
  services              jsonb not null,
  total_price           int not null default 0,
  duration_minutes      int not null,
  status                text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  created_at            timestamptz not null default now(),
  check (end_at > start_at),
  -- Un solo estilista: dos reservas activas nunca pueden cruzarse.
  constraint bookings_no_overlap exclude using gist (tstzrange(start_at, end_at, '[)') with &&) where (status = 'confirmed')
);

create index if not exists bookings_start_idx on public.bookings (start_at);

-- Usuarios con acceso al panel /admin (agregar el user_id desde Authentication > Users)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- ============ Seguridad (RLS) ============

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

alter table public.services      enable row level security;
alter table public.working_hours enable row level security;
alter table public.settings      enable row level security;
alter table public.bookings      enable row level security;
alter table public.admin_users   enable row level security;

-- Lectura pública del catálogo y horario
drop policy if exists "services read" on public.services;
create policy "services read" on public.services for select using (true);
drop policy if exists "hours read" on public.working_hours;
create policy "hours read" on public.working_hours for select using (true);
drop policy if exists "settings read" on public.settings;
create policy "settings read" on public.settings for select using (true);

-- Solo admin escribe
drop policy if exists "services admin" on public.services;
create policy "services admin" on public.services for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "hours admin" on public.working_hours;
create policy "hours admin" on public.working_hours for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "settings admin" on public.settings;
create policy "settings admin" on public.settings for all using (public.is_admin()) with check (public.is_admin());

-- Las reservas (datos personales) solo las ve el admin. El público reserva vía create_booking()
-- y consulta disponibilidad vía get_busy(), que no expone datos de clientes.
drop policy if exists "bookings admin" on public.bookings;
create policy "bookings admin" on public.bookings for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin_users self" on public.admin_users;
create policy "admin_users self" on public.admin_users for select using (user_id = auth.uid());

-- ============ Funciones públicas ============

-- Horas ocupadas (solo inicio y fin)
create or replace function public.get_busy(p_from timestamptz, p_to timestamptz)
returns table (start_at timestamptz, end_at timestamptz)
language sql stable security definer set search_path = public as $$
  select b.start_at, b.end_at
  from public.bookings b
  where b.status = 'confirmed'
    and b.end_at > p_from
    and b.start_at < p_to
    and p_to - p_from <= interval '400 days'
  order by b.start_at;
$$;

-- Crear reserva validando horario de atención y choque con otras citas.
create or replace function public.create_booking(p jsonb)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_start   timestamptz := (p->>'start_at')::timestamptz;
  v_end     timestamptz := (p->>'end_at')::timestamptz;
  v_local_s timestamp   := v_start at time zone 'America/Santiago';
  v_local_e timestamp   := v_end at time zone 'America/Santiago';
  v_wh      public.working_hours;
  v_set     public.settings;
  v_id      uuid;
begin
  select * into v_set from public.settings where id = 1;
  select * into v_wh from public.working_hours where weekday = extract(dow from v_local_s)::int;

  if v_end <= v_start or v_end - v_start > interval '10 hours' then
    raise exception 'INVALID_RANGE';
  end if;
  if v_start < now() + make_interval(mins => coalesce(v_set.min_lead_minutes, 0)) then
    raise exception 'TOO_SOON';
  end if;
  if v_start > now() + make_interval(days => coalesce(v_set.booking_window_days, 60) + 1) then
    raise exception 'TOO_FAR';
  end if;
  if v_wh is null or not v_wh.open
     or v_local_s::date <> v_local_e::date
     or v_local_s::time < v_wh.start_time
     or v_local_e::time > v_wh.end_time
     or (v_wh.lunch_start is not null and v_wh.lunch_end is not null
         and v_local_s::time < v_wh.lunch_end and v_local_e::time > v_wh.lunch_start) then
    raise exception 'OUTSIDE_HOURS';
  end if;
  if extract(minute from v_local_s)::int % coalesce(v_set.slot_minutes, 15) <> 0 then
    raise exception 'INVALID_SLOT';
  end if;

  begin
    insert into public.bookings (start_at, end_at, customer_name, customer_phone, customer_email, notes, size,
                                 services, total_price, duration_minutes)
    values (v_start, v_end,
            trim(p->>'customer_name'), p->>'customer_phone', nullif(trim(p->>'customer_email'), ''),
            nullif(trim(p->>'notes'), ''), p->>'size',
            coalesce(p->'services', '[]'::jsonb), coalesce((p->>'total_price')::int, 0),
            (p->>'duration_minutes')::int)
    returning id into v_id;
  exception when exclusion_violation then
    raise exception 'SLOT_TAKEN';
  end;
  return v_id;
end;
$$;

revoke all on function public.create_booking(jsonb) from public;
grant execute on function public.create_booking(jsonb) to anon, authenticated;
grant execute on function public.get_busy(timestamptz, timestamptz) to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ============ Datos iniciales ============

insert into public.settings (id) values (1) on conflict (id) do nothing;

insert into public.working_hours (weekday, open, start_time, end_time, lunch_start, lunch_end) values
  (0, false, '10:00', '19:00', null, null),
  (1, true,  '10:00', '19:00', '14:00', '15:00'),
  (2, true,  '10:00', '19:00', '14:00', '15:00'),
  (3, true,  '10:00', '19:00', '14:00', '15:00'),
  (4, true,  '10:00', '19:00', '14:00', '15:00'),
  (5, true,  '10:00', '19:00', '14:00', '15:00'),
  (6, true,  '10:00', '17:00', '14:00', '15:00')
on conflict (weekday) do nothing;
