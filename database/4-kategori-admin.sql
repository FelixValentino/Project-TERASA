-- Kategori menu disimpan di database supaya admin bisa tambah/ubah/urutkan sendiri
-- Jalankan di Supabase: SQL Editor > New query > Run
create table if not exists categories (
  name text primary key,
  sort_order int not null default 0
);
alter table categories enable row level security;
drop policy if exists "cat_read" on categories;
drop policy if exists "cat_admin" on categories;
create policy "cat_read" on categories for select using (true);
create policy "cat_admin" on categories for all to authenticated using (true) with check (true);
grant select on public.categories to anon;
grant select, insert, update, delete on public.categories to authenticated;

insert into categories (name, sort_order) values
  ('Bundling',1),('Dimsum',2),('Minuman Jumbo',3),('Susu',4),('Kopi',5),('Juice',6),
  ('Burger',7),('Kebab',8),('Kentang',9),('Dessert',10),('Lainnya',11)
on conflict (name) do nothing;
