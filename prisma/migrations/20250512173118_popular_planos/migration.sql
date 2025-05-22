-- AlterTable
ALTER TABLE "Planos" ADD COLUMN     "limiteNotas" INTEGER NOT NULL DEFAULT 0;


INSERT INTO
  public."Planos" (
    id,
    tipo,
    descricao,
    itens,
    "limiteNotas",
    destaque,
    ativo,
    ordem_exibicao,
    created_at,
    updated_at,
    valor,
    titulo
  )
VALUES
  (
    nextval('"Planos_id_seq"'::regclass),
    'MENSAL',
    'Perfeito para comercios pequenos.',
    '{Limite de até 15 notas fiscais, Relatórios Básicos}',
    15,
    false,
    true,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP,
    0.00,
    'Básico'
  );

INSERT INTO
  public."Planos" (
    id,
    tipo,
    descricao,
    itens,
    "limiteNotas",
    destaque,
    ativo,
    ordem_exibicao,
    created_at,
    updated_at,
    valor,
    titulo
  )
VALUES
  (
    nextval('"Planos_id_seq"'::regclass),
    'MENSAL',
    'Perfeito para empresas de pequeno porte.',
    '{Limite de até 50 notas fiscais, Análise avançada de notas fiscais, Suporte por e-mail 24/7, Suporte por telefone 24/7, Relatorios avançados, Contato com contador para dúvidas}',
    50, -- Limite de notas fiscais
    true,
    true,
    2,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP,
    64.99,
    'Premium'
  );

INSERT INTO
  public."Planos" (
    id,
    tipo,
    descricao,
    itens,
    "limiteNotas",
    destaque,
    ativo,
    ordem_exibicao,
    created_at,
    updated_at,
    valor,
    titulo
  )
VALUES
  (
    nextval('"Planos_id_seq"'::regclass),
    'MENSAL',
    'Perfeito para empresas de grande porte.',
    '{Sem limite de notas fiscais, Análise avançada de notas fiscais, Suporte por e-mail 24/7, Suporte por telefone 24/7, Relatorios avançados, Contato com contador para dúvidas, Suporte para empresas de grande porte}',
    0,  -- Limite de notas fiscais (0) ilimitado
    false,
    true,
    3,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP,
    102.99,
    'Profissional'
  );