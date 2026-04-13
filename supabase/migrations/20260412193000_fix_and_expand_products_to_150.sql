-- Ensures all current products are active/consistent and expands the catalog to exactly 150 items.
with

homem_camisa as (
  select
    'Homem'::text as category,
    'Camisa'::text as subcategory,
    ord::integer as seq_in_group,
    names.name,
    slugs.slug,
    'Camisa de moda premium com construção precisa, toque confortável e leitura elegante para composições urbanas e resort.'::text as description,
    (289 + ((ord - 1) * 19) + ((ord - 1) % 3) * 7)::numeric(10,2) as price,
    format('https://dummyimage.com/1200x1600/0a0a0a/f5f5f5.png&text=Piero+Axiom+Homem+Camisa+%s', 1000 + ord)::text as image_url,
    (case when 'Camisa' = 'Vestido' then (4 + ((ord - 1) % 9)) else (6 + ((ord - 1) % 8)) end)::integer as stock,
    format('PA-H-CAM-%s', lpad((0 * 25 + ord + 50)::text, 3, '0'))::text as sku,
    (ord % 4 = 0) as featured,
    (ord % 7 = 0) as exclusive,
    ARRAY['Tecido premium', 'Caimento preciso', 'Acabamento limpo']::text[] as details,
    ARRAY['P', 'M', 'G', 'GG']::text[] as sizes
  from unnest(array[
      'Camisa Atelier Arno',
      'Camisa Linho Sablé',
      'Camisa Tricoline Cobalto',
      'Camisa Resort Dorsal',
      'Camisa Studio Ébano',
      'Camisa Minimal Fano',
      'Camisa Signature Gales',
      'Camisa Estrutura Hórus',
      'Camisa Duna Imperial',
      'Camisa Horizonte Júpiter',
      'Camisa Cedro Kairós',
      'Camisa Órbita Lótus',
      'Camisa Maré Nobre',
      'Camisa Prisma Ônix',
      'Camisa Latitude Pardo',
      'Camisa Véu Quartz',
      'Camisa Riviera Rocco',
      'Camisa Solar Siroco',
      'Camisa Trama Tâmisa',
      'Camisa Urbano Ulisses',
      'Camisa Vértice Vulcano',
      'Camisa Windsor Wadi',
      'Camisa Xenon Xisto',
      'Camisa Yate Ypsilon',
      'Camisa Zênite Zafira'
  ]) with ordinality as names(name, ord)
  join unnest(array[
      'camisa-atelier-arno-pa051',
      'camisa-linho-sable-pa052',
      'camisa-tricoline-cobalto-pa053',
      'camisa-resort-dorsal-pa054',
      'camisa-studio-ebano-pa055',
      'camisa-minimal-fano-pa056',
      'camisa-signature-gales-pa057',
      'camisa-estrutura-horus-pa058',
      'camisa-duna-imperial-pa059',
      'camisa-horizonte-jupiter-pa060',
      'camisa-cedro-kairos-pa061',
      'camisa-orbita-lotus-pa062',
      'camisa-mare-nobre-pa063',
      'camisa-prisma-onix-pa064',
      'camisa-latitude-pardo-pa065',
      'camisa-veu-quartz-pa066',
      'camisa-riviera-rocco-pa067',
      'camisa-solar-siroco-pa068',
      'camisa-trama-tamisa-pa069',
      'camisa-urbano-ulisses-pa070',
      'camisa-vertice-vulcano-pa071',
      'camisa-windsor-wadi-pa072',
      'camisa-xenon-xisto-pa073',
      'camisa-yate-ypsilon-pa074',
      'camisa-zenite-zafira-pa075'
  ]) with ordinality as slugs(slug, slug_ord)
    on slugs.slug_ord = names.ord
),

homem_vestido as (
  select
    'Homem'::text as category,
    'Vestido'::text as subcategory,
    ord::integer as seq_in_group,
    names.name,
    slugs.slug,
    'Peça longa com leitura editorial, estrutura refinada e presença contemporânea para ocasiões especiais e styling de impacto.'::text as description,
    (459 + ((ord - 1) * 27) + ((ord - 1) % 3) * 7)::numeric(10,2) as price,
    format('https://dummyimage.com/1200x1600/0a0a0a/f5f5f5.png&text=Piero+Axiom+Homem+Editorial+%s', 1025 + ord)::text as image_url,
    (case when 'Vestido' = 'Vestido' then (4 + ((ord - 1) % 9)) else (6 + ((ord - 1) % 8)) end)::integer as stock,
    format('PA-H-VES-%s', lpad((1 * 25 + ord + 50)::text, 3, '0'))::text as sku,
    (ord % 4 = 0) as featured,
    (ord % 7 = 0) as exclusive,
    ARRAY['Modelagem longa', 'Construção sofisticada', 'Presença editorial']::text[] as details,
    ARRAY['M', 'G', 'GG']::text[] as sizes
  from unnest(array[
      'Thobe Atelier Amon',
      'Thobe Basalto Barin',
      'Thobe Cedro Cairo',
      'Thobe Duna Darien',
      'Thobe Eclipse Eron',
      'Thobe Fóssil Farid',
      'Thobe Gala Gênova',
      'Thobe Horizonte Harun',
      'Thobe Ícone Idris',
      'Thobe Jade Jamil',
      'Thobe Kairós Kadar',
      'Thobe Luar Latif',
      'Thobe Majlis Maran',
      'Thobe Nilo Nadir',
      'Thobe Oásis Omar',
      'Thobe Prisma Pérsio',
      'Thobe Quartz Qadir',
      'Thobe Reto Rami',
      'Thobe Safa Selim',
      'Thobe Templo Tarek',
      'Thobe Urbano Uzair',
      'Thobe Véu Vartan',
      'Thobe Windsor Walid',
      'Thobe Xenon Xamir',
      'Thobe Zafir Ziyad'
  ]) with ordinality as names(name, ord)
  join unnest(array[
      'thobe-atelier-amon-pa076',
      'thobe-basalto-barin-pa077',
      'thobe-cedro-cairo-pa078',
      'thobe-duna-darien-pa079',
      'thobe-eclipse-eron-pa080',
      'thobe-fossil-farid-pa081',
      'thobe-gala-genova-pa082',
      'thobe-horizonte-harun-pa083',
      'thobe-icone-idris-pa084',
      'thobe-jade-jamil-pa085',
      'thobe-kairos-kadar-pa086',
      'thobe-luar-latif-pa087',
      'thobe-majlis-maran-pa088',
      'thobe-nilo-nadir-pa089',
      'thobe-oasis-omar-pa090',
      'thobe-prisma-persio-pa091',
      'thobe-quartz-qadir-pa092',
      'thobe-reto-rami-pa093',
      'thobe-safa-selim-pa094',
      'thobe-templo-tarek-pa095',
      'thobe-urbano-uzair-pa096',
      'thobe-veu-vartan-pa097',
      'thobe-windsor-walid-pa098',
      'thobe-xenon-xamir-pa099',
      'thobe-zafir-ziyad-pa100'
  ]) with ordinality as slugs(slug, slug_ord)
    on slugs.slug_ord = names.ord
),

homem_chapeu as (
  select
    'Homem'::text as category,
    'Chapéu'::text as subcategory,
    ord::integer as seq_in_group,
    names.name,
    slugs.slug,
    'Chapéu premium com estrutura equilibrada, visual marcante e acabamento pensado para compor guarda-roupas contemporâneos.'::text as description,
    (189 + ((ord - 1) * 11) + ((ord - 1) % 3) * 7)::numeric(10,2) as price,
    format('https://dummyimage.com/1200x1600/0a0a0a/f5f5f5.png&text=Piero+Axiom+Homem+Chapeu+%s', 1050 + ord)::text as image_url,
    (case when 'Chapéu' = 'Vestido' then (4 + ((ord - 1) % 9)) else (6 + ((ord - 1) % 8)) end)::integer as stock,
    format('PA-H-CHA-%s', lpad((2 * 25 + ord + 50)::text, 3, '0'))::text as sku,
    (ord % 4 = 0) as featured,
    (ord % 7 = 0) as exclusive,
    ARRAY['Estrutura reforçada', 'Aba equilibrada', 'Acabamento manual']::text[] as details,
    ARRAY['Único']::text[] as sizes
  from unnest(array[
      'Chapéu Atlas Âmbar',
      'Chapéu Brera Bronze',
      'Chapéu Cairo Cacau',
      'Chapéu Delta Dourado',
      'Chapéu Éden Ébano',
      'Chapéu Faro Fendi',
      'Chapéu Garda Grafite',
      'Chapéu Hórus Havana',
      'Chapéu Ícaro Índigo',
      'Chapéu Jade Juta',
      'Chapéu Kairó Khaki',
      'Chapéu Largo Latte',
      'Chapéu Mercúrio Mogno',
      'Chapéu Nômade Nogueira',
      'Chapéu Ópera Ônix',
      'Chapéu Porto Palha',
      'Chapéu Quartz Quartzo',
      'Chapéu Riviera Ratan',
      'Chapéu Saara Sépia',
      'Chapéu Tâmisa Tabaco',
      'Chapéu Urbano Umber',
      'Chapéu Vértice Verdejo',
      'Chapéu Windsor Whisky',
      'Chapéu Xenon Xerez',
      'Chapéu Zênite Zinco'
  ]) with ordinality as names(name, ord)
  join unnest(array[
      'chapeu-atlas-ambar-pa101',
      'chapeu-brera-bronze-pa102',
      'chapeu-cairo-cacau-pa103',
      'chapeu-delta-dourado-pa104',
      'chapeu-eden-ebano-pa105',
      'chapeu-faro-fendi-pa106',
      'chapeu-garda-grafite-pa107',
      'chapeu-horus-havana-pa108',
      'chapeu-icaro-indigo-pa109',
      'chapeu-jade-juta-pa110',
      'chapeu-kairo-khaki-pa111',
      'chapeu-largo-latte-pa112',
      'chapeu-mercurio-mogno-pa113',
      'chapeu-nomade-nogueira-pa114',
      'chapeu-opera-onix-pa115',
      'chapeu-porto-palha-pa116',
      'chapeu-quartz-quartzo-pa117',
      'chapeu-riviera-ratan-pa118',
      'chapeu-saara-sepia-pa119',
      'chapeu-tamisa-tabaco-pa120',
      'chapeu-urbano-umber-pa121',
      'chapeu-vertice-verdejo-pa122',
      'chapeu-windsor-whisky-pa123',
      'chapeu-xenon-xerez-pa124',
      'chapeu-zenite-zinco-pa125'
  ]) with ordinality as slugs(slug, slug_ord)
    on slugs.slug_ord = names.ord
),

mulher_camisa as (
  select
    'Mulher'::text as category,
    'Camisa'::text as subcategory,
    ord::integer as seq_in_group,
    names.name,
    slugs.slug,
    'Camisa feminina com fluidez controlada, toque delicado e presença premium para composições versáteis e elegantes.'::text as description,
    (309 + ((ord - 1) * 21) + ((ord - 1) % 3) * 7)::numeric(10,2) as price,
    format('https://dummyimage.com/1200x1600/0a0a0a/f5f5f5.png&text=Piero+Axiom+Mulher+Camisa+%s', 1075 + ord)::text as image_url,
    (case when 'Camisa' = 'Vestido' then (4 + ((ord - 1) % 9)) else (6 + ((ord - 1) % 8)) end)::integer as stock,
    format('PA-M-CAM-%s', lpad((3 * 25 + ord + 50)::text, 3, '0'))::text as sku,
    (ord % 4 = 0) as featured,
    (ord % 7 = 0) as exclusive,
    ARRAY['Toque sedoso', 'Leitura sofisticada', 'Acabamento refinado']::text[] as details,
    ARRAY['PP', 'P', 'M', 'G']::text[] as sizes
  from unnest(array[
      'Camisa Aurora Aveline',
      'Camisa Brisa Bellini',
      'Camisa Celeste Capri',
      'Camisa Dália Divine',
      'Camisa Éter Évora',
      'Camisa Flora Firenze',
      'Camisa Glória Garden',
      'Camisa Halo Helena',
      'Camisa Íris Ivory',
      'Camisa Jade Jasmine',
      'Camisa Kira Kyoto',
      'Camisa Lua Lumière',
      'Camisa Mirage Milá',
      'Camisa Névoa Nobile',
      'Camisa Opalina Orla',
      'Camisa Pérola Positano',
      'Camisa Quartz Queen',
      'Camisa Rosé Riviera',
      'Camisa Seda Siena',
      'Camisa Tulipa Toscane',
      'Camisa Uva Umbria',
      'Camisa Vela Verona',
      'Camisa Wave Windsor',
      'Camisa Xale Xenia',
      'Camisa Zênia Zafira'
  ]) with ordinality as names(name, ord)
  join unnest(array[
      'camisa-aurora-aveline-pa126',
      'camisa-brisa-bellini-pa127',
      'camisa-celeste-capri-pa128',
      'camisa-dalia-divine-pa129',
      'camisa-eter-evora-pa130',
      'camisa-flora-firenze-pa131',
      'camisa-gloria-garden-pa132',
      'camisa-halo-helena-pa133',
      'camisa-iris-ivory-pa134',
      'camisa-jade-jasmine-pa135',
      'camisa-kira-kyoto-pa136',
      'camisa-lua-lumiere-pa137',
      'camisa-mirage-mila-pa138',
      'camisa-nevoa-nobile-pa139',
      'camisa-opalina-orla-pa140',
      'camisa-perola-positano-pa141',
      'camisa-quartz-queen-pa142',
      'camisa-rose-riviera-pa143',
      'camisa-seda-siena-pa144',
      'camisa-tulipa-toscane-pa145',
      'camisa-uva-umbria-pa146',
      'camisa-vela-verona-pa147',
      'camisa-wave-windsor-pa148',
      'camisa-xale-xenia-pa149',
      'camisa-zenia-zafira-pa150'
  ]) with ordinality as slugs(slug, slug_ord)
    on slugs.slug_ord = names.ord
),

mulher_vestido as (
  select
    'Mulher'::text as category,
    'Vestido'::text as subcategory,
    ord::integer as seq_in_group,
    names.name,
    slugs.slug,
    'Vestido premium com movimento elegante, acabamento luxuoso e proposta pensada para ocasiões marcantes.'::text as description,
    (579 + ((ord - 1) * 33) + ((ord - 1) % 3) * 7)::numeric(10,2) as price,
    format('https://dummyimage.com/1200x1600/0a0a0a/f5f5f5.png&text=Piero+Axiom+Mulher+Vestido+%s', 1100 + ord)::text as image_url,
    (case when 'Vestido' = 'Vestido' then (4 + ((ord - 1) % 9)) else (6 + ((ord - 1) % 8)) end)::integer as stock,
    format('PA-M-VES-%s', lpad((4 * 25 + ord + 50)::text, 3, '0'))::text as sku,
    (ord % 4 = 0) as featured,
    (ord % 7 = 0) as exclusive,
    ARRAY['Movimento fluido', 'Acabamento luxuoso', 'Modelagem elegante']::text[] as details,
    ARRAY['36', '38', '40', '42']::text[] as sizes
  from unnest(array[
      'Vestido Aurora Amandine',
      'Vestido Bruma Belladonna',
      'Vestido Camélia Celine',
      'Vestido Dourado Delphine',
      'Vestido Eclipse Élodie',
      'Vestido Finesse Fiore',
      'Vestido Gala Gianna',
      'Vestido Harmonia Heloise',
      'Vestido Ícone Isadora',
      'Vestido Jardim Jolie',
      'Vestido Kora Kensington',
      'Vestido Luz Lavínia',
      'Vestido Mirage Mônaco',
      'Vestido Nacre Noelle',
      'Vestido Opéra Oceane',
      'Vestido Pétala Primrose',
      'Vestido Quartzo Quinn',
      'Vestido Rosé Ravena',
      'Vestido Solar Serena',
      'Vestido Tule Toscane',
      'Vestido Umber Ully',
      'Vestido Véu Valentina',
      'Vestido Wave Willow',
      'Vestido Xale Xiomara',
      'Vestido Zafira Zoé'
  ]) with ordinality as names(name, ord)
  join unnest(array[
      'vestido-aurora-amandine-pa151',
      'vestido-bruma-belladonna-pa152',
      'vestido-camelia-celine-pa153',
      'vestido-dourado-delphine-pa154',
      'vestido-eclipse-elodie-pa155',
      'vestido-finesse-fiore-pa156',
      'vestido-gala-gianna-pa157',
      'vestido-harmonia-heloise-pa158',
      'vestido-icone-isadora-pa159',
      'vestido-jardim-jolie-pa160',
      'vestido-kora-kensington-pa161',
      'vestido-luz-lavinia-pa162',
      'vestido-mirage-monaco-pa163',
      'vestido-nacre-noelle-pa164',
      'vestido-opera-oceane-pa165',
      'vestido-petala-primrose-pa166',
      'vestido-quartzo-quinn-pa167',
      'vestido-rose-ravena-pa168',
      'vestido-solar-serena-pa169',
      'vestido-tule-toscane-pa170',
      'vestido-umber-ully-pa171',
      'vestido-veu-valentina-pa172',
      'vestido-wave-willow-pa173',
      'vestido-xale-xiomara-pa174',
      'vestido-zafira-zoe-pa175'
  ]) with ordinality as slugs(slug, slug_ord)
    on slugs.slug_ord = names.ord
),

mulher_chapeu as (
  select
    'Mulher'::text as category,
    'Chapéu'::text as subcategory,
    ord::integer as seq_in_group,
    names.name,
    slugs.slug,
    'Acessório de moda com presença delicada, construção firme e acabamento premium para elevar produções femininas.'::text as description,
    (219 + ((ord - 1) * 13) + ((ord - 1) % 3) * 7)::numeric(10,2) as price,
    format('https://dummyimage.com/1200x1600/0a0a0a/f5f5f5.png&text=Piero+Axiom+Mulher+Chapeu+%s', 1125 + ord)::text as image_url,
    (case when 'Chapéu' = 'Vestido' then (4 + ((ord - 1) % 9)) else (6 + ((ord - 1) % 8)) end)::integer as stock,
    format('PA-M-CHA-%s', lpad((5 * 25 + ord + 50)::text, 3, '0'))::text as sku,
    (ord % 4 = 0) as featured,
    (ord % 7 = 0) as exclusive,
    ARRAY['Leveza premium', 'Estrutura estável', 'Visual autoral']::text[] as details,
    ARRAY['Único']::text[] as sizes
  from unnest(array[
      'Chapéu Ambar Avelã',
      'Chapéu Brisa Baunilha',
      'Chapéu Capri Cacau',
      'Chapéu Dália Dourée',
      'Chapéu Éden Écru',
      'Chapéu Flora Fendi',
      'Chapéu Glace Garden',
      'Chapéu Halo Hazel',
      'Chapéu Íris Ivory',
      'Chapéu Jolie Jasmim',
      'Chapéu Kyoto Khloe',
      'Chapéu Latte Lótus',
      'Chapéu Mirage Mel',
      'Chapéu Nuvem Nocciola',
      'Chapéu Opala Orquídea',
      'Chapéu Pérola Palha',
      'Chapéu Quartz Quimera',
      'Chapéu Riviera Rosé',
      'Chapéu Siena Safira',
      'Chapéu Tulipa Trufa',
      'Chapéu Ula Umber',
      'Chapéu Vela Vanilla',
      'Chapéu Wave White',
      'Chapéu Xale Xampanhe',
      'Chapéu Zênite Zibeline'
  ]) with ordinality as names(name, ord)
  join unnest(array[
      'chapeu-ambar-avela-pa176',
      'chapeu-brisa-baunilha-pa177',
      'chapeu-capri-cacau-pa178',
      'chapeu-dalia-douree-pa179',
      'chapeu-eden-ecru-pa180',
      'chapeu-flora-fendi-pa181',
      'chapeu-glace-garden-pa182',
      'chapeu-halo-hazel-pa183',
      'chapeu-iris-ivory-pa184',
      'chapeu-jolie-jasmim-pa185',
      'chapeu-kyoto-khloe-pa186',
      'chapeu-latte-lotus-pa187',
      'chapeu-mirage-mel-pa188',
      'chapeu-nuvem-nocciola-pa189',
      'chapeu-opala-orquidea-pa190',
      'chapeu-perola-palha-pa191',
      'chapeu-quartz-quimera-pa192',
      'chapeu-riviera-rose-pa193',
      'chapeu-siena-safira-pa194',
      'chapeu-tulipa-trufa-pa195',
      'chapeu-ula-umber-pa196',
      'chapeu-vela-vanilla-pa197',
      'chapeu-wave-white-pa198',
      'chapeu-xale-xampanhe-pa199',
      'chapeu-zenite-zibeline-pa200'
  ]) with ordinality as slugs(slug, slug_ord)
    on slugs.slug_ord = names.ord
),
seed_catalog as (
  select * from homem_camisa
  union all select * from homem_vestido
  union all select * from homem_chapeu
  union all select * from mulher_camisa
  union all select * from mulher_vestido
  union all select * from mulher_chapeu
),
existing_ranked as (
  select
    id,
    category,
    subcategory,
    row_number() over (partition by category, subcategory order by created_at, id) as seq_in_group
  from public.products
),
existing_counts as (
  select category, subcategory, count(*)::integer as total
  from public.products
  group by category, subcategory
)
update public.products as p
set
  active = true,
  description = case when p.description is null or btrim(p.description) = '' then s.description else p.description end,
  image_url = s.image_url,
  images = array[s.image_url],
  stock = greatest(coalesce(p.stock, s.stock), 1),
  sku = case when p.sku is null or btrim(p.sku) = '' then s.sku else p.sku end,
  details = case when p.details is null or array_length(p.details, 1) is null then s.details else p.details end,
  sizes = case when p.sizes is null or array_length(p.sizes, 1) is null then s.sizes else p.sizes end,
  updated_at = timezone('utc'::text, now())
from existing_ranked er
join seed_catalog s
  on s.category = er.category
 and s.subcategory = er.subcategory
 and s.seq_in_group = er.seq_in_group
where p.id = er.id;

with

homem_camisa as (
  select
    'Homem'::text as category,
    'Camisa'::text as subcategory,
    ord::integer as seq_in_group,
    names.name,
    slugs.slug,
    'Camisa de moda premium com construção precisa, toque confortável e leitura elegante para composições urbanas e resort.'::text as description,
    (289 + ((ord - 1) * 19) + ((ord - 1) % 3) * 7)::numeric(10,2) as price,
    format('https://source.unsplash.com/featured/1200x1600/?menswear,shirt,tailoring&sig=%s', 1000 + ord)::text as image_url,
    (case when 'Camisa' = 'Vestido' then (4 + ((ord - 1) % 9)) else (6 + ((ord - 1) % 8)) end)::integer as stock,
    format('PA-H-CAM-%s', lpad((0 * 25 + ord + 50)::text, 3, '0'))::text as sku,
    (ord % 4 = 0) as featured,
    (ord % 7 = 0) as exclusive,
    ARRAY['Tecido premium', 'Caimento preciso', 'Acabamento limpo']::text[] as details,
    ARRAY['P', 'M', 'G', 'GG']::text[] as sizes
  from unnest(array[
      'Camisa Atelier Arno',
      'Camisa Linho Sablé',
      'Camisa Tricoline Cobalto',
      'Camisa Resort Dorsal',
      'Camisa Studio Ébano',
      'Camisa Minimal Fano',
      'Camisa Signature Gales',
      'Camisa Estrutura Hórus',
      'Camisa Duna Imperial',
      'Camisa Horizonte Júpiter',
      'Camisa Cedro Kairós',
      'Camisa Órbita Lótus',
      'Camisa Maré Nobre',
      'Camisa Prisma Ônix',
      'Camisa Latitude Pardo',
      'Camisa Véu Quartz',
      'Camisa Riviera Rocco',
      'Camisa Solar Siroco',
      'Camisa Trama Tâmisa',
      'Camisa Urbano Ulisses',
      'Camisa Vértice Vulcano',
      'Camisa Windsor Wadi',
      'Camisa Xenon Xisto',
      'Camisa Yate Ypsilon',
      'Camisa Zênite Zafira'
  ]) with ordinality as names(name, ord)
  join unnest(array[
      'camisa-atelier-arno-pa051',
      'camisa-linho-sable-pa052',
      'camisa-tricoline-cobalto-pa053',
      'camisa-resort-dorsal-pa054',
      'camisa-studio-ebano-pa055',
      'camisa-minimal-fano-pa056',
      'camisa-signature-gales-pa057',
      'camisa-estrutura-horus-pa058',
      'camisa-duna-imperial-pa059',
      'camisa-horizonte-jupiter-pa060',
      'camisa-cedro-kairos-pa061',
      'camisa-orbita-lotus-pa062',
      'camisa-mare-nobre-pa063',
      'camisa-prisma-onix-pa064',
      'camisa-latitude-pardo-pa065',
      'camisa-veu-quartz-pa066',
      'camisa-riviera-rocco-pa067',
      'camisa-solar-siroco-pa068',
      'camisa-trama-tamisa-pa069',
      'camisa-urbano-ulisses-pa070',
      'camisa-vertice-vulcano-pa071',
      'camisa-windsor-wadi-pa072',
      'camisa-xenon-xisto-pa073',
      'camisa-yate-ypsilon-pa074',
      'camisa-zenite-zafira-pa075'
  ]) with ordinality as slugs(slug, slug_ord)
    on slugs.slug_ord = names.ord
),

homem_vestido as (
  select
    'Homem'::text as category,
    'Vestido'::text as subcategory,
    ord::integer as seq_in_group,
    names.name,
    slugs.slug,
    'Peça longa com leitura editorial, estrutura refinada e presença contemporânea para ocasiões especiais e styling de impacto.'::text as description,
    (459 + ((ord - 1) * 27) + ((ord - 1) % 3) * 7)::numeric(10,2) as price,
    format('https://source.unsplash.com/featured/1200x1600/?menswear,robe,fashion&sig=%s', 1025 + ord)::text as image_url,
    (case when 'Vestido' = 'Vestido' then (4 + ((ord - 1) % 9)) else (6 + ((ord - 1) % 8)) end)::integer as stock,
    format('PA-H-VES-%s', lpad((1 * 25 + ord + 50)::text, 3, '0'))::text as sku,
    (ord % 4 = 0) as featured,
    (ord % 7 = 0) as exclusive,
    ARRAY['Modelagem longa', 'Construção sofisticada', 'Presença editorial']::text[] as details,
    ARRAY['M', 'G', 'GG']::text[] as sizes
  from unnest(array[
      'Thobe Atelier Amon',
      'Thobe Basalto Barin',
      'Thobe Cedro Cairo',
      'Thobe Duna Darien',
      'Thobe Eclipse Eron',
      'Thobe Fóssil Farid',
      'Thobe Gala Gênova',
      'Thobe Horizonte Harun',
      'Thobe Ícone Idris',
      'Thobe Jade Jamil',
      'Thobe Kairós Kadar',
      'Thobe Luar Latif',
      'Thobe Majlis Maran',
      'Thobe Nilo Nadir',
      'Thobe Oásis Omar',
      'Thobe Prisma Pérsio',
      'Thobe Quartz Qadir',
      'Thobe Reto Rami',
      'Thobe Safa Selim',
      'Thobe Templo Tarek',
      'Thobe Urbano Uzair',
      'Thobe Véu Vartan',
      'Thobe Windsor Walid',
      'Thobe Xenon Xamir',
      'Thobe Zafir Ziyad'
  ]) with ordinality as names(name, ord)
  join unnest(array[
      'thobe-atelier-amon-pa076',
      'thobe-basalto-barin-pa077',
      'thobe-cedro-cairo-pa078',
      'thobe-duna-darien-pa079',
      'thobe-eclipse-eron-pa080',
      'thobe-fossil-farid-pa081',
      'thobe-gala-genova-pa082',
      'thobe-horizonte-harun-pa083',
      'thobe-icone-idris-pa084',
      'thobe-jade-jamil-pa085',
      'thobe-kairos-kadar-pa086',
      'thobe-luar-latif-pa087',
      'thobe-majlis-maran-pa088',
      'thobe-nilo-nadir-pa089',
      'thobe-oasis-omar-pa090',
      'thobe-prisma-persio-pa091',
      'thobe-quartz-qadir-pa092',
      'thobe-reto-rami-pa093',
      'thobe-safa-selim-pa094',
      'thobe-templo-tarek-pa095',
      'thobe-urbano-uzair-pa096',
      'thobe-veu-vartan-pa097',
      'thobe-windsor-walid-pa098',
      'thobe-xenon-xamir-pa099',
      'thobe-zafir-ziyad-pa100'
  ]) with ordinality as slugs(slug, slug_ord)
    on slugs.slug_ord = names.ord
),

homem_chapeu as (
  select
    'Homem'::text as category,
    'Chapéu'::text as subcategory,
    ord::integer as seq_in_group,
    names.name,
    slugs.slug,
    'Chapéu premium com estrutura equilibrada, visual marcante e acabamento pensado para compor guarda-roupas contemporâneos.'::text as description,
    (189 + ((ord - 1) * 11) + ((ord - 1) % 3) * 7)::numeric(10,2) as price,
    format('https://source.unsplash.com/featured/1200x1600/?menswear,hat,fashion&sig=%s', 1050 + ord)::text as image_url,
    (case when 'Chapéu' = 'Vestido' then (4 + ((ord - 1) % 9)) else (6 + ((ord - 1) % 8)) end)::integer as stock,
    format('PA-H-CHA-%s', lpad((2 * 25 + ord + 50)::text, 3, '0'))::text as sku,
    (ord % 4 = 0) as featured,
    (ord % 7 = 0) as exclusive,
    ARRAY['Estrutura reforçada', 'Aba equilibrada', 'Acabamento manual']::text[] as details,
    ARRAY['Único']::text[] as sizes
  from unnest(array[
      'Chapéu Atlas Âmbar',
      'Chapéu Brera Bronze',
      'Chapéu Cairo Cacau',
      'Chapéu Delta Dourado',
      'Chapéu Éden Ébano',
      'Chapéu Faro Fendi',
      'Chapéu Garda Grafite',
      'Chapéu Hórus Havana',
      'Chapéu Ícaro Índigo',
      'Chapéu Jade Juta',
      'Chapéu Kairó Khaki',
      'Chapéu Largo Latte',
      'Chapéu Mercúrio Mogno',
      'Chapéu Nômade Nogueira',
      'Chapéu Ópera Ônix',
      'Chapéu Porto Palha',
      'Chapéu Quartz Quartzo',
      'Chapéu Riviera Ratan',
      'Chapéu Saara Sépia',
      'Chapéu Tâmisa Tabaco',
      'Chapéu Urbano Umber',
      'Chapéu Vértice Verdejo',
      'Chapéu Windsor Whisky',
      'Chapéu Xenon Xerez',
      'Chapéu Zênite Zinco'
  ]) with ordinality as names(name, ord)
  join unnest(array[
      'chapeu-atlas-ambar-pa101',
      'chapeu-brera-bronze-pa102',
      'chapeu-cairo-cacau-pa103',
      'chapeu-delta-dourado-pa104',
      'chapeu-eden-ebano-pa105',
      'chapeu-faro-fendi-pa106',
      'chapeu-garda-grafite-pa107',
      'chapeu-horus-havana-pa108',
      'chapeu-icaro-indigo-pa109',
      'chapeu-jade-juta-pa110',
      'chapeu-kairo-khaki-pa111',
      'chapeu-largo-latte-pa112',
      'chapeu-mercurio-mogno-pa113',
      'chapeu-nomade-nogueira-pa114',
      'chapeu-opera-onix-pa115',
      'chapeu-porto-palha-pa116',
      'chapeu-quartz-quartzo-pa117',
      'chapeu-riviera-ratan-pa118',
      'chapeu-saara-sepia-pa119',
      'chapeu-tamisa-tabaco-pa120',
      'chapeu-urbano-umber-pa121',
      'chapeu-vertice-verdejo-pa122',
      'chapeu-windsor-whisky-pa123',
      'chapeu-xenon-xerez-pa124',
      'chapeu-zenite-zinco-pa125'
  ]) with ordinality as slugs(slug, slug_ord)
    on slugs.slug_ord = names.ord
),

mulher_camisa as (
  select
    'Mulher'::text as category,
    'Camisa'::text as subcategory,
    ord::integer as seq_in_group,
    names.name,
    slugs.slug,
    'Camisa feminina com fluidez controlada, toque delicado e presença premium para composições versáteis e elegantes.'::text as description,
    (309 + ((ord - 1) * 21) + ((ord - 1) % 3) * 7)::numeric(10,2) as price,
    format('https://source.unsplash.com/featured/1200x1600/?womenswear,blouse,fashion&sig=%s', 1075 + ord)::text as image_url,
    (case when 'Camisa' = 'Vestido' then (4 + ((ord - 1) % 9)) else (6 + ((ord - 1) % 8)) end)::integer as stock,
    format('PA-M-CAM-%s', lpad((3 * 25 + ord + 50)::text, 3, '0'))::text as sku,
    (ord % 4 = 0) as featured,
    (ord % 7 = 0) as exclusive,
    ARRAY['Toque sedoso', 'Leitura sofisticada', 'Acabamento refinado']::text[] as details,
    ARRAY['PP', 'P', 'M', 'G']::text[] as sizes
  from unnest(array[
      'Camisa Aurora Aveline',
      'Camisa Brisa Bellini',
      'Camisa Celeste Capri',
      'Camisa Dália Divine',
      'Camisa Éter Évora',
      'Camisa Flora Firenze',
      'Camisa Glória Garden',
      'Camisa Halo Helena',
      'Camisa Íris Ivory',
      'Camisa Jade Jasmine',
      'Camisa Kira Kyoto',
      'Camisa Lua Lumière',
      'Camisa Mirage Milá',
      'Camisa Névoa Nobile',
      'Camisa Opalina Orla',
      'Camisa Pérola Positano',
      'Camisa Quartz Queen',
      'Camisa Rosé Riviera',
      'Camisa Seda Siena',
      'Camisa Tulipa Toscane',
      'Camisa Uva Umbria',
      'Camisa Vela Verona',
      'Camisa Wave Windsor',
      'Camisa Xale Xenia',
      'Camisa Zênia Zafira'
  ]) with ordinality as names(name, ord)
  join unnest(array[
      'camisa-aurora-aveline-pa126',
      'camisa-brisa-bellini-pa127',
      'camisa-celeste-capri-pa128',
      'camisa-dalia-divine-pa129',
      'camisa-eter-evora-pa130',
      'camisa-flora-firenze-pa131',
      'camisa-gloria-garden-pa132',
      'camisa-halo-helena-pa133',
      'camisa-iris-ivory-pa134',
      'camisa-jade-jasmine-pa135',
      'camisa-kira-kyoto-pa136',
      'camisa-lua-lumiere-pa137',
      'camisa-mirage-mila-pa138',
      'camisa-nevoa-nobile-pa139',
      'camisa-opalina-orla-pa140',
      'camisa-perola-positano-pa141',
      'camisa-quartz-queen-pa142',
      'camisa-rose-riviera-pa143',
      'camisa-seda-siena-pa144',
      'camisa-tulipa-toscane-pa145',
      'camisa-uva-umbria-pa146',
      'camisa-vela-verona-pa147',
      'camisa-wave-windsor-pa148',
      'camisa-xale-xenia-pa149',
      'camisa-zenia-zafira-pa150'
  ]) with ordinality as slugs(slug, slug_ord)
    on slugs.slug_ord = names.ord
),

mulher_vestido as (
  select
    'Mulher'::text as category,
    'Vestido'::text as subcategory,
    ord::integer as seq_in_group,
    names.name,
    slugs.slug,
    'Vestido premium com movimento elegante, acabamento luxuoso e proposta pensada para ocasiões marcantes.'::text as description,
    (579 + ((ord - 1) * 33) + ((ord - 1) % 3) * 7)::numeric(10,2) as price,
    format('https://source.unsplash.com/featured/1200x1600/?womenswear,dress,editorial&sig=%s', 1100 + ord)::text as image_url,
    (case when 'Vestido' = 'Vestido' then (4 + ((ord - 1) % 9)) else (6 + ((ord - 1) % 8)) end)::integer as stock,
    format('PA-M-VES-%s', lpad((4 * 25 + ord + 50)::text, 3, '0'))::text as sku,
    (ord % 4 = 0) as featured,
    (ord % 7 = 0) as exclusive,
    ARRAY['Movimento fluido', 'Acabamento luxuoso', 'Modelagem elegante']::text[] as details,
    ARRAY['36', '38', '40', '42']::text[] as sizes
  from unnest(array[
      'Vestido Aurora Amandine',
      'Vestido Bruma Belladonna',
      'Vestido Camélia Celine',
      'Vestido Dourado Delphine',
      'Vestido Eclipse Élodie',
      'Vestido Finesse Fiore',
      'Vestido Gala Gianna',
      'Vestido Harmonia Heloise',
      'Vestido Ícone Isadora',
      'Vestido Jardim Jolie',
      'Vestido Kora Kensington',
      'Vestido Luz Lavínia',
      'Vestido Mirage Mônaco',
      'Vestido Nacre Noelle',
      'Vestido Opéra Oceane',
      'Vestido Pétala Primrose',
      'Vestido Quartzo Quinn',
      'Vestido Rosé Ravena',
      'Vestido Solar Serena',
      'Vestido Tule Toscane',
      'Vestido Umber Ully',
      'Vestido Véu Valentina',
      'Vestido Wave Willow',
      'Vestido Xale Xiomara',
      'Vestido Zafira Zoé'
  ]) with ordinality as names(name, ord)
  join unnest(array[
      'vestido-aurora-amandine-pa151',
      'vestido-bruma-belladonna-pa152',
      'vestido-camelia-celine-pa153',
      'vestido-dourado-delphine-pa154',
      'vestido-eclipse-elodie-pa155',
      'vestido-finesse-fiore-pa156',
      'vestido-gala-gianna-pa157',
      'vestido-harmonia-heloise-pa158',
      'vestido-icone-isadora-pa159',
      'vestido-jardim-jolie-pa160',
      'vestido-kora-kensington-pa161',
      'vestido-luz-lavinia-pa162',
      'vestido-mirage-monaco-pa163',
      'vestido-nacre-noelle-pa164',
      'vestido-opera-oceane-pa165',
      'vestido-petala-primrose-pa166',
      'vestido-quartzo-quinn-pa167',
      'vestido-rose-ravena-pa168',
      'vestido-solar-serena-pa169',
      'vestido-tule-toscane-pa170',
      'vestido-umber-ully-pa171',
      'vestido-veu-valentina-pa172',
      'vestido-wave-willow-pa173',
      'vestido-xale-xiomara-pa174',
      'vestido-zafira-zoe-pa175'
  ]) with ordinality as slugs(slug, slug_ord)
    on slugs.slug_ord = names.ord
),

mulher_chapeu as (
  select
    'Mulher'::text as category,
    'Chapéu'::text as subcategory,
    ord::integer as seq_in_group,
    names.name,
    slugs.slug,
    'Acessório de moda com presença delicada, construção firme e acabamento premium para elevar produções femininas.'::text as description,
    (219 + ((ord - 1) * 13) + ((ord - 1) % 3) * 7)::numeric(10,2) as price,
    format('https://source.unsplash.com/featured/1200x1600/?women,hat,fashion&sig=%s', 1125 + ord)::text as image_url,
    (case when 'Chapéu' = 'Vestido' then (4 + ((ord - 1) % 9)) else (6 + ((ord - 1) % 8)) end)::integer as stock,
    format('PA-M-CHA-%s', lpad((5 * 25 + ord + 50)::text, 3, '0'))::text as sku,
    (ord % 4 = 0) as featured,
    (ord % 7 = 0) as exclusive,
    ARRAY['Leveza premium', 'Estrutura estável', 'Visual autoral']::text[] as details,
    ARRAY['Único']::text[] as sizes
  from unnest(array[
      'Chapéu Ambar Avelã',
      'Chapéu Brisa Baunilha',
      'Chapéu Capri Cacau',
      'Chapéu Dália Dourée',
      'Chapéu Éden Écru',
      'Chapéu Flora Fendi',
      'Chapéu Glace Garden',
      'Chapéu Halo Hazel',
      'Chapéu Íris Ivory',
      'Chapéu Jolie Jasmim',
      'Chapéu Kyoto Khloe',
      'Chapéu Latte Lótus',
      'Chapéu Mirage Mel',
      'Chapéu Nuvem Nocciola',
      'Chapéu Opala Orquídea',
      'Chapéu Pérola Palha',
      'Chapéu Quartz Quimera',
      'Chapéu Riviera Rosé',
      'Chapéu Siena Safira',
      'Chapéu Tulipa Trufa',
      'Chapéu Ula Umber',
      'Chapéu Vela Vanilla',
      'Chapéu Wave White',
      'Chapéu Xale Xampanhe',
      'Chapéu Zênite Zibeline'
  ]) with ordinality as names(name, ord)
  join unnest(array[
      'chapeu-ambar-avela-pa176',
      'chapeu-brisa-baunilha-pa177',
      'chapeu-capri-cacau-pa178',
      'chapeu-dalia-douree-pa179',
      'chapeu-eden-ecru-pa180',
      'chapeu-flora-fendi-pa181',
      'chapeu-glace-garden-pa182',
      'chapeu-halo-hazel-pa183',
      'chapeu-iris-ivory-pa184',
      'chapeu-jolie-jasmim-pa185',
      'chapeu-kyoto-khloe-pa186',
      'chapeu-latte-lotus-pa187',
      'chapeu-mirage-mel-pa188',
      'chapeu-nuvem-nocciola-pa189',
      'chapeu-opala-orquidea-pa190',
      'chapeu-perola-palha-pa191',
      'chapeu-quartz-quimera-pa192',
      'chapeu-riviera-rose-pa193',
      'chapeu-siena-safira-pa194',
      'chapeu-tulipa-trufa-pa195',
      'chapeu-ula-umber-pa196',
      'chapeu-vela-vanilla-pa197',
      'chapeu-wave-white-pa198',
      'chapeu-xale-xampanhe-pa199',
      'chapeu-zenite-zibeline-pa200'
  ]) with ordinality as slugs(slug, slug_ord)
    on slugs.slug_ord = names.ord
),
seed_catalog as (
  select * from homem_camisa
  union all select * from homem_vestido
  union all select * from homem_chapeu
  union all select * from mulher_camisa
  union all select * from mulher_vestido
  union all select * from mulher_chapeu
),
existing_counts as (
  select category, subcategory, count(*)::integer as total
  from public.products
  group by category, subcategory
),
missing_rows as (
  select s.*
  from seed_catalog s
  left join existing_counts ec
    on ec.category = s.category
   and ec.subcategory = s.subcategory
  where s.seq_in_group > coalesce(ec.total, 0)
)
insert into public.products (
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
  mr.name,
  mr.slug,
  mr.description,
  mr.price,
  mr.image_url,
  array[mr.image_url],
  mr.category,
  mr.subcategory,
  mr.stock,
  mr.sku,
  true,
  mr.featured,
  mr.exclusive,
  mr.details,
  mr.sizes,
  timezone('utc'::text, now()) - make_interval(days => mr.seq_in_group),
  timezone('utc'::text, now()) - make_interval(days => greatest(mr.seq_in_group - 2, 0))
from missing_rows mr
where not exists (
  select 1
  from public.products p
  where p.slug = mr.slug
     or p.name = mr.name
     or p.sku = mr.sku
);

update public.products
set active = true,
    updated_at = timezone('utc'::text, now())
where active is distinct from true;
