begin;
set local lock_timeout = '5s';
lock table odokativno_private.shop_items in share row exclusive mode;
do $$
declare
    v_codes text[] := array[
        'banner_animated_ocean_motion',
        'banner_animated_snowfall',
        'banner_animated_city_rain',
        'banner_animated_sunset_drive',
        'banner_animated_autumn_breeze',
        'banner_animated_waterfall',
        'banner_animated_fireflies',
        'banner_animated_sakura',
        'banner_animated_night_ride',
        'banner_animated_prism',
        'banner_animated_cozy_night',
        'banner_animated_night_city',
        'banner_animated_ocean_glow',
        'banner_animated_golden_hour',
        'banner_animated_diamond_flow'
    ];
    v_ready integer;
begin
    select count(*) into v_ready
    from odokativno_private.shop_items
    where code = any(v_codes) and item_type = 'banner'
      and collection_key = 'animated'
      and rarity in ('legendary','mythic')
      and image_path ~ ('^shop/banners/animated/' || replace(substring(code from 8), '_', '-') || '-p[a-f0-9]{12}-[a-f0-9]{12}[.]webp$')
      and image_source_url like 'https://%'
      and nullif(trim(image_credit),'') is not null
      and image_license = 'AI-GENERATED';
    if v_ready <> 15 then
        raise exception 'Aktivacija prekinuta. Spremno je % od 15 bannera.',v_ready;
    end if;
    update odokativno_private.shop_items set is_active = true
    where code = any(v_codes) and item_type = 'banner'
      and collection_key = 'animated' and not is_active;
end;
$$;
commit;
select rarity,count(*) as total_items,count(*) filter (where is_active) as active_items
from odokativno_private.shop_items where item_type = 'banner' and collection_key = 'animated'
group by rarity order by case rarity when 'epic' then 1 when 'legendary' then 2 when 'mythic' then 3 end;
