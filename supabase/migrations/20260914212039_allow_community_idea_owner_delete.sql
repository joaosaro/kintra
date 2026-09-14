create policy "community_ideas_delete_owner"
on public.community_ideas
for delete
to authenticated
using (created_by = (select auth.uid()));
