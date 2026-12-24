-- Harden blog_categories and blog_posts RLS so only admins can manage them
DROP POLICY IF EXISTS "Allow authenticated admins to read all blog_posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Allow authenticated to insert blog_categories" ON public.blog_categories;
DROP POLICY IF EXISTS "Allow authenticated to update blog_categories" ON public.blog_categories;
DROP POLICY IF EXISTS "Allow authenticated to delete blog_categories" ON public.blog_categories;
DROP POLICY IF EXISTS "Allow authenticated to insert blog_posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Allow authenticated to update blog_posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Allow authenticated to delete blog_posts" ON public.blog_posts;

CREATE POLICY "Allow admins to read all blog_posts" ON public.blog_posts
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Allow admins to manage blog_categories" ON public.blog_categories
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Allow admins to manage blog_posts" ON public.blog_posts
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
