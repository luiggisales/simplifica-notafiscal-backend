-- Habilitar a extensão pgcrypto para criptografar senhas
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Criar a função para criptografar a senha
CREATE OR REPLACE FUNCTION encrypt_password(password text) 
RETURNS text AS $$
BEGIN
  -- Utiliza o método crypt() da extensão pgcrypto com salt gerado automaticamente
  RETURN crypt(password, gen_salt('bf', 10)); 
END;
$$ LANGUAGE plpgsql;

-- This is an empty migration.
INSERT INTO "Usuario" ("email", "senha", "e_contribuinte", "role") VALUES ('admin@gmail.com', encrypt_password('P0o9i8u7y6?1'), false, 'ADMIN');