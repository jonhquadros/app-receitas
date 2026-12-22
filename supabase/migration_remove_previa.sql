-- Remove a previa publica de receitas (decisao de 22/12/2026).
-- APLICADA no projeto alvmzypczzwzotjnvflc.
-- So assinante ativo (ou admin, via has_active_subscription) le receitas e suas tabelas filhas.
-- A coluna is_preview permanece no banco, mas nao libera mais leitura.
-- CASE garante que has_active_subscription so e chamada para usuarios autenticados
-- (o papel anon nao tem EXECUTE nessa funcao, e o Postgres checa esse privilegio no plano).

DROP POLICY IF EXISTS "Leitura de receitas: preview público ou assinante ativo" ON public.recipes;
CREATE POLICY "Leitura de receitas: preview público ou assinante ativo" ON public.recipes
  FOR SELECT TO public
  USING (CASE WHEN auth.role() = 'authenticated' THEN public.has_active_subscription(auth.uid()) ELSE false END);

DROP POLICY IF EXISTS "Leitura de ingredientes via regra da receita" ON public.recipe_ingredients;
CREATE POLICY "Leitura de ingredientes via regra da receita" ON public.recipe_ingredients
  FOR SELECT TO public
  USING (CASE WHEN auth.role() = 'authenticated' THEN public.has_active_subscription(auth.uid()) ELSE false END);

DROP POLICY IF EXISTS "Leitura de passos via regra da receita" ON public.recipe_steps;
CREATE POLICY "Leitura de passos via regra da receita" ON public.recipe_steps
  FOR SELECT TO public
  USING (CASE WHEN auth.role() = 'authenticated' THEN public.has_active_subscription(auth.uid()) ELSE false END);

DROP POLICY IF EXISTS "Leitura de dicas via regra da receita" ON public.recipe_tips;
CREATE POLICY "Leitura de dicas via regra da receita" ON public.recipe_tips
  FOR SELECT TO public
  USING (CASE WHEN auth.role() = 'authenticated' THEN public.has_active_subscription(auth.uid()) ELSE false END);

DROP POLICY IF EXISTS "Leitura de utensílios via regra da receita" ON public.recipe_utensils;
CREATE POLICY "Leitura de utensílios via regra da receita" ON public.recipe_utensils
  FOR SELECT TO public
  USING (CASE WHEN auth.role() = 'authenticated' THEN public.has_active_subscription(auth.uid()) ELSE false END);
