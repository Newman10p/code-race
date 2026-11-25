CREATE OR REPLACE FUNCTION public.is_session_host(_session uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.game_sessions WHERE id = _session AND host_id = auth.uid())
$$;
CREATE OR REPLACE FUNCTION public.is_session_player(_session uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.participants WHERE session_id = _session AND user_id = auth.uid())
$$;
CREATE OR REPLACE FUNCTION public.participant_session(_participant uuid) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT session_id FROM public.participants WHERE id = _participant
$$;
CREATE OR REPLACE FUNCTION public.owns_participant(_participant uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.participants WHERE id = _participant AND user_id = auth.uid())
$$;

DROP POLICY IF EXISTS "Anyone can view sessions" ON public.game_sessions;
CREATE POLICY "Involved users view sessions" ON public.game_sessions FOR SELECT TO authenticated
USING (host_id = auth.uid() OR status IN ('lobby','active') OR public.is_session_player(id));

DROP POLICY IF EXISTS "Anyone can join" ON public.participants;
DROP POLICY IF EXISTS "Anyone can update participant" ON public.participants;
DROP POLICY IF EXISTS "Anyone can view participants" ON public.participants;
CREATE POLICY "Users join as themselves" ON public.participants FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());
CREATE POLICY "Player or host updates participant" ON public.participants FOR UPDATE TO authenticated
USING (user_id = auth.uid() OR public.is_session_host(session_id))
WITH CHECK (user_id = auth.uid() OR public.is_session_host(session_id));
CREATE POLICY "Session members view participants" ON public.participants FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.is_session_host(session_id) OR public.is_session_player(session_id) OR public.is_staff());

DROP POLICY IF EXISTS "Anyone can insert answers" ON public.participant_answers;
DROP POLICY IF EXISTS "Anyone can update answers" ON public.participant_answers;
DROP POLICY IF EXISTS "Anyone can view answers" ON public.participant_answers;
CREATE POLICY "Players insert own answers" ON public.participant_answers FOR INSERT TO authenticated
WITH CHECK (public.owns_participant(participant_id));
CREATE POLICY "Player or host updates answers" ON public.participant_answers FOR UPDATE TO authenticated
USING (public.owns_participant(participant_id) OR public.is_session_host(public.participant_session(participant_id)))
WITH CHECK (public.owns_participant(participant_id) OR public.is_session_host(public.participant_session(participant_id)));
CREATE POLICY "Player or host views answers" ON public.participant_answers FOR SELECT TO authenticated
USING (public.owns_participant(participant_id) OR public.is_session_host(public.participant_session(participant_id)) OR public.is_staff());