-- Safe to rerun: existing owner edits are not overwritten.
insert into public.categories (id, name, slug, description, sort_order) values
('10000000-0000-4000-8000-000000000001','Women','women','Modern silhouettes for every day.',1),
('10000000-0000-4000-8000-000000000002','Men','men','Easy layers with considered details.',2),
('10000000-0000-4000-8000-000000000003','Kids','kids','Comfort made for movement.',3),
('10000000-0000-4000-8000-000000000004','Accessories','accessories','The finishing touches.',4)
on conflict (id) do nothing;

insert into public.products (
 id, category_id, name, slug, short_description, description, price_inr, compare_at_price_inr,
 primary_image_url, image_position, sizes, colors, fabric, care, featured, in_stock, is_published
) values
('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','Aira Relaxed Midi Dress','aira-relaxed-midi-dress','An easy statement in rich wine cotton.','A fluid midi dress with a gentle waist and soft movement. Designed to carry you from slow afternoons to evenings out.',3890,4490,'/product-sheet-1.png','0% 0%',array['XS','S','M','L','XL'],array['Burgundy'],'Cotton blend','Cold wash inside out',true,true,true),
('20000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002','Rehan Textured Overshirt','rehan-textured-overshirt','A lightweight layer with quiet structure.','The textured overshirt brings shape without stiffness. Layer it over a tee or wear it buttoned for a clean look.',3290,null,'/product-sheet-1.png','100% 0%',array['S','M','L','XL','XXL'],array['Cream'],'Textured cotton','Gentle machine wash',true,true,true),
('20000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000001','Mira Tailored Blazer','mira-tailored-blazer','Sharp lines with room to move.','A relaxed tailored blazer for the pieces you return to most. Subtle shoulder structure and a comfortable drape.',5490,6290,'/product-sheet-1.png','0% 100%',array['XS','S','M','L','XL'],array['Charcoal'],'Soft suiting blend','Dry clean recommended',true,true,true),
('20000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000001','Tara Linen Co-ord','tara-linen-co-ord','An airy matching set for warm days.','A relaxed shirt and trouser set in a breathable linen blend. Wear together or style each piece your own way.',4690,null,'/product-sheet-1.png','100% 100%',array['XS','S','M','L','XL'],array['Ivory'],'Linen blend','Cold gentle wash',false,true,true),
('20000000-0000-4000-8000-000000000005','10000000-0000-4000-8000-000000000002','Kabir Everyday Shirt','kabir-everyday-shirt','Crisp, effortless and easy to style.','A regular fit shirt cut for everyday comfort with refined collar and cuff details.',2490,null,'/product-sheet-2.png','0% 0%',array['S','M','L','XL','XXL'],array['Sky','White'],'Pure cotton','Machine wash cold',false,true,true),
('20000000-0000-4000-8000-000000000006','10000000-0000-4000-8000-000000000003','Little Days Play Set','little-days-play-set','Soft layers ready for big adventures.','An easy two-piece set made with soft breathable fabric for active little days.',1890,2190,'/product-sheet-2.png','100% 0%',array['2Y','4Y','6Y','8Y'],array['Sage'],'Cotton jersey','Machine wash cold',false,true,true),
('20000000-0000-4000-8000-000000000007','10000000-0000-4000-8000-000000000001','Nisha Pleated Skirt','nisha-pleated-skirt','Movement in every step.','A softly pleated midi skirt that balances everyday ease with a polished finish.',2790,null,'/product-sheet-2.png','0% 100%',array['XS','S','M','L','XL'],array['Mocha'],'Viscose blend','Cold gentle wash',false,true,true),
('20000000-0000-4000-8000-000000000008','10000000-0000-4000-8000-000000000004','Everyday Canvas Tote','everyday-canvas-tote','The carry-everywhere finishing touch.','A roomy canvas tote with a clean shape and comfortable handles for everyday essentials.',1490,null,'/product-sheet-2.png','100% 100%',array['One size'],array['Natural'],'Heavyweight canvas','Spot clean',false,true,true)
on conflict (id) do nothing;
