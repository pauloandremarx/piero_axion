update public.products
set
  image_url = 'https://dummyimage.com/1200x1600/0a0a0a/f5f5f5.png&text=' ||
    regexp_replace(
      trim('Piero Axiom ' || coalesce(category, 'Produto') || ' ' || coalesce(subcategory, 'Premium') || ' ' || coalesce(sku, name, 'Item')),
      '[^a-zA-Z0-9]+',
      '+',
      'g'
    ),
  images = array[
    'https://dummyimage.com/1200x1600/0a0a0a/f5f5f5.png&text=' ||
    regexp_replace(
      trim('Piero Axiom ' || coalesce(category, 'Produto') || ' ' || coalesce(subcategory, 'Premium') || ' ' || coalesce(sku, name, 'Item')),
      '[^a-zA-Z0-9]+',
      '+',
      'g'
    )
  ],
  updated_at = timezone('utc'::text, now())
where
  image_url is null
  or btrim(image_url) = ''
  or image_url like '%source.unsplash.com%'
  or image_url like '%images.unsplash.com/source%'
  or image_url like '%placehold.co%';
