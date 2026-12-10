-- Pelepasan Informasi Medis (Buku Register, Pengajuan, Persyaratan, Tracking & Informed Consent).
-- Adds table public.pelepasan_informasi, includes it in private.clinical_tables() so class seeding/reset/audit
-- work identically across all hospital classrooms, and adds 'pelepasaninformasi' to practice roles.

create or replace function private.clinical_tables() returns text[]
language sql immutable set search_path = public as $$
  select array['patients','registrations','general_consents','informed_consents','medical_records','cppt',
               'asuhan_keperawatan','resume_medis','coding','claims','billing','beds','dokumen_berkas',
               'staff_directory','pelepasan_informasi']
         || private.master_tables()
$$;

insert into public.table_modules (table_name, modules) values
  ('pelepasan_informasi', '{pelepasaninformasi}')
on conflict (table_name) do nothing;

create table if not exists public.pelepasan_informasi (
  class_id uuid not null references public.classes(id) on delete cascade,
  id text not null check (length(id) between 1 and 200),
  data jsonb not null check (jsonb_typeof(data) = 'object' and data->>'id' = id),
  seq bigint generated always as identity,
  created_by uuid,
  updated_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (class_id, id)
);

create index if not exists pelepasan_informasi_class_order
  on public.pelepasan_informasi (class_id, created_at desc, seq);

alter table public.pelepasan_informasi enable row level security;

create trigger stamp_row before insert or update on public.pelepasan_informasi
  for each row execute function private.stamp_row();

create trigger audit_row_change after insert or update or delete on public.pelepasan_informasi
  for each row execute function private.audit_row_change();

create policy pelepasan_informasi_select on public.pelepasan_informasi for select to simrs_user
  using (public.can_read_class(class_id));

create policy pelepasan_informasi_insert on public.pelepasan_informasi for insert to simrs_user
  with check (public.can_write(class_id, 'pelepasan_informasi'));

create policy pelepasan_informasi_update on public.pelepasan_informasi for update to simrs_user
  using (public.can_write(class_id, 'pelepasan_informasi'))
  with check (public.can_write(class_id, 'pelepasan_informasi'));

create policy pelepasan_informasi_delete on public.pelepasan_informasi for delete to simrs_user
  using (public.can_write(class_id, 'pelepasan_informasi'));

revoke all on public.pelepasan_informasi from public;

update public.practice_roles r
set access = r.access || array(
  select m from unnest(array['pelepasaninformasi']::text[]) with ordinality as x(m, i)
  where not (m = any (r.access)) order by i
)
where r.id in ('R03','R05','R07','R08','R09','R11','R12','R13');
