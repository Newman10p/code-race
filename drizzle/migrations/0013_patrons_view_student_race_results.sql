CREATE POLICY "Patrons view own students participation" ON public.participants FOR SELECT TO authenticated
USING (user_id IS NOT NULL AND public.is_my_org_member(user_id));