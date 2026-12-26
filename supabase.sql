-- Troque os dois e-mails pelos seus antes de executar.
create table servicos (id text primary key, dados jsonb not null);
alter table servicos enable row level security;
create policy familia on servicos for all to authenticated
  using (auth.jwt()->>'email' in ('seu@email.com','pai@email.com'))
  with check (auth.jwt()->>'email' in ('seu@email.com','pai@email.com'));
insert into storage.buckets (id,name,public) values ('fotos','fotos',false);
create policy fotos_familia on storage.objects for all to authenticated
  using (bucket_id='fotos' and auth.jwt()->>'email' in ('seu@email.com','pai@email.com'))
  with check (bucket_id='fotos' and auth.jwt()->>'email' in ('seu@email.com','pai@email.com'));
