-- tomenota: lembrar para onde uma tarefa foi movida (>) ou adiada (<).
-- 'AAAA-MM-DD' = um dia; 'AAAA-MM' = um mês do Future Log (sem dia).
alter table public.entries add column if not exists moved_to text
  check (moved_to is null or moved_to ~ '^\d{4}-\d{2}(-\d{2})?$');
