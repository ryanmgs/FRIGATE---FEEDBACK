-- FRIGATE Feedback: execute este arquivo no SQL Editor do Supabase.

create extension if not exists pgcrypto;

create table if not exists public.feedback_responses (
  id uuid primary key default gen_random_uuid(),
  overall_rating integer not null check (overall_rating between 1 and 5),
  usefulness text not null,
  favorite_feature text not null,
  ease_of_use text not null,
  daily_use text not null,
  improvement text not null default '',
  visual_rating integer not null check (visual_rating between 1 and 5),
  explanation_rating integer not null check (explanation_rating between 1 and 5),
  created_at timestamptz not null default now()
);

alter table public.feedback_responses enable row level security;

drop policy if exists "Public can submit feedback" on public.feedback_responses;
create policy "Public can submit feedback"
on public.feedback_responses
for insert
to anon, authenticated
with check (true);

drop policy if exists "Authenticated admins can read feedback" on public.feedback_responses;
create policy "Authenticated admins can read feedback"
on public.feedback_responses
for select
to authenticated
using (true);

grant insert on public.feedback_responses to anon, authenticated;
grant select on public.feedback_responses to authenticated;

-- IMPORTANTE:
-- No Supabase, abra Database > Replication (ou Integrations > Realtime,
-- dependendo da interface) e habilite Realtime para a tabela
-- public.feedback_responses.
-- Não crie políticas públicas de SELECT, UPDATE ou DELETE.
