-- EMSI Connect : à exécuter une fois dans Supabase > SQL Editor.
-- Activer aussi Authentication > Sign In / Providers > Anonymous sign-ins.

create table campus_swaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  prenom text not null, nom text not null, niveau text not null,
  ville text not null, classe text not null, campusdesire text not null,
  numero text not null unique,
  created_at timestamptz not null default now()
);

create table group_swaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  prenom text not null, nom text not null, niveau text not null,
  ville text not null, campus text not null,
  groupe_actuel text not null, groupe_souhaite text not null,
  numero text not null unique,
  created_at timestamptz not null default now()
);

create table logements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  prenom text not null, nom text not null, niveau text not null,
  ville text not null, campus text not null,
  prix numeric not null check (prix >= 0),
  description text not null check (length(description) <= 2000),
  type_logement text not null, numero text not null,
  created_at timestamptz not null default now()
);

-- Lecture pour toute session (même anonyme) ; création et suppression par l'auteur seulement.
do $$
declare t text;
begin
  foreach t in array array['campus_swaps', 'group_swaps', 'logements'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "lecture" on %I for select to authenticated using (true)', t);
    execute format('create policy "creation" on %I for insert to authenticated with check (user_id = auth.uid())', t);
    execute format('create policy "suppression" on %I for delete to authenticated using (user_id = auth.uid())', t);
    execute format('alter publication supabase_realtime add table %I', t);
  end loop;
end $$;
