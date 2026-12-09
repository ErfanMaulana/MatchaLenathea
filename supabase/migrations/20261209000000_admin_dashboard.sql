create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.menu_items (
  id text primary key,
  menu_number text not null unique,
  name text not null,
  description text not null default '',
  category text not null check (category in ('drink', 'cake', 'cookie', 'dessert')),
  matcha_level smallint not null default 3 check (matcha_level between 1 and 5),
  price_idr integer not null check (price_idr > 0),
  badge text,
  art text not null default 'classic',
  image_path text not null default '',
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  outlet text not null,
  status text not null default 'new'
    check (status in ('new', 'processing', 'ready', 'completed', 'cancelled')),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'paid', 'refunded')),
  payment_method text not null default 'Pay at pickup',
  total_idr integer not null check (total_idr >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  menu_item_id text references public.menu_items (id) on delete set null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price_idr integer not null check (unit_price_idr >= 0),
  milk text,
  sugar text
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists order_items_order_id_idx on public.order_items (order_id);

create or replace function public.is_matcha_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_matcha_admin() from public;
grant execute on function public.is_matcha_admin() to authenticated;

alter table public.admin_users enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Admins can read their own admin membership" on public.admin_users;
create policy "Admins can read their own admin membership"
  on public.admin_users for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Public can read the menu" on public.menu_items;
create policy "Public can read the menu"
  on public.menu_items for select to anon, authenticated
  using (true);

drop policy if exists "Admins can manage menu items" on public.menu_items;
create policy "Admins can manage menu items"
  on public.menu_items for all to authenticated
  using ((select public.is_matcha_admin()))
  with check ((select public.is_matcha_admin()));

drop policy if exists "Admins can read orders" on public.orders;
create policy "Admins can read orders"
  on public.orders for select to authenticated
  using ((select public.is_matcha_admin()));

drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders"
  on public.orders for update to authenticated
  using ((select public.is_matcha_admin()))
  with check ((select public.is_matcha_admin()));

drop policy if exists "Admins can read order items" on public.order_items;
create policy "Admins can read order items"
  on public.order_items for select to authenticated
  using ((select public.is_matcha_admin()));

grant usage on schema public to anon, authenticated;
grant select on public.menu_items to anon;
grant select, insert, update, delete on public.menu_items to authenticated;
grant select on public.admin_users, public.orders, public.order_items to authenticated;
grant update on public.orders to authenticated;

insert into public.menu_items (
  id, menu_number, name, description, category, matcha_level,
  price_idr, badge, art, image_path, is_available
) values
  ('classic-ceremonial', '01', 'Classic Ceremonial Matcha Latte', 'Uji ceremonial matcha, whisked to order with silky milk.', 'drink', 4, 38000, 'House classic', 'classic', '/menu/Classic Ceremonial Matcha Latte.png', true),
  ('strawberry-matcha', '02', 'Iced Strawberry Matcha Latte', 'Fresh strawberry, creamy milk, and a vivid matcha pour.', 'drink', 3, 45000, 'Best seller', 'strawberry', '/menu/Iced Strawberry Matcha Latte.png', true),
  ('dirty-matcha', '03', 'Dirty Matcha Espresso', 'Deep-roasted espresso meets our bright Uji matcha.', 'drink', 5, 44000, null, 'espresso', '/menu/Dirty Matcha Espresso.png', true),
  ('einspanner', '04', 'Matcha Einspänner (Cream Top)', 'A bold matcha latte finished with a cloud of cream.', 'drink', 4, 46000, 'Cream top', 'cream', '/menu/Matcha Einspanner.png', true),
  ('yuzu-fizz', '05', 'Yuzu Matcha Fizz', 'Citrusy yuzu, sparkling water, and ceremonial matcha.', 'drink', 3, 42000, 'Bright & bubbly', 'yuzu', '/menu/Yuzu Matcha Fizz.png', true),
  ('usucha', '06', 'Pure Usucha (Hot / Iced)', 'Pure first-harvest Uji matcha. Nothing added, just whisked.', 'drink', 5, 40000, 'No milk', 'usucha', '/menu/Pure Usucha.png', true),
  ('swiss-roll', '07', 'Uji Matcha Swiss Roll Cake', 'Soft matcha sponge rolled around a light cream filling.', 'cake', 4, 42000, 'Baked daily', 'roll', '/menu/Uji Matcha Swiss Roll Cake.png', true),
  ('strawberry-shortcake', '08', 'Matcha Strawberry Shortcake', 'Tender matcha layers, fresh berries, and whipped cream.', 'cake', 3, 52000, null, 'shortcake', '/menu/Matcha Strawberry Shortcake.png', true),
  ('basque-cheesecake', '09', 'Matcha Burnt Basque Cheesecake', 'A gently bitter matcha centre with a caramelised top.', 'cake', 4, 55000, null, 'cheesecake', '/menu/Matcha Burnt Basque Cheesecake.png', true),
  ('soft-baked-cookie', '10', 'Soft-Baked Uji Matcha Cookie', 'Chewy at the centre, with a fragrant Uji matcha finish.', 'cookie', 4, 28000, null, 'cookie', '/menu/Soft-Baked Uji Matcha Cake.png', true),
  ('white-choco-cookie', '11', 'Matcha White Choco Macadamia', 'Buttery matcha cookie, white chocolate, and macadamia.', 'cookie', 3, 34000, null, 'macadamia', '/menu/Matcha White Choco Macadamia.png', true),
  ('soft-serve', '12', 'Matcha Soft Serve (Cup / Cone)', 'Silky, softly bitter matcha soft serve, made for slow days.', 'dessert', 3, 38000, 'Chilled treat', 'softserve', '/menu/Matcha Soft Serve.png', false)
on conflict (id) do nothing;

create or replace function public.place_pickup_order(
  p_outlet text,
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
  v_reference text := 'ML-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
begin
  if p_outlet not in ('Senopati', 'Kota Kasablanka') then
    raise exception 'Invalid pickup outlet.';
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
    reference, outlet, status, payment_status, payment_method, total_idr
  ) values (
    v_reference, p_outlet, 'new', 'unpaid', 'Pay at pickup', v_total::integer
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

revoke all on function public.place_pickup_order(text, jsonb) from public;
grant execute on function public.place_pickup_order(text, jsonb) to anon, authenticated;
