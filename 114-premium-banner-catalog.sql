begin;
set local lock_timeout = '5s';
lock table odokativno_private.shop_items in share row exclusive mode;
do $$
declare
    r record;
begin
    for r in select * from (values
        ('banner_animated_liquid_gold','banner_animated_sakura','Sakura','Ružičaste latice uz rijeku.',3000),
        ('banner_animated_liquid_chrome','banner_animated_night_ride','Night Ride','Noćna vožnja vlakom kroz grad.',3000),
        ('banner_animated_silk_noir','banner_animated_cozy_night','Cozy Night','Topla kućica u snježnoj noći.',3500)
    ) as m(old_code,new_code,new_name,new_description,expected_price)
    loop
        if exists (select 1 from odokativno_private.shop_items where code = r.new_code) then
            raise exception 'Novi identifikator vec postoji: %',r.new_code;
        end if;
        if not exists (
            select 1 from odokativno_private.shop_items
            where code = r.old_code and item_type = 'banner'
              and collection_key = 'animated' and rarity = 'mythic'
              and price = r.expected_price and not is_active and not is_featured
              and image_path is null and image_credit is null
              and image_source_url is null and image_license is null
        ) or exists (select 1 from odokativno_private.player_inventory where item_code = r.old_code)
          or exists (select 1 from odokativno_private.player_equipment where item_code = r.old_code)
          or exists (select 1 from public.coin_transactions where source = 'shop_purchase' and source_key = r.old_code)
        then
            raise exception 'Predmet nije prazan draft: %',r.old_code;
        end if;
        update odokativno_private.shop_items
        set code = r.new_code, style_key = substring(r.new_code from 8),
            name = r.new_name, description = r.new_description
        where code = r.old_code;
    end loop;
end;
$$;
commit;
select code,name,rarity,price,is_active from odokativno_private.shop_items
where code in ('banner_animated_sakura','banner_animated_night_ride','banner_animated_cozy_night') order by sort_order;
