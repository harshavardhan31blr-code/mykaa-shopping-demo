-- Mykaa server functions. Totals are computed here so the bag total is exactly what is charged (no drip pricing).
create or replace function public.quote_cart(p_persona text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_sub int; v_mrp int; v_val int := 0; v_code text; c record; v_base int; v_cand int;
begin
  select coalesce(sum(p.price*ci.qty),0), coalesce(sum(p.mrp*ci.qty),0) into v_sub, v_mrp
    from cart_items ci join products p on p.id=ci.product_id where ci.persona=p_persona and not ci.saved_for_later;
  for c in select * from coupons loop
    if c.cat is null then v_base := v_sub;
    else select coalesce(sum(p.price*ci.qty),0) into v_base from cart_items ci join products p on p.id=ci.product_id
         where ci.persona=p_persona and not ci.saved_for_later and p.cat=c.cat; end if;
    if v_base >= c.min_amount then
      v_cand := coalesce(c.flat, least(c.cap, round(v_base*c.pct/100.0)::int));
      if v_cand > v_val then v_val := v_cand; v_code := c.code; end if;
    end if;
  end loop;
  return jsonb_build_object('mrp',v_mrp,'subtotal',v_sub,'coupon',v_code,'coupon_value',v_val,'total',v_sub-v_val);
end $$;

create or replace function public.place_order(p_persona text, p_pay text, p_gift boolean default false, p_guest jsonb default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare q jsonb; v_id text; v_total int;
begin
  if p_pay not in ('upi','card','cod') then raise exception 'Unknown payment method'; end if;
  if not exists (select 1 from cart_items where persona=p_persona and not saved_for_later) then raise exception 'Your bag is empty'; end if;
  if p_pay='cod' and exists (select 1 from cart_items ci join products p on p.id=ci.product_id where ci.persona=p_persona and not ci.saved_for_later and not p.cod_available)
    then raise exception 'Pay on delivery is not available for one item'; end if;
  if p_persona='guest' and (p_guest is null or coalesce(p_guest->>'name','')='' or coalesce(p_guest->>'phone','') !~ '^[0-9]{10}$' or coalesce(p_guest->>'pin','') !~ '^[0-9]{6}$')
    then raise exception 'Add your name, a 10-digit mobile and a 6-digit pincode'; end if;
  q := quote_cart(p_persona);
  v_total := (q->>'total')::int + case when p_gift then 30 else 0 end;
  v_id := 'MK' || to_char(now(),'DDHH24MISS') || lpad((floor(random()*90)+10)::text,2,'0');
  insert into orders(id,persona,created_on,stage,pay,gift_wrap,subtotal,coupon_code,coupon_value,total,guest_name,guest_phone,ship_pin)
  values (v_id,p_persona,current_date,0,p_pay,p_gift,(q->>'subtotal')::int,q->>'coupon',(q->>'coupon_value')::int,v_total,
          p_guest->>'name',p_guest->>'phone',coalesce(p_guest->>'pin',(select pin from personas where key=p_persona)));
  insert into order_items(order_id,product_id,size,qty,unit_price)
    select v_id, ci.product_id, ci.size, ci.qty, p.price from cart_items ci join products p on p.id=ci.product_id
    where ci.persona=p_persona and not ci.saved_for_later order by ci.id;
  delete from cart_items where persona=p_persona and not saved_for_later;
  insert into events(persona,kind,detail) values (p_persona,'order_placed',jsonb_build_object('order',v_id,'total',v_total));
  return jsonb_build_object('id',v_id,'total',v_total);
end $$;

create or replace function public.request_return(p_item bigint, p_type text, p_reason text, p_to_size text default null, p_guarantee boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_persona text; v_trusted boolean; v_amount int; v_ret returns;
begin
  select o.persona, pe.trusted, oi.unit_price*oi.qty into v_persona, v_trusted, v_amount
    from order_items oi join orders o on o.id=oi.order_id join personas pe on pe.key=o.persona where oi.id=p_item;
  if v_persona is null then raise exception 'Order item not found'; end if;
  if p_type='exchange' and p_to_size is null then raise exception 'Pick the size you want instead'; end if;
  insert into returns(order_item_id,type,step,reason,to_size,instant,guarantee,amount,times)
  values (p_item,p_type,2,p_reason,p_to_size,(p_type='refund' and v_trusted),(p_type='exchange' and v_trusted and p_guarantee),v_amount,
          jsonb_build_array(current_date,current_date))
  returning * into v_ret;
  insert into events(persona,kind,detail) values (v_persona,'return_requested',jsonb_build_object('item',p_item,'type',p_type,'reason',p_reason));
  return to_jsonb(v_ret);
end $$;

-- Demo control: moves a return one step on. Trusted shoppers (and Fit Guarantee exchanges) complete at pickup.
create or replace function public.advance_return(p_return bigint)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r returns;
begin
  select * into r from returns where id=p_return for update;
  if r.id is null then raise exception 'Return not found'; end if;
  if r.step >= 4 then return to_jsonb(r); end if;
  r.step := r.step + 1;
  r.times := r.times || to_jsonb(current_date + 1);
  if r.step = 3 and (r.instant or r.guarantee) then r.step := 4; r.times := r.times || to_jsonb(current_date + 1); end if;
  update returns set step=r.step, times=r.times where id=r.id;
  return to_jsonb(r);
end $$;

create or replace function public.request_callback(p_order text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare t support_tickets; v_persona text;
begin
  select persona into v_persona from orders where id=p_order;
  if v_persona is null then raise exception 'Order not found'; end if;
  select * into t from support_tickets where order_id=p_order;
  if t.id is not null then return to_jsonb(t); end if;
  insert into support_tickets(id,order_id,persona,agent,status,call_by)
  values ('MK-T'||(floor(random()*9000)+1000)::int, p_order, v_persona, 'Kavya', 'Assigned', now() + interval '10 minutes') returning * into t;
  return to_jsonb(t);
end $$;

create or replace function public.update_persona(p_persona text, p_profile jsonb default null, p_notify jsonb default null, p_pin text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_pin is not null and p_pin !~ '^[0-9]{6}$' then raise exception 'Enter a 6-digit pincode'; end if;
  update personas set profile = coalesce(p_profile, profile), notify = coalesce(p_notify || '{"orders":true}'::jsonb, notify), pin = coalesce(p_pin, pin)
  where key = p_persona;
end $$;

-- Restores one shopper (or everyone) to the starting state saved in personas.seed, before a live demo.
create or replace function public.reset_demo(p_persona text default null)
returns void language plpgsql security definer set search_path = public as $$
declare pe record; o jsonb; it jsonb; v_item bigint;
begin
  for pe in select * from personas where p_persona is null or key=p_persona loop
    delete from support_tickets where persona=pe.key;
    delete from orders where persona=pe.key;
    delete from cart_items where persona=pe.key;
    delete from wishlist where persona=pe.key;
    update personas set profile = seed->'profile', notify='{"orders":true,"priceDrop":false,"offers":false}', pin = seed->>'pin' where key=pe.key;
    insert into cart_items(persona,product_id,size,qty) select pe.key,(x->>'id')::int,x->>'size',(x->>'qty')::int from jsonb_array_elements(coalesce(pe.seed->'cart','[]')) x;
    insert into wishlist(persona,product_id) select pe.key,(x#>>'{}')::int from jsonb_array_elements(coalesce(pe.seed->'wish','[]')) x;
    for o in select * from jsonb_array_elements(coalesce(pe.seed->'orders','[]')) loop
      insert into orders(id,persona,created_on,stage,pay,subtotal,total)
      values (o->>'id',pe.key,current_date - (o->>'daysAgo')::int,(o->>'stage')::int,coalesce(o->>'pay','upi'),
        (select coalesce(sum(p.price*(x->>'qty')::int),0) from jsonb_array_elements(o->'items') x join products p on p.id=(x->>'id')::int),
        (select coalesce(sum(p.price*(x->>'qty')::int),0) from jsonb_array_elements(o->'items') x join products p on p.id=(x->>'id')::int));
      for it in select * from jsonb_array_elements(o->'items') loop
        insert into order_items(order_id,product_id,size,qty,unit_price)
        values (o->>'id',(it->>'id')::int,it->>'size',(it->>'qty')::int,(select price from products where id=(it->>'id')::int)) returning id into v_item;
        if it ? 'ret' then
          insert into returns(order_item_id,type,step,reason,to_size,instant,guarantee,amount,times)
          values (v_item,it->'ret'->>'type',(it->'ret'->>'step')::int,it->'ret'->>'reason',it->'ret'->>'to',coalesce((it->'ret'->>'instant')::boolean,false),false,
            (select price from products where id=(it->>'id')::int)*(it->>'qty')::int,
            (select coalesce(jsonb_agg(to_jsonb(current_date - (d#>>'{}')::int)),'[]'::jsonb) from jsonb_array_elements(it->'ret'->'daysAgo') d));
        end if;
      end loop;
    end loop;
  end loop;
end $$;

revoke all on function public.quote_cart(text), public.place_order(text,text,boolean,jsonb), public.request_return(bigint,text,text,text,boolean), public.advance_return(bigint), public.request_callback(text), public.update_persona(text,jsonb,jsonb,text), public.reset_demo(text) from public;
grant execute on function public.quote_cart(text), public.place_order(text,text,boolean,jsonb), public.request_return(bigint,text,text,text,boolean), public.advance_return(bigint), public.request_callback(text), public.update_persona(text,jsonb,jsonb,text), public.reset_demo(text) to anon, authenticated;
