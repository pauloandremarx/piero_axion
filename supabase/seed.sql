truncate table payments, order_items, orders, products restart identity cascade;

with generated_products as (
  select
    idx,
    case when idx <= 50 then 'Homem' else 'Mulher' end as category,
    case
      when mod(idx - 1, 3) = 0 then 'Camisa'
      when mod(idx - 1, 3) = 1 then 'Vestido'
      else 'Chapéu'
    end as subcategory
  from generate_series(1, 100) as idx
),
catalog as (
  select
    idx,
    category,
    subcategory,
    row_number() over (partition by category, subcategory order by idx) as item_index
  from generated_products
)
insert into products (
  name,
  slug,
  description,
  price,
  image_url,
  images,
  category,
  subcategory,
  stock,
  sku,
  active,
  featured,
  exclusive,
  details,
  sizes,
  created_at,
  updated_at
)
select
  case
    when category = 'Homem' and subcategory = 'Camisa' then
      (array[
        'Camisa Linho Atlas',
        'Camisa Tricoline Duna',
        'Camisa Oxford Basalto',
        'Camisa Resort Cedro',
        'Camisa Off White Marfim',
        'Camisa Minimal Nilo',
        'Camisa Manga Curta Solaris',
        'Camisa Gola Padre Siroco',
        'Camisa Premium Horizonte',
        'Camisa Linho Boreal',
        'Camisa Estruturada Cairo',
        'Camisa Nobre Graphite',
        'Camisa Relax Siena',
        'Camisa Textura Canyon',
        'Camisa Resort Opala',
        'Camisa Signature Vulcano',
        'Camisa Studio Índigo'
      ])[item_index]
    when category = 'Homem' and subcategory = 'Vestido' then
      (array[
        'Thobe Contemporaneo Areia',
        'Thobe Preto Noturno',
        'Vestido Longo Majlis',
        'Thobe Linho Oasis',
        'Vestido Urbano Safa',
        'Thobe Alfaiataria Noor',
        'Vestido Fluido Emir',
        'Thobe Signature Tabaco',
        'Vestido Longo Saara',
        'Thobe Minimal Cedro',
        'Vestido Atelier Kadar',
        'Thobe Imperial Fumo',
        'Vestido Reto Onyx',
        'Thobe Duna Suprema',
        'Vestido Horizon Zafir',
        'Thobe Gala Moka',
        'Vestido Contorno Atlas'
      ])[item_index]
    when category = 'Homem' and subcategory = 'Chapéu' then
      (array[
        'Chapeu Fedora Bronze',
        'Chapeu Panama Porto',
        'Chapeu Feltro Sombra',
        'Chapeu Aba Curta Cedro',
        'Chapeu Safari Deserto',
        'Chapeu Palha Riviera',
        'Chapeu Canvas Terracota',
        'Chapeu Urbano Eclipse',
        'Chapeu Fedora Mercurio',
        'Chapeu Panama Mineral',
        'Chapeu Feltro Ardósia',
        'Chapeu Aba Curva Mogno',
        'Chapeu Safari Cacau',
        'Chapeu Palha Delta',
        'Chapeu Canvas Titan',
        'Chapeu Urbano Granito'
      ])[item_index]
    when category = 'Mulher' and subcategory = 'Camisa' then
      (array[
        'Camisa Seda Aurora',
        'Camisa Acetinada Veneza',
        'Camisa Organza Halo',
        'Camisa Oversized Luar',
        'Camisa Linho Rose',
        'Camisa Off White Mirage',
        'Camisa Resort Perola',
        'Camisa Alfaiataria Brisa',
        'Camisa Texturizada Iris',
        'Camisa Seda Celeste',
        'Camisa Sculpt Amêndoa',
        'Camisa Off White Névoa',
        'Camisa Fluent Rosé',
        'Camisa Atelier Vanilla',
        'Camisa Organza Cobre',
        'Camisa Leve Magnólia',
        'Camisa Signature Baunilha'
      ])[item_index]
    when category = 'Mulher' and subcategory = 'Vestido' then
      (array[
        'Vestido Midi Safira',
        'Vestido Longo Nacre',
        'Vestido Slip Aurora',
        'Vestido Tule Bruma',
        'Vestido Festa Eclipse',
        'Vestido Resort Dourado',
        'Vestido Seda Pistache',
        'Vestido Minimal Cassis',
        'Vestido Atelier Orquidea',
        'Vestido Crepe Tulipa',
        'Vestido Longo Pétala',
        'Vestido Noite Âmbar',
        'Vestido Cetim Peônia',
        'Vestido Linha Champagne',
        'Vestido Corte Verbena',
        'Vestido Solar Camélia',
        'Vestido Studio Aurora',
        'Vestido Gala Neroli'
      ])[item_index]
    else
      (array[
        'Chapeu Fedora Rose',
        'Chapeu Aba Larga Siena',
        'Chapeu Palha Capri',
        'Chapeu Feltro Noz',
        'Chapeu Bucket Marfim',
        'Chapeu Resort Ambar',
        'Chapeu Urbano Lua',
        'Chapeu Estruturado Perola',
        'Chapeu Fedora Camélia',
        'Chapeu Aba Larga Latte',
        'Chapeu Palha Positano',
        'Chapeu Feltro Avelã',
        'Chapeu Bucket Nuvem',
        'Chapeu Resort Dália',
        'Chapeu Urbano Arezzo',
        'Chapeu Estruturado Opalina'
      ])[item_index]
  end as name,
  lower(
    regexp_replace(
      case
        when category = 'Homem' and subcategory = 'Camisa' then
          (array[
            'camisa-linho-atlas',
            'camisa-tricoline-duna',
            'camisa-oxford-basalto',
            'camisa-resort-cedro',
            'camisa-off-white-marfim',
            'camisa-minimal-nilo',
            'camisa-manga-curta-solaris',
            'camisa-gola-padre-siroco',
            'camisa-premium-horizonte',
            'camisa-linho-boreal',
            'camisa-estruturada-cairo',
            'camisa-nobre-graphite',
            'camisa-relax-siena',
            'camisa-textura-canyon',
            'camisa-resort-opala',
            'camisa-signature-vulcano',
            'camisa-studio-indigo'
          ])[item_index]
        when category = 'Homem' and subcategory = 'Vestido' then
          (array[
            'thobe-contemporaneo-areia',
            'thobe-preto-noturno',
            'vestido-longo-majlis',
            'thobe-linho-oasis',
            'vestido-urbano-safa',
            'thobe-alfaiataria-noor',
            'vestido-fluido-emir',
            'thobe-signature-tabaco',
            'vestido-longo-saara',
            'thobe-minimal-cedro',
            'vestido-atelier-kadar',
            'thobe-imperial-fumo',
            'vestido-reto-onyx',
            'thobe-duna-suprema',
            'vestido-horizon-zafir',
            'thobe-gala-moka',
            'vestido-contorno-atlas'
          ])[item_index]
        when category = 'Homem' and subcategory = 'Chapéu' then
          (array[
            'chapeu-fedora-bronze',
            'chapeu-panama-porto',
            'chapeu-feltro-sombra',
            'chapeu-aba-curta-cedro',
            'chapeu-safari-deserto',
            'chapeu-palha-riviera',
            'chapeu-canvas-terracota',
            'chapeu-urbano-eclipse',
            'chapeu-fedora-mercurio',
            'chapeu-panama-mineral',
            'chapeu-feltro-ardosia',
            'chapeu-aba-curva-mogno',
            'chapeu-safari-cacau',
            'chapeu-palha-delta',
            'chapeu-canvas-titan',
            'chapeu-urbano-granito'
          ])[item_index]
        when category = 'Mulher' and subcategory = 'Camisa' then
          (array[
            'camisa-seda-aurora',
            'camisa-acetinada-veneza',
            'camisa-organza-halo',
            'camisa-oversized-luar',
            'camisa-linho-rose',
            'camisa-off-white-mirage',
            'camisa-resort-perola',
            'camisa-alfaiataria-brisa',
            'camisa-texturizada-iris',
            'camisa-seda-celeste',
            'camisa-sculpt-amendoa',
            'camisa-off-white-nevoa',
            'camisa-fluent-rose',
            'camisa-atelier-vanilla',
            'camisa-organza-cobre',
            'camisa-leve-magnolia',
            'camisa-signature-baunilha'
          ])[item_index]
        when category = 'Mulher' and subcategory = 'Vestido' then
          (array[
            'vestido-midi-safira',
            'vestido-longo-nacre',
            'vestido-slip-aurora',
            'vestido-tule-bruma',
            'vestido-festa-eclipse',
            'vestido-resort-dourado',
            'vestido-seda-pistache',
            'vestido-minimal-cassis',
            'vestido-atelier-orquidea',
            'vestido-crepe-tulipa',
            'vestido-longo-petala',
            'vestido-noite-ambar',
            'vestido-cetim-peonia',
            'vestido-linha-champagne',
            'vestido-corte-verbena',
            'vestido-solar-camelia',
            'vestido-studio-aurora',
            'vestido-gala-neroli'
          ])[item_index]
        else
          (array[
            'chapeu-fedora-rose',
            'chapeu-aba-larga-siena',
            'chapeu-palha-capri',
            'chapeu-feltro-noz',
            'chapeu-bucket-marfim',
            'chapeu-resort-ambar',
            'chapeu-urbano-lua',
            'chapeu-estruturado-perola',
            'chapeu-fedora-camelia',
            'chapeu-aba-larga-latte',
            'chapeu-palha-positano',
            'chapeu-feltro-avela',
            'chapeu-bucket-nuvem',
            'chapeu-resort-dalia',
            'chapeu-urbano-arezzo',
            'chapeu-estruturado-opalina'
          ])[item_index]
      end || '-' || lpad(idx::text, 3, '0'),
      '[^a-z0-9-]+',
      '-',
      'g'
    )
  ) as slug,
  case
    when subcategory = 'Camisa' then
      'Peça construída para um guarda-roupa contemporâneo, com caimento preciso, toque confortável e leitura sofisticada para uso diário.'
    when subcategory = 'Vestido' then
      'Modelagem fluida com acabamento premium, presença elegante e proposta pensada para ocasiões especiais e composições editoriais.'
    else
      'Acessório de moda com estrutura refinada, proteção leve e visual marcante para completar produções urbanas e resort.'
  end as description,
  case
    when category = 'Homem' and subcategory = 'Camisa' then 269 + (item_index * 24)
    when category = 'Homem' and subcategory = 'Vestido' then 489 + (item_index * 39)
    when category = 'Homem' and subcategory = 'Chapéu' then 189 + (item_index * 19)
    when category = 'Mulher' and subcategory = 'Camisa' then 299 + (item_index * 26)
    when category = 'Mulher' and subcategory = 'Vestido' then 579 + (item_index * 48)
    else 209 + (item_index * 21)
  end::numeric(10, 2) as price,
  case
    when category = 'Homem' and subcategory = 'Camisa' then
      (array[
        'https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1621072156002-e2fccdc0b176?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=1200&q=80'
      ])[1 + mod(item_index - 1, 3)]
    when category = 'Homem' and subcategory = 'Vestido' then
      (array[
        'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&w=1200&q=80'
      ])[1 + mod(item_index - 1, 3)]
    when category = 'Homem' and subcategory = 'Chapéu' then
      (array[
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=1200&q=80'
      ])[1 + mod(item_index - 1, 3)]
    when category = 'Mulher' and subcategory = 'Camisa' then
      (array[
        'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1551232864-3f0890e580d9?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=80'
      ])[1 + mod(item_index - 1, 3)]
    when category = 'Mulher' and subcategory = 'Vestido' then
      (array[
        'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1200&q=80'
      ])[1 + mod(item_index - 1, 3)]
    else
      (array[
        'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80'
      ])[1 + mod(item_index - 1, 3)]
  end as image_url,
  array[
    case
      when category = 'Homem' and subcategory = 'Camisa' then
        (array[
          'https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1621072156002-e2fccdc0b176?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=1200&q=80'
        ])[1 + mod(item_index - 1, 3)]
      when category = 'Homem' and subcategory = 'Vestido' then
        (array[
          'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&w=1200&q=80'
        ])[1 + mod(item_index - 1, 3)]
      when category = 'Homem' and subcategory = 'Chapéu' then
        (array[
          'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=1200&q=80'
        ])[1 + mod(item_index - 1, 3)]
      when category = 'Mulher' and subcategory = 'Camisa' then
        (array[
          'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1551232864-3f0890e580d9?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=80'
        ])[1 + mod(item_index - 1, 3)]
      when category = 'Mulher' and subcategory = 'Vestido' then
        (array[
          'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1200&q=80'
        ])[1 + mod(item_index - 1, 3)]
      else
        (array[
          'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80'
        ])[1 + mod(item_index - 1, 3)]
    end
  ] as images,
  category,
  subcategory,
  case
    when subcategory = 'Vestido' then greatest(3, 11 - item_index)
    else 6 + mod(idx, 6)
  end as stock,
  'PA-' ||
    case when category = 'Homem' then 'H' else 'M' end ||
    '-' ||
    case
      when subcategory = 'Camisa' then 'CAM'
      when subcategory = 'Vestido' then 'VES'
      else 'CHA'
    end ||
    '-' || lpad(idx::text, 3, '0') as sku,
  true as active,
  mod(idx, 4) = 0 as featured,
  mod(idx, 7) = 0 as exclusive,
  case
    when subcategory = 'Camisa' then array['Tecido premium', 'Modelagem contemporânea', 'Acabamento limpo']
    when subcategory = 'Vestido' then array['Caimento fluido', 'Forro confortável', 'Construção sofisticada']
    else array['Estrutura reforçada', 'Aba equilibrada', 'Acabamento manual']
  end as details,
  case
    when subcategory = 'Camisa' and category = 'Homem' then array['P', 'M', 'G', 'GG']
    when subcategory = 'Camisa' then array['PP', 'P', 'M', 'G']
    when subcategory = 'Vestido' and category = 'Homem' then array['M', 'G', 'GG']
    when subcategory = 'Vestido' then array['36', '38', '40', '42']
    else array['Único']
  end as sizes,
  timezone('utc'::text, now()) - make_interval(days => idx),
  timezone('utc'::text, now()) - make_interval(days => greatest(idx - 2, 0))
from catalog
order by idx;
