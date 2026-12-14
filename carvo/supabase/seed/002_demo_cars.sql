-- Dev only. Needs one signed-up user. Creates ACTIVE demo listings (no images) owned by the first profile.
insert into cars (slug,seller_id,brand_id,model_id,year,mileage_km,transmission,fuel,engine_cc,body_type,condition,exterior_color,price_egp,city,contact_name,contact_phone,status,description)
select 'demo-'||m.id||'-'||g, p.id, m.brand_id, m.id, 2016+(g%8), 30000+g*9000, case when g%2=0 then 'automatic' else 'manual' end, 'petrol', 1600, 'sedan', 'good', 'White',
 350000+m.id*45000+g*12000, (array['Cairo','Giza','Alexandria','Mansoura'])[1+g%4], p.full_name, '01012345678', 'active', 'Demo listing for development.'
from models m cross join generate_series(1,2) g cross join (select id, full_name from profiles limit 1) p on conflict do nothing;
