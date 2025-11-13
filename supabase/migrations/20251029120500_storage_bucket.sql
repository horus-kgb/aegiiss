-- Create storage bucket for job artifacts if not exists
insert into storage.buckets (id, name, public)
  values ('job-artifacts', 'job-artifacts', true)
on conflict (id) do nothing;


