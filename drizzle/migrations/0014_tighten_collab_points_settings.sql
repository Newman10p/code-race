DROP POLICY IF EXISTS "Signed in users view points" ON public.collab_points;
CREATE POLICY "View own, group-mates or staff points" ON public.collab_points FOR SELECT TO authenticated
USING (
  user_id = auth.uid() OR public.is_staff() OR EXISTS (
    SELECT 1 FROM public.collab_group_members a JOIN public.collab_group_members b ON a.group_id = b.group_id
    WHERE a.user_id = auth.uid() AND b.user_id = collab_points.user_id
  )
);
DROP POLICY IF EXISTS "read settings" ON public.collab_settings;
CREATE POLICY "Signed in users read settings" ON public.collab_settings FOR SELECT TO authenticated
USING (auth.uid() IS NOT NULL);