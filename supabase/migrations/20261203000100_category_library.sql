-- Reference data: the 26 ready-made categories (guide Appendix A.2).
-- In a migration (not seed.sql) because production needs it; seed.sql only runs on local resets.
insert into public.category_library (id, label, icon, default_amount, keywords, sort) values
  ('lunch','Lunch','lunch',8,'meal dreke dreka',1),
  ('fuel','Fuel','fuel',20,'gas petrol benzin nafte diesel',2),
  ('coffee','Coffee','coffee',2,'kafe espresso cafe',3),
  ('tools','Tools','tools',15,'hardware vegla',4),
  ('snacks','Snacks','snacks',3,'chips sweets',5),
  ('ride','Bus','ride',2,'transport taxi tram autobus',6),
  ('food','Eating out','food',12,'restaurant dinner pizza ushqim',7),
  ('groceries','Groceries','groceries',30,'market supermarket',8),
  ('cigarettes','Cigarettes','cigarettes',4,'cigarette cigar cigars smoke smoking tobacco vape duhan cigare',9),
  ('drinks','Drinks','drinks',5,'beer bar alcohol pije birre',10),
  ('gym','Gym','gym',25,'fitness sport palester',11),
  ('phone','Phone top-up','phone',10,'mobile credit telefon',12),
  ('pets','Pets','pets',12,'dog cat vet qen mace',13),
  ('gift','Gifts','gift',20,'present dhurate birthday',14),
  ('haircut','Haircut','haircut',8,'barber berber salon',15),
  ('medicine','Pharmacy','medicine',8,'medicine farmaci pills',16),
  ('clothes','Clothes','clothes',30,'shirt shoes rroba',17),
  ('parking','Parking','parking',2,'park garage',18),
  ('rent','Rent','rent',300,'house apartment qira',19),
  ('books','Books','books',12,'school study libra',20),
  ('fun','Fun','fun',10,'cinema games party',21),
  ('kids','Kids','kids',10,'children femije',22),
  ('bills','Bills','bills',40,'electricity water internet fatura',23),
  ('laptop','Software','laptop',20,'apps subscription',24),
  ('gear','Gear','gear',50,'camera equipment',25),
  ('bag','Client meal','bag',15,'business work',26)
on conflict (id) do update set
  label = excluded.label, icon = excluded.icon, default_amount = excluded.default_amount,
  keywords = excluded.keywords, sort = excluded.sort;
