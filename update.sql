-- UPDATE untuk database yang sudah jalan: kode urut + batalkan pesanan
-- Jalankan di Supabase: SQL Editor > New query > Run
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.menu to authenticated;
grant select, insert, update, delete on public.orders to authenticated;
grant select on public.menu to anon;

alter table orders drop constraint if exists orders_status_check;
alter table orders add constraint orders_status_check
  check (status in ('baru','diproses','siap','selesai','batal'));

create sequence if not exists order_seq;

-- Mahasiswa kirim pesanan -> kode berurutan: T-001, T-002, ...
create or replace function place_order(p_name text, p_items jsonb, p_total int)
returns text language plpgsql security definer set search_path = public as $$
declare n bigint; v_code text;
begin
  if length(trim(coalesce(p_name,''))) = 0 then raise exception 'nama kosong'; end if;
  n := nextval('order_seq');
  v_code := 'T-' || lpad(n::text, greatest(3, length(n::text)), '0');
  insert into orders(code, customer_name, items, total) values (v_code, trim(p_name), p_items, p_total);
  return v_code;
end $$;

-- Mahasiswa batalkan pesanan (hanya selama status masih 'baru')
create or replace function cancel_order(p_code text)
returns boolean language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update orders set status = 'batal' where code = upper(p_code) and status = 'baru';
  get diagnostics n = row_count;
  return n > 0;
end $$;

grant execute on function place_order(text, jsonb, int) to anon, authenticated;
grant execute on function cancel_order(text) to anon, authenticated;
grant execute on function get_order(text) to anon, authenticated;

-- Insert langsung oleh publik ditutup; hanya lewat place_order
drop policy if exists "orders_insert" on orders;
revoke insert on public.orders from anon;
