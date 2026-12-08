-- 在 Supabase Dashboard -> SQL Editor 里粘贴并点击 Run 即可完成建表与权限配置：

create table if not exists public.guestbook_notes (
  id bigint generated always as identity primary key,
  author text not null check (char_length(author) between 1 and 24),
  message text not null check (char_length(message) between 1 and 160),
  date_label text not null default '',
  created_at timestamptz not null default now()
);

-- 开启行级安全策略（RLS）：允许所有访客读取和新增留言，不允许删除或篡改他人留言
alter table public.guestbook_notes enable row level security;

create policy "Anyone can read guestbook notes"
  on public.guestbook_notes for select
  using (true);

create policy "Anyone can insert guestbook notes"
  on public.guestbook_notes for insert
  with check (char_length(author) between 1 and 24 and char_length(message) between 1 and 160);

-- 预置几条初始漂流纸条
insert into public.guestbook_notes (author, message, date_label) values
  ('秋芍药', '欢迎来到我的四季小屋！挑一个喜欢的季节，戴上耳机慢慢逛，也欢迎在星空漂流瓶里留下一张纸条 ✨', '小屋主人');
