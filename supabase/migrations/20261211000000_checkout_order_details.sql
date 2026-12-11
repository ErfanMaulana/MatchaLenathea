alter table public.orders
  add column if not exists buyer_name text,
  add column if not exists order_type text not null default 'onsite',
  add column if not exists delivery_address text,
  add column if not exists whatsapp_number text;

alter table public.orders
  add constraint orders_order_type_check
    check (order_type in ('onsite', 'delivery')),
  add constraint orders_delivery_details_check
    check (
      order_type <> 'delivery'
      or (
        buyer_name is not null
        and length(btrim(buyer_name)) between 1 and 100
        and delivery_address is not null
        and length(btrim(delivery_address)) between 1 and 500
        and whatsapp_number is not null
        and length(whatsapp_number) <= 30
        and whatsapp_number ~ '^[0-9+() -]+$'
        and length(regexp_replace(whatsapp_number, '[^0-9]', '', 'g')) between 8 and 15
        and payment_method = 'QRIS'
      )
    );

drop function if exists public.place_pickup_order(text, jsonb);

create or replace function public.place_order(
  p_buyer_name text,
  p_order_type text,
  p_outlet text,
  p_delivery_address text,
  p_whatsapp_number text,
  p_payment_method text,
  p_items jsonb
)
returns table (reference text, total_idr integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_item jsonb;
  v_menu_item_id text;
  v_quantity integer;
  v_milk text;
  v_sugar text;
  v_item_price integer;
  v_line_price bigint;
  v_item_name text;
  v_category text;
  v_total bigint := 0;
  v_order_id uuid;
  v_buyer_name text := btrim(coalesce(p_buyer_name, ''));
  v_order_type text := coalesce(p_order_type, '');
  v_outlet text;
  v_delivery_address text;
  v_whatsapp_number text;
  v_phone_digits text;
  v_reference text := 'ML-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
begin
  if v_buyer_name = '' or char_length(v_buyer_name) > 100 then
    raise exception 'A valid buyer name is required.';
  end if;

  if v_order_type not in ('onsite', 'delivery') then
    raise exception 'Invalid order type.';
  end if;

  if v_order_type = 'onsite' then
    if coalesce(p_outlet, '') not in ('Senopati', 'Kota Kasablanka') then
      raise exception 'Invalid pickup outlet.';
    end if;
    if coalesce(p_payment_method, '') not in ('QRIS', 'Cash') then
      raise exception 'Invalid payment method for an onsite order.';
    end if;
    v_outlet := p_outlet;
    v_delivery_address := null;
    v_whatsapp_number := null;
  else
    if p_payment_method is distinct from 'QRIS' then
      raise exception 'Delivery orders must be paid by QRIS.';
    end if;

    v_delivery_address := btrim(coalesce(p_delivery_address, ''));
    if v_delivery_address = '' or char_length(v_delivery_address) > 500 then
      raise exception 'A valid delivery address is required.';
    end if;

    v_whatsapp_number := btrim(coalesce(p_whatsapp_number, ''));
    v_phone_digits := regexp_replace(v_whatsapp_number, '[^0-9]', '', 'g');
    if char_length(v_whatsapp_number) > 30
       or char_length(v_phone_digits) < 8
       or char_length(v_phone_digits) > 15 then
      raise exception 'A valid WhatsApp number is required.';
    end if;
    v_outlet := 'Delivery';
  end if;

  if p_items is null or coalesce(jsonb_typeof(p_items), '') <> 'array' then
    raise exception 'Order items must be an array.';
  end if;

  if jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 30 then
    raise exception 'Order must contain between 1 and 30 line items.';
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    if jsonb_typeof(v_item) <> 'object' then
      raise exception 'Invalid order item.';
    end if;

    v_menu_item_id := v_item ->> 'menuItemId';
    v_milk := coalesce(v_item ->> 'milk', 'fresh');
    v_sugar := coalesce(v_item ->> 'sugar', '100');
    if coalesce(v_item ->> 'quantity', '') !~ '^[0-9]{1,2}$' then
      raise exception 'Invalid item quantity.';
    end if;
    v_quantity := (v_item ->> 'quantity')::integer;
    if v_quantity < 1 or v_quantity > 99
       or v_milk not in ('fresh', 'oat')
       or v_sugar not in ('100', '50', '0') then
      raise exception 'Invalid item options.';
    end if;

    select name, price_idr, category
      into v_item_name, v_item_price, v_category
      from public.menu_items
      where id = v_menu_item_id and is_available = true
      for share;
    if not found then
      raise exception 'A menu item is unavailable.';
    end if;
    v_line_price := v_item_price::bigint
      + case when v_category = 'drink' and v_milk = 'oat' then 10000 else 0 end;
    v_total := v_total + (v_line_price * v_quantity);
    if v_total > 2147483647 then
      raise exception 'Order total exceeds the supported limit.';
    end if;
  end loop;

  insert into public.orders (
    reference,
    outlet,
    status,
    payment_status,
    payment_method,
    total_idr,
    buyer_name,
    order_type,
    delivery_address,
    whatsapp_number
  ) values (
    v_reference,
    v_outlet,
    'new',
    'unpaid',
    p_payment_method,
    v_total::integer,
    v_buyer_name,
    v_order_type,
    v_delivery_address,
    v_whatsapp_number
  ) returning id into v_order_id;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_menu_item_id := v_item ->> 'menuItemId';
    v_quantity := (v_item ->> 'quantity')::integer;
    v_milk := coalesce(v_item ->> 'milk', 'fresh');
    v_sugar := coalesce(v_item ->> 'sugar', '100');
    select name, price_idr, category
      into v_item_name, v_item_price, v_category
      from public.menu_items
      where id = v_menu_item_id and is_available = true;
    v_line_price := v_item_price::bigint
      + case when v_category = 'drink' and v_milk = 'oat' then 10000 else 0 end;

    insert into public.order_items (
      order_id, menu_item_id, product_name, quantity, unit_price_idr, milk, sugar
    ) values (
      v_order_id, v_menu_item_id, v_item_name, v_quantity, v_line_price::integer, v_milk, v_sugar
    );
  end loop;

  return query select v_reference, v_total::integer;
end;
$$;

revoke all on function public.place_order(text, text, text, text, text, text, jsonb) from public;
grant execute on function public.place_order(text, text, text, text, text, text, jsonb) to anon, authenticated;
