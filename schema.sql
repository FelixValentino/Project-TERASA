-- Jalankan di Supabase: SQL Editor > New query > Run
create table menu (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price int not null check (price >= 0),
  description text,
  category text not null default 'Lainnya',
  available boolean not null default true,
  created_at timestamptz default now()
);
create table orders (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  customer_name text not null,
  items jsonb not null,
  total int not null,
  status text not null default 'baru' check (status in ('baru','diproses','siap','selesai','batal')),
  created_at timestamptz default now()
);
alter table menu enable row level security;
alter table orders enable row level security;

-- Mahasiswa (tanpa login): lihat menu, kirim pesanan
create policy "menu_read" on menu for select using (true);
-- Admin (login): kelola semuanya
create policy "menu_admin" on menu for all to authenticated using (true) with check (true);
create policy "orders_admin" on orders for all to authenticated using (true) with check (true);

-- Mahasiswa cek status HANYA lewat kode pesanan (tidak bisa lihat pesanan orang lain)
create or replace function get_order(p_code text)
returns table(code text, customer_name text, items jsonb, total int, status text, created_at timestamptz)
language sql security definer set search_path = public as $$
  select code, customer_name, items, total, status, created_at from orders where code = upper(p_code)
$$;
grant execute on function get_order(text) to anon, authenticated;

-- Pesanan masuk muncul real-time di dashboard admin
alter publication supabase_realtime add table orders;

-- Lanjutkan dengan menjalankan update.sql (grant, kode urut, batalkan pesanan)
