-- Keep initial Kintrae community ideas visible to members by default.

update public.community_ideas
set
  organizer_visibility = 'members',
  updated_at = now()
where creator_display_name = 'Kintrae Community'
  and slug in (
    'people-in-my-neighbourhood-centro-historico',
    'people-in-my-neighbourhood-centro-avenidas',
    'people-in-my-neighbourhood-arroios-anjos',
    'people-in-my-neighbourhood-alvalade-areeiro',
    'people-in-my-neighbourhood-estrela-campo-de-ourique',
    'people-in-my-neighbourhood-alcantara-belem-ajuda',
    'people-in-my-neighbourhood-benfica-carnide-telheiras',
    'people-in-my-neighbourhood-lumiar-santa-clara',
    'people-in-my-neighbourhood-olivais-parque-das-nacoes',
    'people-in-my-neighbourhood-marvila-beato-penha-de-franca',
    'lisbon-skill-swap',
    'sunday-without-plans',
    'world-kitchen-in-the-neighbourhood'
  );
