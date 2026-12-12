-- Tambah kategori menu + isi otomatis untuk menu yang sudah ada
-- Jalankan di Supabase: SQL Editor > New query > Run
alter table menu add column if not exists category text not null default 'Lainnya';

update menu set category = 'Bundling'       where name ilike 'Bundling%';
update menu set category = 'Dimsum'         where name ilike 'Dimsum%';
update menu set category = 'Minuman Jumbo'  where name ilike '%Jumbo%';
update menu set category = 'Susu'           where name ilike 'Susu%' or name ilike 'Pure Matcha%';
update menu set category = 'Kopi'           where name ilike 'Kopi%';
update menu set category = 'Juice'          where name ilike 'Juice%';
update menu set category = 'Burger'         where name ilike '%Burger%';
update menu set category = 'Kebab'          where name ilike 'Kebab%';
update menu set category = 'Kentang'        where name ilike 'Kentang%';
update menu set category = 'Dessert'        where name ilike 'Cookies%' or name ilike 'Brownies%' or name ilike 'Ice cream%'
                                               or name ilike 'Es cendol%' or name ilike 'Cheesecake%';
-- sisanya (Hotdog, Corndog, Otak-otak goreng, dll) tetap 'Lainnya'
