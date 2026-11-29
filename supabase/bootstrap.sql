-- First-run loader: fills an EMPTY catalogue from the website's data.js payload, then builds each shopper's starting state.
-- Refuses to run once products exist, so the public key cannot overwrite the catalogue.
create or replace function public.bootstrap_catalog(payload jsonb)
returns text language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from products) then return 'already loaded'; end if;
  insert into products select * from jsonb_populate_recordset(null::products, payload->'products');
  insert into reviews(product_id,reviewer,city,stars,body,verified,with_photo,helpful,days_ago,kept,height,body_shape,usual_size,size_bought,size_kept,fit,skin_depth,skin_type,shade_bought)
    select product_id,reviewer,city,stars,body,verified,with_photo,helpful,days_ago,kept,height,body_shape,usual_size,size_bought,size_kept,fit,skin_depth,skin_type,shade_bought
    from jsonb_populate_recordset(null::reviews, payload->'reviews');
  insert into looks select * from jsonb_populate_recordset(null::looks, payload->'looks');
  insert into coupons select * from jsonb_populate_recordset(null::coupons, payload->'coupons');
  insert into personas select * from jsonb_populate_recordset(null::personas, payload->'personas') on conflict (key) do nothing;
  perform reset_demo(null);
  return 'loaded';
end $$;
revoke all on function public.bootstrap_catalog(jsonb) from public;
grant execute on function public.bootstrap_catalog(jsonb) to anon, authenticated;
