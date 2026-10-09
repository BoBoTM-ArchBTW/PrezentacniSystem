-- Schéma pro PrezentacniSystem v Supabase
-- Tento skript stačí zkopírovat a spustit v Supabase SQL Editoru (https://supabase.com/dashboard)

create table if not exists public.presentations (
  id text primary key,
  title text not null,
  topic text not null,
  mode text not null default 'fsd',
  theme text not null default 'modern-dark',
  slides jsonb not null default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Index pro rychlé řazení podle data úpravy
create index if not exists presentations_updated_at_idx on public.presentations (updated_at desc);

-- Zapnutí Row Level Security (RLS)
alter table public.presentations enable row level security;

-- Povolení přístupu pro čtení i zápis přes anonymní API klíč
drop policy if exists "Povolit verejny pristup pro cteni i zapis" on public.presentations;
create policy "Povolit verejny pristup pro cteni i zapis"
  on public.presentations
  for all
  using (true)
  with check (true);
