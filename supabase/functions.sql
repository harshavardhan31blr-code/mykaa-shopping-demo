-- Serenity server functions (v2). Totals and promises are computed here, so the shop cannot quietly change them. No DELETE anywhere: demo rows are archived.
create or replace function public.quote_cart(p_persona text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_sub int; v_mrp int; v_val int := 0; v_code text; c record; v_base int; v_cand int;
begin
  select coalesce(sum(p.price*ci.qty),0), coalesce(sum(p.mrp*ci.qty),0) into v_sub, v_mrp
    from cart_items ci join products p on p.id=ci.product_id where ci.persona=p_persona and not ci.saved_for_later and not ci.archived;
  for c in select * from coupons loop
    if c.cat is null then v_base := v_sub;
    else select coalesce(sum(p.price*ci.qty),0) into v_base from cart_items ci join products p on p.id=ci.product_id
         where ci.persona=p_persona and not ci.saved_for_later and not ci.archived and p.cat=c.cat; end if;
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
  if not exists (select 1 from cart_items where persona=p_persona and not saved_for_later and not archived) then raise exception 'Your bag is empty'; end if;
  if p_pay='cod' and exists (select 1 from cart_items ci join products p on p.id=ci.product_id where ci.persona=p_persona and not ci.saved_for_later and not ci.archived and not p.cod_available)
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
    where ci.persona=p_persona and not ci.saved_for_later and not ci.archived order by ci.id;
  update cart_items set archived = true where persona=p_persona and not saved_for_later and not archived;
  insert into events(persona,kind,detail) values (p_persona,'order_placed',jsonb_build_object('order',v_id,'total',v_total));
  return jsonb_build_object('id',v_id,'total',v_total);
end $$;


create or replace function public.request_return(p_item bigint, p_type text, p_reason text, p_to_size text default null, p_guarantee boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_persona text; v_amount int; v_ret returns;
begin
  select o.persona, oi.unit_price*oi.qty into v_persona, v_amount
    from order_items oi join orders o on o.id=oi.order_id where oi.id=p_item and not o.archived;
  if v_persona is null then raise exception 'Order item not found'; end if;
  if p_type not in ('refund','exchange') then raise exception 'Unknown return type'; end if;
  if p_type='exchange' and p_to_size is null then raise exception 'Pick the size you want instead'; end if;
  insert into returns(order_item_id,type,step,reason,to_size,instant,guarantee,amount,times)
  values (p_item,p_type,2,p_reason,p_to_size,(p_type='refund'),(p_type='exchange' and p_guarantee),v_amount,jsonb_build_array(current_date,current_date))
  on conflict (order_item_id) do update set type=excluded.type, step=2, reason=excluded.reason, to_size=excluded.to_size, instant=excluded.instant,
     guarantee=excluded.guarantee, amount=excluded.amount, times=excluded.times, verdict=null, verdict_note=null, archived=false
     where returns.archived
  returning * into v_ret;
  if v_ret.id is null then raise exception 'A return is already in progress for this item'; end if;
  insert into events(persona,kind,detail) values (v_persona,'return_requested',jsonb_build_object('item',p_item,'type',p_type,'reason',p_reason));
  return to_jsonb(v_ret);
end $$;

-- Doorstep Verdict: the courier checks the item at your door. Accepted there means final, and the refund (or new size) goes out at once.
create or replace function public.advance_return(p_return bigint)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r returns;
begin
  select * into r from returns where id=p_return and not archived for update;
  if r.id is null then raise exception 'Return not found'; end if;
  if r.step >= 4 then return to_jsonb(r); end if;
  if r.verdict = 'declined' then raise exception 'This return was declined at the door. Use the appeal instead.'; end if;
  r.step := 4; r.verdict := 'accepted';
  r.times := r.times || to_jsonb(current_date) || to_jsonb(current_date);
  update returns set step=r.step, verdict=r.verdict, times=r.times where id=r.id;
  return to_jsonb(r);
end $$;

create or replace function public.request_callback(p_order text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare t support_tickets; v_persona text; v_fast boolean;
begin
  select o.persona, p.trusted into v_persona, v_fast from orders o join personas p on p.key=o.persona where o.id=p_order and not o.archived;
  if v_persona is null then raise exception 'Order not found'; end if;
  select * into t from support_tickets where order_id=p_order and kind='callback' and resolved_at is null and not archived;
  if t.id is not null then return to_jsonb(t); end if;
  insert into support_tickets(id,order_id,persona,agent,status,call_by,kind,promised_at)
  values ('MK-T'||to_char(now(),'MISS')||(floor(random()*90)+10)::int, p_order, v_persona, 'Kavya', 'Calling you',
          now() + case when v_fast then interval '2 minutes' else interval '10 minutes' end, 'callback',
          now() + case when v_fast then interval '2 minutes' else interval '10 minutes' end) returning * into t;
  return to_jsonb(t);
end $$;

-- Refund Clock: every money problem becomes a case with a named owner and a promised deadline.
create or replace function public.open_case(p_order text, p_kind text, p_item bigint default null, p_note text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare t support_tickets; v_persona text; v_amount int; v_agent text; v_status text; v_due interval; v_stage int := 1;
begin
  select persona into v_persona from orders where id=p_order and not archived;
  if v_persona is null then raise exception 'Order not found'; end if;
  if p_item is not null and not exists (select 1 from order_items where id=p_item and order_id=p_order) then raise exception 'Item is not in this order'; end if;
  if p_kind not in ('appeal','replacement','authenticity','refund') then raise exception 'Unknown case type'; end if;
  select * into t from support_tickets where order_id=p_order and kind=p_kind and item_id is not distinct from p_item and resolved_at is null and not archived;
  if t.id is not null then return to_jsonb(t); end if;
  if p_kind='appeal' then
    if not exists (select 1 from returns where order_item_id=p_item and verdict='declined' and not archived) then raise exception 'Only a return declined at the door can be appealed'; end if;
    v_agent := 'Kavya'; v_status := 'Kavya is reviewing your doorstep photos'; v_due := interval '24 hours';
  elsif p_kind='replacement' then
    v_agent := 'Arjun'; v_status := 'Replacement shipped. Keep the parcel, no pickup needed.'; v_due := interval '1 day'; v_stage := 2;
  elsif p_kind='authenticity' then
    select unit_price*qty into v_amount from order_items where id=p_item;
    insert into returns(order_item_id,type,step,reason,instant,amount,times,verdict)
    values (p_item,'refund',4,'Suspected fake (Doubt it? claim)',true,coalesce(v_amount,0),jsonb_build_array(current_date,current_date,current_date,current_date),'accepted')
    on conflict (order_item_id) do update set type='refund', step=4, reason=excluded.reason, instant=true, amount=excluded.amount, times=excluded.times, verdict='accepted', archived=false;
    v_agent := 'Meera'; v_status := 'Refunded now. The brand lab is testing your unit.'; v_due := interval '7 days'; v_stage := 2;
  else
    v_agent := 'Arjun'; v_status := 'Arjun is checking where your money is'; v_due := interval '48 hours';
  end if;
  insert into support_tickets(id,order_id,persona,agent,status,call_by,kind,item_id,promised_at,stage,note)
  values ('MK-C'||to_char(now(),'MISS')||(floor(random()*90)+10)::int, p_order, v_persona, v_agent, v_status, now()+v_due, p_kind, p_item, now()+v_due, v_stage, p_note)
  returning * into t;
  insert into events(persona,kind,detail) values (v_persona,'case_opened',jsonb_build_object('case',t.id,'kind',p_kind));
  return to_jsonb(t);
end $$;

-- Demo control: moves a case one step on (an appeal is accepted and refunded, a replacement arrives, the lab reports back).
create or replace function public.advance_case(p_case text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare t support_tickets;
begin
  select * into t from support_tickets where id=p_case and not archived for update;
  if t.id is null then raise exception 'Case not found'; end if;
  if t.resolved_at is not null or t.stage >= 3 then return to_jsonb(t); end if;
  if t.kind='appeal' then
    update returns set verdict='accepted', verdict_note='Accepted on appeal after a human review', step=4, times=times || to_jsonb(current_date) where order_item_id=t.item_id;
    t.stage := 3; t.status := 'Appeal accepted by Kavya. Refund sent to your bank / UPI.';
  elsif t.kind='replacement' then t.stage := 3; t.status := 'Replacement delivered.';
  elsif t.kind='authenticity' then t.stage := 3; t.status := 'Lab result: the unit was not genuine. Supplier removed, your refund stays.';
  elsif t.kind='callback' then t.stage := 3; t.status := 'Kavya called you.';
  else t.stage := t.stage + 1; t.status := case when t.stage >= 3 then 'Money found and sent back to you.' else 'Arjun has traced the payment.' end;
  end if;
  update support_tickets set stage=t.stage, status=t.status where id=t.id;
  return to_jsonb(t);
end $$;

-- Only the shopper closes a case. If we missed the promised time, ₹25 per full day late is paid to the original payment method.
create or replace function public.resolve_case(p_case text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare t support_tickets;
begin
  select * into t from support_tickets where id=p_case and not archived for update;
  if t.id is null then raise exception 'Case not found'; end if;
  if t.resolved_at is not null then return to_jsonb(t); end if;
  t.resolved_at := now();
  t.late_paid := case when t.kind = 'callback' then 0 else 25 * greatest(0, floor(extract(epoch from (now() - coalesce(t.promised_at, now()))) / 86400))::int end;
  t.status := 'Closed by you';
  update support_tickets set resolved_at=t.resolved_at, late_paid=t.late_paid, status=t.status, stage=greatest(stage,3) where id=t.id;
  return to_jsonb(t);
end $$;

create or replace function public.update_persona(p_persona text, p_profile jsonb default null, p_notify jsonb default null, p_pin text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_pin is not null and p_pin !~ '^[0-9]{6}$' then raise exception 'Enter a 6-digit pincode'; end if;
  update personas set profile = coalesce(p_profile, profile), notify = coalesce(p_notify || '{"orders":true}'::jsonb, notify), pin = coalesce(p_pin, pin)
  where key = p_persona;
end $$;

-- Restores one shopper (or everyone) to the starting state saved in personas.seed. Old demo rows are archived, never deleted.
create or replace function public.reset_demo(p_persona text default null)
returns void language plpgsql security definer set search_path = public as $$
declare pe record; o jsonb; it jsonb; c jsonb; v_item bigint; v_new boolean;
begin
  for pe in select * from personas where p_persona is null or key=p_persona loop
    update support_tickets set archived = true where persona=pe.key;
    update orders set archived = true where persona=pe.key;
    update returns set archived = true where order_item_id in (select oi.id from order_items oi join orders od on od.id=oi.order_id where od.persona=pe.key);
    update cart_items set archived = true where persona=pe.key;
    update wishlist set archived = true where persona=pe.key;
    update personas set profile = seed->'profile', notify='{"orders":true,"priceDrop":false,"offers":false}', pin = seed->>'pin' where key=pe.key;
    insert into cart_items(persona,product_id,size,qty) select pe.key,(x->>'id')::int,x->>'size',(x->>'qty')::int from jsonb_array_elements(coalesce(pe.seed->'cart','[]')) x;
    insert into wishlist(persona,product_id) select pe.key,(x#>>'{}')::int from jsonb_array_elements(coalesce(pe.seed->'wish','[]')) x
      on conflict (persona,product_id) do update set archived=false, created_at=now();
    for o in select * from jsonb_array_elements(coalesce(pe.seed->'orders','[]')) loop
      v_new := not exists (select 1 from orders where id=o->>'id');
      insert into orders(id,persona,created_on,stage,pay,subtotal,total)
      values (o->>'id',pe.key,current_date - (o->>'daysAgo')::int,(o->>'stage')::int,coalesce(o->>'pay','upi'),
        (select coalesce(sum(p.price*(x->>'qty')::int),0) from jsonb_array_elements(o->'items') x join products p on p.id=(x->>'id')::int),
        (select coalesce(sum(p.price*(x->>'qty')::int),0) from jsonb_array_elements(o->'items') x join products p on p.id=(x->>'id')::int))
      on conflict (id) do update set archived=false, stage=excluded.stage, created_on=excluded.created_on, pay=excluded.pay, total=excluded.total, subtotal=excluded.subtotal;
      for it in select * from jsonb_array_elements(o->'items') loop
        if v_new then
          insert into order_items(order_id,product_id,size,qty,unit_price)
          values (o->>'id',(it->>'id')::int,it->>'size',(it->>'qty')::int,(select price from products where id=(it->>'id')::int)) returning id into v_item;
        else
          select id into v_item from order_items where order_id=o->>'id' and product_id=(it->>'id')::int order by id limit 1;
        end if;
        if it ? 'ret' then
          insert into returns(order_item_id,type,step,reason,to_size,instant,guarantee,amount,times,verdict,verdict_note)
          values (v_item,it->'ret'->>'type',(it->'ret'->>'step')::int,it->'ret'->>'reason',it->'ret'->>'to',coalesce((it->'ret'->>'instant')::boolean,false),false,
            (select price from products where id=(it->>'id')::int)*(it->>'qty')::int,
            (select coalesce(jsonb_agg(to_jsonb(current_date - (d#>>'{}')::int)),'[]'::jsonb) from jsonb_array_elements(it->'ret'->'daysAgo') d),
            it->'ret'->>'verdict', it->'ret'->>'verdictNote')
          on conflict (order_item_id) do update set type=excluded.type, step=excluded.step, reason=excluded.reason, to_size=excluded.to_size,
            instant=excluded.instant, guarantee=false, amount=excluded.amount, times=excluded.times, verdict=excluded.verdict, verdict_note=excluded.verdict_note, archived=false;
        end if;
      end loop;
    end loop;
    for c in select * from jsonb_array_elements(coalesce(pe.seed->'cases','[]')) loop
      select oi.id into v_item from order_items oi where oi.order_id=c->>'order' and oi.product_id=(c->>'item')::int order by oi.id limit 1;
      insert into support_tickets(id,order_id,persona,agent,status,call_by,kind,item_id,opened_at,promised_at,stage,note)
      values (c->>'id', c->>'order', pe.key, c->>'agent', c->>'status', now() - make_interval(hours => (c->>'promisedHours')::int), c->>'kind', v_item,
              now() - make_interval(hours => (c->>'openedHours')::int), now() - make_interval(hours => (c->>'promisedHours')::int), (c->>'stage')::int, c->>'note')
      on conflict (id) do update set archived=false, status=excluded.status, call_by=excluded.call_by, item_id=excluded.item_id, opened_at=excluded.opened_at,
        promised_at=excluded.promised_at, stage=excluded.stage, note=excluded.note, resolved_at=null, late_paid=0, agent=excluded.agent, kind=excluded.kind;
    end loop;
  end loop;
end $$;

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
grant execute on function public.quote_cart(text), public.place_order(text,text,boolean,jsonb), public.request_return(bigint,text,text,text,boolean), public.advance_return(bigint), public.request_callback(text), public.open_case(text,text,bigint,text), public.advance_case(text), public.resolve_case(text), public.update_persona(text,jsonb,jsonb,text), public.reset_demo(text), public.bootstrap_catalog(jsonb) to anon, authenticated;
