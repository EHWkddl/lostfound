-- ============================================================
-- 분실물 시스템 Supabase 스키마 (시연용)
-- Supabase 대시보드 → SQL Editor 에 붙여넣고 RUN 하세요.
-- ============================================================

-- 1) 분실물 테이블
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  item_id text unique not null,            -- 온체인과 매핑되는 ID
  name text not null,
  description text,
  image_url text,
  category text,
  found_location text,                     -- 발견 장소
  storage_location text,                   -- 보관 장소
  status text not null default 'REGISTERED',  -- REGISTERED | REQUESTED | RETURNED
  metadata jsonb,                          -- metadata JSON 전체
  metadata_uri text,                       -- metadataURI (온체인에 저장한 값)
  register_tx text,                        -- 등록 트랜잭션 해시
  return_tx text,                          -- 반환 트랜잭션 해시
  created_at timestamptz not null default now()
);

-- 2) 소유권 확인 요청 테이블
create table if not exists public.ownership_requests (
  id uuid primary key default gen_random_uuid(),
  item_id text not null references public.items(item_id) on delete cascade,
  requester_email text,
  requester_wallet text,
  message text,                            -- 사용자가 입력한 본인 확인 근거
  request_hash text,                       -- 온체인에 남긴 요청 해시
  request_tx text,                         -- 요청 트랜잭션 해시
  status text not null default 'PENDING',  -- PENDING | APPROVED
  created_at timestamptz not null default now()
);

-- ============================================================
-- RLS (시연용: 로그인한 사용자에게 넉넉히 허용)
-- 실제 서비스에서는 role 테이블/관리자 정책으로 제한 권장
-- ============================================================
alter table public.items enable row level security;
alter table public.ownership_requests enable row level security;

drop policy if exists "items_all_auth" on public.items;
create policy "items_all_auth" on public.items
  for all to authenticated using (true) with check (true);

drop policy if exists "reqs_all_auth" on public.ownership_requests;
create policy "reqs_all_auth" on public.ownership_requests
  for all to authenticated using (true) with check (true);
