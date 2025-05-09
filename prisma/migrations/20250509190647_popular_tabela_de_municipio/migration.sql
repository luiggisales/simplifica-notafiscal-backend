-- This is an empty migration.

INSERT INTO public."Municipio" (id, codigo_ibge, nome, uf, "createdAt", "updatedAt")
VALUES
  (nextval('Municipio_id_seq'), '2303709', 'Caucaia',   'CE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (nextval('Municipio_id_seq'), '2304400', 'Fortaleza', 'CE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (nextval('Municipio_id_seq'), '2305407', 'Icó',       'CE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
