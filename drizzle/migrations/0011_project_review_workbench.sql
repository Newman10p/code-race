ALTER TABLE public.project_submissions
  ADD COLUMN IF NOT EXISTS review_status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS rubric_id uuid REFERENCES public.criteria_rubrics(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS dimension_scores jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS total_score numeric,
  ADD COLUMN IF NOT EXISTS feedback text,
  ADD COLUMN IF NOT EXISTS reviewed_by uuid,
  ADD COLUMN IF NOT EXISTS reviewed_at timestamptz;

ALTER TABLE public.project_submissions
  ADD CONSTRAINT project_submissions_review_status_check
  CHECK (review_status IN ('pending','reviewed','needs_changes'));

CREATE OR REPLACE FUNCTION public.guard_project_review_fields()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF current_setting('app.project_review', true) = 'on' THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.review_status := 'pending'; NEW.rubric_id := NULL; NEW.dimension_scores := '{}'::jsonb;
    NEW.total_score := NULL; NEW.feedback := NULL; NEW.reviewed_by := NULL; NEW.reviewed_at := NULL;
  ELSE
    NEW.review_status := OLD.review_status; NEW.rubric_id := OLD.rubric_id; NEW.dimension_scores := OLD.dimension_scores;
    NEW.total_score := OLD.total_score; NEW.feedback := OLD.feedback; NEW.reviewed_by := OLD.reviewed_by; NEW.reviewed_at := OLD.reviewed_at;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS guard_project_review_fields ON public.project_submissions;
CREATE TRIGGER guard_project_review_fields BEFORE INSERT OR UPDATE ON public.project_submissions
FOR EACH ROW EXECUTE FUNCTION public.guard_project_review_fields();

CREATE OR REPLACE FUNCTION public.review_project_submission(
  _id uuid, _status text, _rubric uuid, _scores jsonb, _total numeric, _feedback text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT (public.has_role(auth.uid(),'setter') OR public.has_role(auth.uid(),'admin')) THEN
    RAISE EXCEPTION 'Only setters can review projects';
  END IF;
  IF _status NOT IN ('pending','reviewed','needs_changes') THEN RAISE EXCEPTION 'Invalid status'; END IF;
  PERFORM set_config('app.project_review','on',true);
  UPDATE public.project_submissions SET
    review_status = _status, rubric_id = _rubric, dimension_scores = COALESCE(_scores,'{}'::jsonb),
    total_score = _total, feedback = _feedback, reviewed_by = auth.uid(), reviewed_at = now()
  WHERE id = _id;
  PERFORM set_config('app.project_review','off',true);
END $$;

REVOKE ALL ON FUNCTION public.review_project_submission(uuid,text,uuid,jsonb,numeric,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.review_project_submission(uuid,text,uuid,jsonb,numeric,text) TO authenticated;