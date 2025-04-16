-- 1. Habilitar a extensão unaccent (para remover acentos)
CREATE EXTENSION IF NOT EXISTS unaccent SCHEMA public;

-- 2. Habilitar a extensão pg_trgm (para buscas eficientes com LIKE)
CREATE EXTENSION IF NOT EXISTS pg_trgm SCHEMA public;

-- 3. Criar a função immutable_unaccent (wrapper para unaccent, marcada como IMMUTABLE)
CREATE OR REPLACE FUNCTION public.immutable_unaccent(text) RETURNS text AS $$
BEGIN
  RETURN unaccent($1);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- 4. Criar os índices GIN com pg_trgm para acelerar as buscas
CREATE INDEX IF NOT EXISTS idx_servico_cnae_codigo_trgm
ON "ServicoCnae" USING GIN (public.immutable_unaccent(LOWER("codigoServico")) gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_servico_cnae_descricao_trgm
ON "ServicoCnae" USING GIN (public.immutable_unaccent(LOWER("descricao")) gin_trgm_ops);