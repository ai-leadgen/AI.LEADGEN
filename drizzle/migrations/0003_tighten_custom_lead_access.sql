DROP POLICY IF EXISTS "Signed-in members read lead scripts" ON public.custom_lead_scripts;
CREATE POLICY "Members in good standing read lead scripts" ON public.custom_lead_scripts
  FOR SELECT TO authenticated
  USING (NOT EXISTS (
    SELECT 1 FROM public.member_flags f
    WHERE f.user_id = (SELECT auth.uid()) AND f.status = 'suspended'
  ));

DROP POLICY IF EXISTS "Anyone reads lead teasers" ON public.custom_leads;
REVOKE ALL ON public.custom_leads FROM anon, authenticated;
GRANT ALL ON public.custom_leads TO service_role;