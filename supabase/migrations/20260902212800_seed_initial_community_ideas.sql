-- Seed initial open community ideas for Kintrae.
-- The first idea is expanded across the existing Lisbon neighborhood taxonomy.

with seed_user as (
  select id
  from auth.users
  where id = '00000000-0000-0000-0000-000000000101'::uuid
    or lower(coalesce(email, '')) = 'seed-community@kintrae.local'
  limit 1
),
lisbon_neighborhoods (slug_suffix, neighborhood, pt_place_phrase, en_place_phrase) as (
  values
    ('centro-historico', 'Centro Histórico', 'do Centro Histórico', 'in Centro Histórico'),
    ('centro-avenidas', 'Centro / Avenidas', 'de Centro / Avenidas', 'in Centro / Avenidas'),
    ('arroios-anjos', 'Arroios / Anjos', 'de Arroios / Anjos', 'in Arroios / Anjos'),
    ('alvalade-areeiro', 'Alvalade / Areeiro', 'de Alvalade / Areeiro', 'in Alvalade / Areeiro'),
    ('estrela-campo-de-ourique', 'Estrela / Campo de Ourique', 'de Estrela / Campo de Ourique', 'in Estrela / Campo de Ourique'),
    ('alcantara-belem-ajuda', 'Alcântara / Belém / Ajuda', 'de Alcântara / Belém / Ajuda', 'in Alcântara / Belém / Ajuda'),
    ('benfica-carnide-telheiras', 'Benfica / Carnide / Telheiras', 'de Benfica / Carnide / Telheiras', 'in Benfica / Carnide / Telheiras'),
    ('lumiar-santa-clara', 'Lumiar / Santa Clara', 'de Lumiar / Santa Clara', 'in Lumiar / Santa Clara'),
    ('olivais-parque-das-nacoes', 'Olivais / Parque das Nações', 'de Olivais / Parque das Nações', 'in Olivais / Parque das Nações'),
    ('marvila-beato-penha-de-franca', 'Marvila / Beato / Penha de França', 'de Marvila / Beato / Penha de França', 'in Marvila / Beato / Penha de França')
),
seed_rows (
  slug,
  title,
  summary,
  description,
  idea_type,
  category,
  city,
  neighborhood,
  status,
  participation_needs,
  creator_display_name,
  organizer_visibility
) as (
  select
    'people-in-my-neighbourhood-' || slug_suffix,
    'Pessoas do Meu Bairro / People in My Neighbourhood',
    'PT: Pequeno grupo para conhecer vizinhos, descobrir iniciativas locais e fazer coisas juntos. EN: A small group to meet neighbours, discover local initiatives and do things together.',
    'PT: Criar um pequeno grupo de pessoas ' || pt_place_phrase || ' que vivem perto umas das outras e querem conhecer melhor quem está à volta, descobrir iniciativas locais e fazer coisas em conjunto. Importa porque é comum viver durante anos no mesmo bairro sem conhecer quase ninguém fora do círculo habitual. Quem pode contribuir: moradores novos e antigos, estudantes, famílias, pessoas que vivem sozinhas e trabalhadores remotos. Primeiro passo: juntar entre 6 e 10 pessoas do mesmo bairro para um café ou passeio e escolher uma primeira atividade para fazer em conjunto. Temas: Vizinhança, Comunidade, Convívio.' || E'\n\n' ||
    'EN: Create a small group for people ' || en_place_phrase || ' who live near one another and want to meet their neighbours, discover local initiatives and do things together. It matters because it is common to live in the same neighbourhood for years without meeting many people outside your usual circle. Who can contribute: new and long-term residents, students, families, people living alone and remote workers. First step: bring together 6 to 10 people from the same neighbourhood for a coffee or a walk, then choose a first activity to do together. Themes: Neighbourhood, Community, Social connection.',
    'initiative',
    'other',
    'Lisbon',
    neighborhood,
    'open',
    array['attend', 'organize', 'volunteer']::text[],
    'Kintrae Community',
    'public'
  from lisbon_neighborhoods
  union all
  values
  (
    'lisbon-skill-swap',
    'Troca de Saberes Lisboa / Lisbon Skill Swap',
    'PT: Grupo para trocar saberes práticos. EN: A group for exchanging practical skills without money or formal structures.',
    'PT: Criar um grupo onde cada pessoa partilha algo que sabe fazer e escolhe algo que gostaria de aprender: fotografia, costura, Excel, guitarra, culinária, bricolage, línguas, programação ou qualquer outro saber. Permite conhecer pessoas através de algo concreto e útil, trocar conhecimentos sem dinheiro e começar uma comunidade sem precisar de uma estrutura formal. Quem pode contribuir: qualquer pessoa com algo para ensinar ou vontade de aprender, independentemente da experiência. Primeiro passo: reunir 10 pessoas e criar uma lista simples com duas colunas: posso ensinar e quero aprender. Temas: Partilha de competências, Aprendizagem, Comunidade.' || E'\n\n' ||
    'EN: Create a group where everyone shares something they know and chooses something they would like to learn: photography, sewing, Excel, guitar, cooking, DIY, languages, coding or any other skill. It helps people meet through something practical and useful, exchange knowledge without money and start a community without needing a formal structure. Who can contribute: anyone with something to teach or a desire to learn, regardless of experience. First step: bring together 10 people and create a simple list with two columns: I can teach and I want to learn. Themes: Skill sharing, Learning, Community.',
    'initiative',
    'education',
    'Lisbon',
    'Arroios / Anjos',
    'open',
    array['attend', 'organize', 'offer_skills']::text[],
    'Kintrae Community',
    'public'
  ),
  (
    'sunday-without-plans',
    'Domingo sem Plano / Sunday Without Plans',
    'PT: Encontros simples para fazer coisas em Lisboa ao fim de semana. EN: Easy weekend gatherings for people without fixed plans.',
    'PT: Criar um grupo para pessoas que querem fazer coisas em Lisboa ao fim de semana, mas nem sempre têm companhia: caminhadas, exposições, mercados, piqueniques, jogos ou eventos locais. É uma forma acessível e descontraída de transformar desconhecidos em comunidade, sem exigir um compromisso elevado desde o início. Quem pode contribuir: recém-chegados, pessoas que querem alargar o seu círculo social, estudantes, freelancers e residentes locais. Primeiro passo: escolher uma atividade gratuita ou económica e marcar o primeiro encontro para um domingo. Temas: Convívio, Cultura, Vida local.' || E'\n\n' ||
    'EN: Create a group for people who want to do things in Lisbon at the weekend but do not always have company: walks, exhibitions, markets, picnics, games or local events. It is an easy and relaxed way to turn strangers into a community without requiring a major commitment from the start. Who can contribute: newcomers, people who want to expand their social circle, students, freelancers and local residents. First step: choose a free or low-cost activity and schedule the first gathering for a Sunday. Themes: Social connection, Culture, Local life.',
    'initiative',
    'leisure',
    'Lisbon',
    null,
    'open',
    array['attend', 'organize']::text[],
    'Kintrae Community',
    'public'
  ),
  (
    'world-kitchen-in-the-neighbourhood',
    'Cozinha do Mundo no Bairro / World Kitchen in the Neighbourhood',
    'PT: Refeições comunitárias para cozinhar e trocar receitas. EN: Community meals for cooking together and exchanging recipes.',
    'PT: Juntar pessoas de diferentes origens para cozinhar, trocar receitas e organizar pequenas refeições comunitárias. A comida cria ligações com facilidade e permite que pessoas de diferentes idades, línguas e origens participem em pé de igualdade. Quem pode contribuir: moradores, comunidades migrantes, pessoas que gostam de cozinhar e quem simplesmente queira participar numa refeição partilhada. Primeiro passo: encontrar cinco pessoas, cada uma com uma receita ligada à sua história, e organizar um primeiro jantar partilhado. Temas: Cultura, Alimentação, Interculturalidade.' || E'\n\n' ||
    'EN: Bring together people from different backgrounds to cook, exchange recipes and organize small community meals. Food creates connections naturally and allows people of different ages, languages and backgrounds to participate as equals. Who can contribute: residents, migrant communities, people who enjoy cooking and anyone who simply wants to join a shared meal. First step: find five people, each with a recipe connected to their story, and organize the first shared dinner. Themes: Culture, Food, Intercultural exchange.',
    'initiative',
    'food',
    'Lisbon',
    'Arroios / Anjos',
    'open',
    array['attend', 'organize', 'offer_skills']::text[],
    'Kintrae Community',
    'public'
  )
)
insert into public.community_ideas (
  slug,
  title,
  summary,
  description,
  idea_type,
  category,
  city,
  neighborhood,
  status,
  participation_needs,
  created_by,
  creator_display_name,
  organizer_visibility,
  reviewed_at
)
select
  seed_rows.slug,
  seed_rows.title,
  seed_rows.summary,
  seed_rows.description,
  seed_rows.idea_type,
  seed_rows.category,
  seed_rows.city,
  seed_rows.neighborhood,
  seed_rows.status,
  seed_rows.participation_needs,
  seed_user.id,
  seed_rows.creator_display_name,
  seed_rows.organizer_visibility,
  now()
from seed_rows
cross join seed_user
on conflict (slug) do update
set
  title = excluded.title,
  summary = excluded.summary,
  description = excluded.description,
  idea_type = excluded.idea_type,
  category = excluded.category,
  city = excluded.city,
  neighborhood = excluded.neighborhood,
  status = excluded.status,
  participation_needs = excluded.participation_needs,
  creator_display_name = excluded.creator_display_name,
  organizer_visibility = excluded.organizer_visibility,
  reviewed_at = coalesce(public.community_ideas.reviewed_at, excluded.reviewed_at),
  updated_at = now()
where public.community_ideas.created_by = excluded.created_by
  or public.community_ideas.creator_display_name = 'Kintrae Community';
