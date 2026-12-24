-- Login com Google: o nome do usuario vem em full_name ou name (padrao do Google).
-- APLICADA no projeto alvmzypczzwzotjnvflc.
-- Ordem do nome: nome (cadastro por e-mail), full_name, name, parte do e-mail antes do @.
-- A regra de primeira conta administradora nao muda.
CREATE OR REPLACE FUNCTION public.handle_new_user_profile()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_profile_count INTEGER;
    v_assigned_role VARCHAR(20) := 'usuario';
    v_display_name TEXT;
BEGIN
    LOCK TABLE public.profiles IN EXCLUSIVE MODE;

    SELECT COUNT(*) INTO v_profile_count FROM public.profiles;

    IF v_profile_count = 0 THEN
        v_assigned_role := 'admin';
    ELSE
        v_assigned_role := 'usuario';
    END IF;

    v_display_name := COALESCE(
        NULLIF(NEW.raw_user_meta_data->>'nome', ''),
        NULLIF(NEW.raw_user_meta_data->>'full_name', ''),
        NULLIF(NEW.raw_user_meta_data->>'name', ''),
        split_part(NEW.email, '@', 1)
    );

    INSERT INTO public.profiles (id, nome, tema, role)
    VALUES (
        NEW.id,
        v_display_name,
        'automatico',
        v_assigned_role
    )
    ON CONFLICT (id) DO UPDATE
    SET nome = COALESCE(public.profiles.nome, EXCLUDED.nome);

    RETURN NEW;
END;
$function$;
