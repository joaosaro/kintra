create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  acronym text,
  primary_category text not null check (
    primary_category in (
      'food', 'culture', 'environment', 'housing',
      'education', 'mobility', 'health', 'other'
    )
  ),
  categories text[] not null default '{}',
  neighborhood text not null default '',
  city text not null default 'Lisbon',
  short_description text not null default '',
  description text not null default '',
  address text not null default '',
  postal_code text not null default '',
  website_url text,
  email text,
  phone text,
  latitude double precision,
  longitude double precision,
  tags text[] not null default '{}',
  quote text,
  activity_label text,
  hours_label text,
  activities jsonb not null default '[]',
  support_options jsonb not null default '[]',
  recommendations jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint organizations_latitude_check check (
    latitude is null or latitude between -90 and 90
  ),
  constraint organizations_longitude_check check (
    longitude is null or longitude between -180 and 180
  )
);

create index organizations_primary_category_idx
  on public.organizations (primary_category);

create trigger organizations_set_updated_at
  before update on public.organizations
  for each row execute function private.set_updated_at();

comment on table public.organizations is
  'Published community organizations discoverable on the map.';

alter table public.organizations enable row level security;

create policy "organizations_select_all"
  on public.organizations
  for select
  using (true);

revoke all on table public.organizations from anon;
revoke all on table public.organizations from authenticated;
grant select on table public.organizations to anon, authenticated;

-- Seed initial organizations

insert into public.organizations (
  slug, name, acronym, primary_category, categories,
  neighborhood, city, short_description, description,
  address, postal_code, website_url, email, phone,
  latitude, longitude, tags, quote,
  activity_label, hours_label,
  activities, support_options, recommendations
) values (
  'rizoma-cooperative',
  'Rizoma Cooperative',
  'Rizoma',
  'food',
  array['Food', 'Community'],
  'Arroios', 'Lisbon',
  'Community kitchen and cooperative grocery.',
  'Community kitchen, cooperative grocery, and gatherings around sustainable food.',
  'Rua Leite de Vasconcelos 10A', '1900-154 Lisbon',
  'https://rizoma.coop', 'hello@rizoma.coop', '+351 912 345 678',
  38.7303, -9.1328,
  array['Local food', 'Sustainability', 'Fair trade', 'Community kitchen', 'Food education', 'Zero waste'],
  'We believe fair, accessible, and sustainable food can transform people, communities, and places.',
  'Open now', 'Closes at 19:00',
  '[
    {"id":"community-brunch","dateLabel":"18 MAY","timeLabel":"10:00 - 13:00","title":"Community Brunch","description":"A shared breakfast with local, seasonal products.","imageTone":"brunch"},
    {"id":"vegetable-preserves","dateLabel":"22 MAY","timeLabel":"18:30 - 20:30","title":"Workshop: Vegetable Preserves","description":"Learn simple, sustainable ways to make preserves.","imageTone":"jars"},
    {"id":"swap-fair","dateLabel":"30 MAY","timeLabel":"16:00 - 19:00","title":"Swap Fair","description":"Bring what you no longer use, trade it, and make connections.","imageTone":"clothes"}
  ]',
  '[
    {"id":"member","title":"Become a member","description":"Support the cooperative and take part in decisions.","category":"food"},
    {"id":"volunteer","title":"Volunteer","description":"Give your time and share what you know.","category":"culture"},
    {"id":"donate","title":"Donate","description":"Contribute to projects and food support funds.","category":"housing"}
  ]',
  '[
    {"slug":"upper-mill","name":"Upper Mill","category":"food","categoryLabel":"Environment","neighborhood":"Anjos","distanceLabel":"450 m"},
    {"slug":"matrix-cultural-association","name":"Matrix Cultural Association","category":"culture","categoryLabel":"Art and Culture","neighborhood":"Intendente","distanceLabel":"600 m"},
    {"slug":"neighborhood-garden","name":"Neighborhood Garden","category":"housing","categoryLabel":"Community","neighborhood":"Penha de Franca","distanceLabel":"750 m"}
  ]'
),
(
  'machine-cultural-association',
  'Machine Cultural Association',
  'Machine',
  'culture',
  array['Art and Culture'],
  'Beato', 'Lisbon',
  'Cultural association and artistic creation space.',
  'A space for artistic creation, training, and independent programming.',
  'Rua do Beato 41', '1950-042 Lisbon',
  'https://machine.pt', 'hello@machine.pt', '+351 910 233 122',
  38.7349, -9.1087,
  array['Residencies', 'Workshops', 'Artistic creation'],
  'Culture grows stronger when it stays close to the neighborhood.',
  'Open now', 'Closes at 21:00',
  '[]', '[]', '[]'
),
(
  'tide-of-change',
  'Tide of Change',
  'Tide',
  'environment',
  array['Environment', 'Activism'],
  'Alcantara', 'Lisbon',
  'Environmental education and intervention projects.',
  'Environmental education programs, urban cleanups, and local action.',
  'Rua da Junqueira 88', '1300-343 Lisbon',
  'https://tideofchange.pt', 'hello@tideofchange.pt', '+351 917 111 482',
  38.7038, -9.1782,
  array['Environmental education', 'Activism', 'Workshops'],
  'A place changes when each person recognizes their role in it.',
  'Open now', 'Closes at 18:00',
  '[]', '[]', '[]'
),
(
  'penha-collective',
  'Penha Collective',
  'Penha',
  'housing',
  array['Housing', 'Community'],
  'Penha de Franca', 'Lisbon',
  'For neighborhood life and the right to the city.',
  'A support group for housing, neighbors, and urban rights.',
  'Rua Angelina Vidal 73', '1170-018 Lisbon',
  'https://penhacollective.pt', 'neighborhood@penhacollective.pt', '+351 915 090 120',
  38.7284, -9.1261,
  array['Housing', 'Neighbors', 'Right to the city'],
  'A neighborhood is cared for through presence, listening, and collective action.',
  'Open now', 'Closes at 20:00',
  '[]', '[]', '[]'
),
(
  'hope-garden',
  'Hope Garden',
  'Garden',
  'education',
  array['Education', 'Childhood'],
  'Campo de Ourique', 'Lisbon',
  'Educational projects with children and families.',
  'Educational projects with children, families, and local schools.',
  'Rua Saraiva de Carvalho 29', '1250-242 Lisbon',
  'https://hopegarden.pt', 'team@hopegarden.pt', '+351 918 453 221',
  38.7167, -9.1652,
  array['Childhood', 'Families', 'Education'],
  'Learning in community means learning with the whole place.',
  'Closing soon', 'Closes at 17:30',
  '[]', '[]', '[]'
),
(
  'bike-workshop',
  'Bike Workshop',
  'Workshop',
  'mobility',
  array['Mobility'],
  'Anjos', 'Lisbon',
  'Promoting sustainable urban mobility.',
  'A community workshop for repairs, learning, and active mobility.',
  'Rua dos Anjos 6', '1150-034 Lisbon',
  'https://bikeworkshop.pt', 'ride@bikeworkshop.pt', '+351 919 200 451',
  38.7266, -9.1354,
  array['Bicycle', 'Mobility', 'Repairs'],
  'The city becomes fairer when it moves slowly and locally.',
  'Open now', 'Closes at 19:30',
  '[]', '[]', '[]'
);
