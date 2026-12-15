-- =========================================================
-- Morning Reader — Supabase 初期セットアップ SQL
-- Supabase 左メニュー「SQL Editor」に丸ごと貼り付けて「Run」を押してください
-- =========================================================

-- 1. 記事テーブル
create table if not exists public.articles (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  title text not null,
  markdown text not null,
  highlights jsonb not null default '[]'::jsonb,
  progress double precision not null default 0,
  created_date text not null,
  source text not null default 'manual',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- 2. 用語・メモテーブル
create table if not exists public.notes (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  term text not null,
  category text not null default '英語フレーズ',
  meaning text not null default '',
  source_title text not null default '',
  created_date text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- 3. Todoテーブル
create table if not exists public.todos (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  title text not null,
  due text not null default '',
  done boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- 4. 表示設定テーブル（テーマ・文字サイズなど）
create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- =========================================================
-- アクセス権限（ログイン済みユーザーのみ）
-- =========================================================
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.articles to authenticated;
grant select, insert, update, delete on public.notes to authenticated;
grant select, insert, update, delete on public.todos to authenticated;
grant select, insert, update, delete on public.user_settings to authenticated;

-- =========================================================
-- RLS（Row Level Security：本人以外の読み書きを完全ブロック）
-- =========================================================
alter table public.articles enable row level security;
alter table public.notes enable row level security;
alter table public.todos enable row level security;
alter table public.user_settings enable row level security;

drop policy if exists "articles_own_all" on public.articles;
create policy "articles_own_all" on public.articles
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "notes_own_all" on public.notes;
create policy "notes_own_all" on public.notes
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "todos_own_all" on public.todos;
create policy "todos_own_all" on public.todos
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "user_settings_own_all" on public.user_settings;
create policy "user_settings_own_all" on public.user_settings
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
