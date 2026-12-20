-- Butter & Banana: starting menu. Runs once, after schema.sql.
insert into public.treats (id, name, category, price, stock, image_path) values
  (1,  'Classic Banana Bread',        'Breads',            17.99,  5, 'classic-banana-bread.jpg'),
  (2,  'Chocolate Chip Banana Bread', 'Breads',            19.99, 10, 'chocolate-chip-banana-bread.jpg'),
  (3,  'Walnut Banana Bread',         'Breads',            18.99,  0, 'walnut-banana-bread.jpg'),
  (4,  'Honey Vanilla Banana Bread',  'Breads',            21.99,  5, null),
  (5,  'Sunshine Lemon Banana Bread', 'Breads',            25.99, 10, 'sunshine-lemon-banana-bread.jpg'),
  (6,  'Golden Butter Pecan Loaf',    'Breads',            19.99,  0, null),
  (7,  'Midnight Chunk',              'Signature Cookies',  5.99,  3, null),
  (8,  'Warm Hug Peanut Butter',      'Signature Cookies',  7.99,  8, null),
  (9,  'Golden Butter Pecan',         'Signature Cookies',  9.99,  3, null),
  (10, 'Sunshine Lemon Sugar',        'Signature Cookies', 14.99,  0, null),
  (11, 'Brown Sugar Shortbread',      'Signature Cookies', 11.99,  3, null),
  (12, 'Strawberry Blush Linzer',     'Sandwich Cookies',  29.99,  3, 'strawberry-blush-linzer.jpg'),
  (13, 'Dulce de Leche Linzer',       'Sandwich Cookies',  31.99,  0, 'dulce-de-leche-linzer.jpg'),
  (14, 'Lemon Bars',                  'Bars & Squares',    21.99,  5, 'lemon-bars.jpg'),
  (15, 'Lemon Blueberry Squares',     'Bars & Squares',    23.99,  4, 'blueberry-lemon.jpg'),
  (16, 'Coffee Cake Squares',         'Bars & Squares',    25.99,  0, null),
  (17, 'Pecan Squares',               'Bars & Squares',    33.99,  2, 'pecan-squares.jpg');

-- Baker's Pick
update public.treats
set is_featured = true,
    featured_note = 'My grandmother''s recipe, baked low and slow until the top cracks just right. Perfect with your morning coffee.'
where id = 1;

-- These IDs were chosen by hand, so the ID counter moves past them.
-- Without this, the next new treat would try to use ID 1 and fail.
select setval(pg_get_serial_sequence('public.treats', 'id'), (select max(id) from public.treats));
