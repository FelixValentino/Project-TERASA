-- Gambar menu (opsional): kolom image_url + bucket Storage "menu-images"
-- Jalankan di Supabase: SQL Editor > New query > Run
alter table menu add column if not exists image_url text;

-- Bucket publik (gambar bisa dilihat siapa saja), maksimal 2 MB, hanya JPG/PNG/WEBP
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('menu-images', 'menu-images', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

-- Hanya admin (login) yang boleh upload / ganti / hapus gambar
drop policy if exists "menu_img_insert" on storage.objects;
drop policy if exists "menu_img_update" on storage.objects;
drop policy if exists "menu_img_delete" on storage.objects;
create policy "menu_img_insert" on storage.objects for insert to authenticated with check (bucket_id = 'menu-images');
create policy "menu_img_update" on storage.objects for update to authenticated using (bucket_id = 'menu-images');
create policy "menu_img_delete" on storage.objects for delete to authenticated using (bucket_id = 'menu-images');
