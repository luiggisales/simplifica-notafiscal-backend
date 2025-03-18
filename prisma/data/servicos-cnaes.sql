-- Criação da tabela (caso ainda não exista)
CREATE TABLE IF NOT EXISTS servico_cnae (
  id SERIAL PRIMARY KEY,
  codigo_servico VARCHAR(10) NOT NULL UNIQUE,
  descricao TEXT NOT NULL,
  cnaes VARCHAR[] NOT NULL,
  aliquota_maxima NUMERIC(5,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inserção dos serviços da Lei Complementar nº 116/2003
INSERT INTO servico_cnae (codigo_servico, descricao, cnaes, aliquota_maxima) VALUES
-- 1 - Serviços de informática e congêneres
('1.01', 'Análise e desenvolvimento de sistemas', ARRAY['6201-5/01', '6202-3/00'], 5.0),
('1.02', 'Programação', ARRAY['6201-5/01', '6202-3/00'], 5.0),
('1.03', 'Processamento de dados e congêneres', ARRAY['6203-1/00', '6311-9/00'], 5.0),
('1.04', 'Elaboração de programas de computadores, inclusive de jogos eletrônicos', ARRAY['6201-5/02', '6202-3/00'], 5.0),
('1.05', 'Licenciamento ou cessão de direito de uso de programas de computação', ARRAY['6209-1/00'], 5.0),
('1.06', 'Assessoria e consultoria em informática', ARRAY['6204-0/00'], 5.0),
('1.07', 'Suporte técnico em informática, inclusive instalação, configuração e manutenção de programas de computação e bancos de dados', ARRAY['6209-1/00', '9511-8/00'], 5.0),
('1.08', 'Planejamento, confecção, manutenção e atualização de páginas eletrônicas', ARRAY['6201-5/01', '6319-4/00'], 5.0),

-- 2 - Serviços de pesquisas e desenvolvimento de qualquer natureza
('2.01', 'Serviços de pesquisas e desenvolvimento de qualquer natureza', ARRAY['7210-0/00', '7220-7/00'], 5.0),

-- 3 - Serviços prestados mediante locação, cessão de direito de uso e congêneres
('3.02', 'Cessão de direito de uso de marcas e de sinais de propaganda', ARRAY['7740-3/00'], 5.0),
('3.03', 'Exploração de salões de festas, centro de convenções, escritórios virtuais, stands, quadras esportivas, estádios, ginásios, auditórios, casas de espetáculos, parques de diversões, canchas e congêneres, para realização de eventos ou negócios de qualquer natureza', ARRAY['8230-0/01', '9319-1/01'], 5.0),
('3.04', 'Locação, sublocação, arrendamento, direito de passagem ou permissão de uso, compartilhado ou não, de ferrovia, rodovia, postes, cabos, dutos e condutos de qualquer natureza', ARRAY['7739-0/03'], 5.0),
('3.05', 'Cessão de andaimes, palcos, coberturas e outras estruturas de uso temporário', ARRAY['7739-0/02'], 5.0),

-- 4 - Serviços de saúde, assistência médica e congêneres
('4.01', 'Medicina e biomedicina', ARRAY['8630-5/01', '8630-5/02'], 5.0),
('4.02', 'Análises clínicas, patologia, eletricidade médica, radioterapia, quimioterapia, ultra-sonografia, ressonância magnética, radiologia, tomografia e congêneres', ARRAY['8640-2/02'], 5.0),
('4.03', 'Hospitais, clínicas, laboratórios, sanatórios, manicômios, casas de saúde, prontos-socorros, ambulatórios e congêneres', ARRAY['8610-1/01', '8610-1/02'], 5.0),
('4.04', 'Instrumentação cirúrgica', ARRAY['8630-5/03'], 5.0),
('4.05', 'Acupuntura', ARRAY['8690-9/01'], 5.0),
('4.06', 'Enfermagem, inclusive serviços auxiliares', ARRAY['8712-3/00'], 5.0),
('4.07', 'Serviços farmacêuticos', ARRAY['4771-7/01'], 5.0),
('4.08', 'Terapia ocupacional, fisioterapia e fonoaudiologia', ARRAY['8650-0/03'], 5.0),
('4.09', 'Terapias de qualquer espécie destinadas ao tratamento físico, orgânico e mental', ARRAY['8690-9/99'], 5.0),
('4.10', 'Nutrição', ARRAY['8650-0/02'], 5.0),
('4.11', 'Obstetrícia', ARRAY['8630-5/04'], 5.0),
('4.12', 'Odontologia', ARRAY['8630-5/05'], 5.0),
('4.13', 'Ortóptica', ARRAY['8650-0/99'], 5.0),
('4.14', 'Próteses sob encomenda', ARRAY['3250-7/06'], 5.0),
('4.15', 'Psicanálise', ARRAY['8650-0/01'], 5.0),
('4.16', 'Psicologia', ARRAY['8650-0/01'], 5.0),
('4.17', 'Casas de repouso e de recuperação, creches, asilos e congêneres', ARRAY['8711-5/00'], 5.0),
('4.18', 'Inseminação artificial, fertilização in vitro e congêneres', ARRAY['8630-5/99'], 5.0),
('4.19', 'Bancos de sangue, leite, pele, olhos, óvulos, sêmen e congêneres', ARRAY['8640-2/03'], 5.0),
('4.20', 'Coleta de sangue, leite, tecidos, sêmen, órgãos e materiais biológicos de qualquer espécie', ARRAY['8640-2/03'], 5.0),
('4.21', 'Unidade de atendimento, assistência ou tratamento móvel e congêneres', ARRAY['8610-1/99'], 5.0),
('4.22', 'Planos de medicina de grupo ou individual e convênios para prestação de assistência médica, hospitalar, odontológica e congêneres', ARRAY['6550-2/00'], 5.0),
('4.23', 'Outros planos de saúde que se cumpram através de serviços de terceiros contratados, credenciados, cooperados ou apenas pagos pelo operador do plano mediante indicação do beneficiário', ARRAY['6550-2/00'], 5.0),

-- 5 - Serviços de medicina e assistência veterinária e congêneres
('5.01', 'Medicina veterinária e zootecnia', ARRAY['7500-1/00'], 5.0),
('5.02', 'Hospitais, clínicas, ambulatórios, prontos-socorros e congêneres, na área veterinária', ARRAY['7500-1/00'], 5.0),
('5.03', 'Laboratórios de análise na área veterinária', ARRAY['7500-1/00'], 5.0),
('5.04', 'Inseminação artificial, fertilização in vitro e congêneres', ARRAY['7500-1/00'], 5.0),
('5.05', 'Bancos de sangue e de órgãos e congêneres', ARRAY['7500-1/00'], 5.0),
('5.06', 'Coleta de sangue, leite, tecidos, sêmen, órgãos e materiais biológicos de qualquer espécie', ARRAY['7500-1/00'], 5.0),
('5.07', 'Unidade de atendimento, assistência ou tratamento móvel e congêneres', ARRAY['7500-1/00'], 5.0),
('5.08', 'Guarda, tratamento, amestramento, embelezamento, alojamento e congêneres', ARRAY['9609-2/06'], 5.0),
('5.09', 'Planos de atendimento e assistência médico-veterinária', ARRAY['6550-2/00'], 5.0),

-- 6 - Serviços de cuidados pessoais, estética, atividades físicas e congêneres
('6.01', 'Barbearia, cabeleireiros, manicuros, pedicuros e congêneres', ARRAY['9602-5/01'], 5.0),
('6.02', 'Esteticistas, tratamento de pele, depilação e congêneres', ARRAY['9602-5/02'], 5.0),
('6.03', 'Banhos, duchas, sauna, massagens e congêneres', ARRAY['9609-2/99'], 5.0),
('6.04', 'Ginástica, dança, esportes, natação, artes marciais e demais atividades físicas', ARRAY['9313-1/00'], 5.0),
('6.05', 'Centros de emagrecimento, spa e congêneres', ARRAY['8690-9/02'], 5.0),

-- 7 - Serviços relativos a engenharia, arquitetura, geologia, urbanismo, construção civil, manutenção, limpeza, meio ambiente, saneamento e congêneres
('7.01', 'Engenharia, agronomia, agrimensura, arquitetura, geologia, urbanismo, paisagismo e congêneres', ARRAY['7112-0/00', '7119-7/03'], 5.0),
('7.02', 'Execução, por administração, empreitada ou subempreitada, de obras de construção civil, hidráulica ou elétrica e de outras obras semelhantes, inclusive sondagem, perfuração de poços, escavação, drenagem e irrigação, terraplanagem, pavimentação, concretagem e a instalação e montagem de produtos, peças e equipamentos', ARRAY['4120-4/00', '4321-5/00'], 5.0),
('7.03', 'Elaboração de planos diretores, estudos de viabilidade, estudos organizacionais e outros, relacionados com obras e serviços de engenharia; elaboração de anteprojetos, projetos básicos e projetos executivos para trabalhos de engenharia', ARRAY['7119-7/01'], 5.0),
('7.04', 'Demolição', ARRAY['4311-8/01'], 5.0),
('7.05', 'Reparação, conservação e reforma de edifícios, estradas, pontes, portos e congêneres', ARRAY['4330-4/99'], 5.0),
('7.06', 'Colocação e instalação de tapetes, carpetes, assoalhos, cortinas, revestimentos de parede, vidros, divisórias, placas de gesso e congêneres, com material fornecido pelo tomador do serviço', ARRAY['4330-4/02'], 5.0),
('7.07', 'Recuperação, raspagem, polimento e lustração de pisos e congêneres', ARRAY['4330-4/03'], 5.0),
('7.08', 'Calafetação', ARRAY['4330-4/99'], 5.0),
('7.09', 'Varrição, coleta, remoção, incineração, tratamento, reciclagem, separação e destinação final de lixo, rejeitos e outros resíduos quaisquer', ARRAY['3811-4/00', '3812-2/00'], 5.0),
('7.10', 'Limpeza, manutenção e conservação de vias e logradouros públicos, imóveis, chaminés, piscinas, parques, jardins e congêneres', ARRAY['8121-4/00', '8130-3/00'], 5.0),
('7.11', 'Decoração e jardinagem, inclusive corte e poda de árvores', ARRAY['8130-3/00'], 5.0),
('7.12', 'Controle e tratamento de efluentes de qualquer natureza e de agentes físicos, químicos e biológicos', ARRAY['3702-9/00'], 5.0),
('7.13', 'Dedetização, desinfecção, desinsetização, imunização, higienização, desratização, pulverização e congêneres', ARRAY['8122-2/00'], 5.0),
('7.16', 'Florestamento, reflorestamento, semeadura, adubação e congêneres', ARRAY['0210-1/06'], 5.0),
('7.17', 'Escoramento, contenção de encostas e serviços congêneres', ARRAY['4399-1/02'], 5.0),
('7.18', 'Limpeza e dragagem de rios, portos, canais, baías, lagos, lagoas, represas, açudes e congêneres', ARRAY['4292-8/02'], 5.0),
('7.19', 'Acompanhamento e fiscalização da execução de obras de engenharia, arquitetura e urbanismo', ARRAY['7119-7/04'], 5.0),
('7.20', 'Aerofotogrametria (inclusive interpretação), cartografia, mapeamento, levantamentos topográficos, batimétricos, geográficos, geodésicos, geológicos, geofísicos e congêneres', ARRAY['7119-7/02'], 5.0),
('7.21', 'Pesquisa, perfuração, cimentação, mergulho, perfilagem, concretação, testemunhagem, pescaria, estimulação e outros serviços relacionados com a exploração e explotação de petróleo, gás natural e de outros recursos minerais', ARRAY['0910-6/00'], 5.0),
('7.22', 'Nucleação e bombardeamento de nuvens e congêneres', ARRAY['7210-0/00'], 5.0),

-- 8 - Serviços de educação, ensino, orientação pedagógica e educacional, instrução, treinamento e avaliação pessoal
('8.01', 'Ensino regular pré-escolar, fundamental, médio e superior', ARRAY['8511-2/00', '8532-5/00'], 5.0),
('8.02', 'Instrução, treinamento, orientação pedagógica e educacional, avaliação de conhecimentos de qualquer natureza', ARRAY['8599-6/04'], 5.0),

-- 9 - Serviços relativos a hospedagem, turismo, viagens e congêneres
('9.01', 'Hospedagem de qualquer natureza em hotéis, apart-service condominiais, flat, apart-hotéis, hotéis residência, residence-service, suite service, hotelaria marítima, motéis, pensões e congêneres', ARRAY['5510-8/01', '5510-8/03'], 5.0),
('9.02', 'Agenciamento, organização, promoção, intermediação e execução de programas de turismo, passeios, viagens, excursões, hospedagens e congêneres', ARRAY['7911-2/00'], 5.0),
('9.03', 'Guias de turismo', ARRAY['7912-1/00'], 5.0),

-- 10 - Serviços de intermediação e congêneres
('10.01', 'Agenciamento, corretagem ou intermediação de câmbio, de seguros, de cartões de crédito, de planos de saúde e de planos de previdência privada', ARRAY['6619-3/02', '6622-3/00'], 5.0),
('10.02', 'Agenciamento, corretagem ou intermediação de títulos em geral, valores mobiliários e contratos quaisquer', ARRAY['6612-6/05'], 5.0),
('10.03', 'Agenciamento, corretagem ou intermediação de direitos de propriedade industrial, artística ou literária', ARRAY['7740-3/00'], 5.0),
('10.04', 'Agenciamento, corretagem ou intermediação de contratos de arrendamento mercantil (leasing), de franquia (franchising) e de faturização (factoring)', ARRAY['8291-1/00'], 5.0),
('10.05', 'Agenciamento, corretagem ou intermediação de bens móveis ou imóveis, não abrangidos em outros itens ou subitens', ARRAY['6821-8/01', '6821-8/02'], 5.0),
('10.06', 'Agenciamento marítimo', ARRAY['5250-8/02'], 5.0),
('10.07', 'Agenciamento de notícias', ARRAY['6391-7/00'], 5.0),
('10.08', 'Agenciamento de publicidade e propaganda, inclusive o agenciamento de veiculação por quaisquer meios', ARRAY['7311-4/00'], 5.0),
('10.09', 'Representação de qualquer natureza, inclusive comercial', ARRAY['4619-2/00'], 5.0),
('10.10', 'Distribuição de bens de terceiros', ARRAY['4618-4/01'], 5.0),

-- 11 - Serviços de guarda, estacionamento, armazenamento, vigilância e congêneres
('11.01', 'Guarda e estacionamento de veículos terrestres automotores, de aeronaves e de embarcações', ARRAY['5229-0/01'], 5.0),
('11.02', 'Vigilância, segurança ou monitoramento de bens e pessoas', ARRAY['8011-1/01'], 5.0),
('11.03', 'Escolta, inclusive de veículos e cargas', ARRAY['8011-1/02'], 5.0),
('11.04', 'Armazenamento, depósito, carga, descarga, arrumação e guarda de bens de qualquer espécie', ARRAY['5211-7/01'], 5.0),

-- 12 - Serviços de diversões, lazer, entretenimento e congêneres
('12.01', 'Espetáculos teatrais', ARRAY['9001-9/01'], 5.0),
('12.02', 'Exibições cinematográficas', ARRAY['5914-6/00'], 5.0),
('12.03', 'Espetáculos circenses', ARRAY['9001-9/02'], 5.0),
('12.04', 'Programas de auditório', ARRAY['9001-9/03'], 5.0),
('12.05', 'Parques de diversões, centros de lazer e congêneres', ARRAY['9321-2/00'], 5.0),
('12.06', 'Boates, taxi-dancing e congêneres', ARRAY['9329-8/01'], 5.0),
('12.07', 'Shows, ballet, danças, desfiles, bailes, óperas, concertos, recitais, festivais e congêneres', ARRAY['9001-9/01'], 5.0),
('12.08', 'Feiras, exposições, congressos e congêneres', ARRAY['8230-0/02'], 5.0),
('12.09', 'Bilhares, boliches e diversões eletrônicas ou não', ARRAY['9329-8/02'], 5.0),
('12.10', 'Corridas e competições de animais', ARRAY['9319-1/02'], 5.0),
('12.11', 'Competições esportivas ou de destreza física ou intelectual, com ou sem a participação do espectador', ARRAY['9319-1/01'], 5.0),
('12.12', 'Execução de música', ARRAY['9001-9/06'], 5.0),
('12.13', 'Produção, mediante ou sem encomenda prévia, de eventos, espetáculos, entrevistas, shows, ballet, danças, desfiles, bailes, teatros, óperas, concertos, recitais, festivais e congêneres', ARRAY['9001-9/02'], 5.0),
('12.14', 'Fornecimento de música para ambientes fechados ou não, mediante transmissão por qualquer processo', ARRAY['9001-9/06'], 5.0),
('12.15', 'Desfiles de blocos carnavalescos ou folclóricos, trios elétricos e congêneres', ARRAY['9001-9/99'], 5.0),
('12.16', 'Exibição de filmes, entrevistas, musicais, espetáculos, shows, concertos, desfiles, óperas, competições esportivas, de destreza intelectual ou congêneres', ARRAY['5914-6/00'], 5.0),
('12.17', 'Recreação e animação, inclusive em festas e eventos de qualquer natureza', ARRAY['9329-8/03'], 5.0),

-- 13 - Serviços relativos a fonografia, fotografia, cinematografia e reprografia
('13.02', 'Fonografia ou gravação de sons, inclusive trucagem, dublagem, mixagem e congêneres', ARRAY['5920-1/00'], 5.0),
('13.03', 'Fotografia e cinematografia, inclusive revelação, ampliação, cópia, reprodução, trucagem e congêneres', ARRAY['7420-0/01', '7420-0/02'], 5.0),
('13.04', 'Reprografia, microfilmagem e digitalização', ARRAY['8219-9/01'], 5.0),
('13.05', 'Composição gráfica, fotocomposição, clicheria, zincografia, litografia, fotolitografia', ARRAY['1813-0/01'], 5.0),

-- 14 - Serviços relativos a bens de terceiros
('14.01', 'Lubrificação, limpeza, lustração, revisão, carga e recarga, conserto, restauração, blindagem, manutenção e conservação de máquinas, veículos, aparelhos, equipamentos, motores, elevadores ou de qualquer objeto', ARRAY['4520-0/01'], 5.0),
('14.02', 'Assistência técnica', ARRAY['9511-8/00'], 5.0),
('14.03', 'Recondicionamento de motores', ARRAY['4520-0/03'], 5.0),
('14.04', 'Recauchutagem ou regeneração de pneus', ARRAY['2219-6/00'], 5.0),
('14.05', 'Restauração, recondicionamento, acondicionamento, pintura, beneficiamento, lavagem, secagem, tingimento, galvanoplastia, anodização, corte, recorte, polimento, plastificação e congêneres, de objetos quaisquer', ARRAY['9529-1/99'], 5.0),
('14.06', 'Instalação e montagem de aparelhos, máquinas e equipamentos, inclusive montagem industrial, prestados ao usuário final, exclusivamente com material por ele fornecido', ARRAY['3321-0/00'], 5.0),
('14.07', 'Colocação de molduras e congêneres', ARRAY['9529-1/03'], 5.0),
('14.08', 'Encadernação, gravação e douração de livros, revistas e congêneres', ARRAY['1813-0/99'], 5.0),
('14.09', 'Alfaiataria e costura, quando o material for fornecido pelo usuário final, exceto aviamento', ARRAY['9529-1/04'], 5.0),
('14.10', 'Tinturaria e lavanderia', ARRAY['9601-7/01'], 5.0),
('14.11', 'Tapeçaria e reforma de estofamentos em geral', ARRAY['9529-1/05'], 5.0),
('14.12', 'Funilaria e lanternagem', ARRAY['4520-0/02'], 5.0),
('14.13', 'Carpintaria e serralheria', ARRAY['4330-4/04'], 5.0),

-- 15 - Serviços relacionados ao setor bancário ou financeiro
('15.01', 'Administração de fundos quaisquer, de consórcio, de cartão de crédito ou débito e congêneres, de carteira de clientes, de cheques pré-datados e congêneres', ARRAY['6619-3/01'], 5.0),
('15.02', 'Abertura de contas em geral, inclusive conta-corrente, conta de investimentos e aplicação e caderneta de poupança, no País e no exterior, bem como a manutenção das referidas contas ativas e inativas', ARRAY['6611-8/01'], 5.0),
('15.03', 'Locação e manutenção de cofres particulares, de terminais eletrônicos, de terminais de atendimento e de bens e equipamentos em geral', ARRAY['7739-0/99'], 5.0),
('15.04', 'Fornecimento ou emissão de atestados em geral, inclusive atestado de idoneidade, atestado de capacidade financeira e congêneres', ARRAY['8299-7/99'], 5.0),
('15.05', 'Cadastro, elaboração de ficha cadastral, renovação cadastral e congêneres, inclusão ou exclusão no Cadastro de Emitentes de Cheques sem Fundos - CCF ou em quaisquer outros bancos cadastrais', ARRAY['8299-7/03'], 5.0),
('15.06', 'Emissão, reemissão e fornecimento de avisos, comprovantes e documentos em geral; abono de firmas; coleta e entrega de documentos, bens e valores; comunicação com outra agência ou com a administração central; licenciamento eletrônico de veículos; transferência de veículos; agenciamento fiduciário ou depositário; devolução de bens em custódia', ARRAY['8299-7/99'], 5.0),
('15.07', 'Acesso, movimentação, atendimento e consulta a contas em geral, por qualquer meio ou processo, inclusive por telefone, fac-símile, internet e telex, acesso a terminais de atendimento, inclusive vinte e quatro horas; acesso a outro banco e a rede compartilhada; fornecimento de saldo, extrato e demais informações relativas a contas em geral, por qualquer meio ou processo', ARRAY['6619-3/99'], 5.0),
('15.08', 'Emissão, reemissão, alteração, cessão, substituição, cancelamento e registro de contrato de crédito; estudo, análise e avaliação de operações de crédito; emissão, concessão, alteração ou contratação de aval, fiança, anuência e congêneres; serviços relativos a abertura de crédito, para quaisquer fins', ARRAY['6619-3/02'], 5.0),
('15.09', 'Arrendamento mercantil (leasing) de quaisquer bens, inclusive cessão de direitos e obrigações, substituição de garantia, alteração, cancelamento e registro de contrato, e demais serviços relacionados ao arrendamento mercantil (leasing)', ARRAY['7739-0/01'], 5.0),
('15.10', 'Serviços relacionados a cobranças, recebimentos ou pagamentos em geral, de títulos quaisquer, de contas ou carnês, de câmbio, de tributos e por conta de terceiros, inclusive os efetuados por meio eletrônico, automático ou por máquinas de atendimento; fornecimento de posição de cobrança, recebimento ou pagamento; emissão de carnês, fichas de compensação, impressos e documentos em geral', ARRAY['8291-1/00'], 5.0),
('15.11', 'Devolução de títulos, protesto de títulos, sustação de protesto, manutenção de títulos, reapresentação de títulos, e demais serviços a eles relacionados', ARRAY['8291-1/00'], 5.0),
('15.12', 'Custódia em geral, inclusive de títulos e valores mobiliários', ARRAY['6619-3/04'], 5.0),
('15.13', 'Serviços relacionados a operações de câmbio em geral, edição, alteração, prorrogação, cancelamento e baixa de contrato de câmbio; emissão de registro de exportação ou de crédito; cobrança ou depósito no exterior; emissão, fornecimento e cancelamento de cheques de viagem; fornecimento, transferência, cancelamento e demais serviços relativos a carta de crédito de importação, exportação e garantias recebidas; envio e recebimento de mensagens em geral relacionadas a operações de câmbio', ARRAY['6612-6/02'], 5.0),
('15.14', 'Fornecimento, emissão, reemissão, renovação e manutenção de cartão magnético, cartão de crédito, cartão de débito, cartão salário e congêneres', ARRAY['6619-3/01'], 5.0),
('15.15', 'Compensação de cheques e títulos quaisquer; serviços relacionados a depósito, inclusive depósito identificado, a saque de contas quaisquer, por qualquer meio ou processo, inclusive em terminais eletrônicos e de atendimento', ARRAY['6611-8/02'], 5.0),
('15.16', 'Emissão, reemissão, liquidação, alteração, cancelamento e baixa de ordens de pagamento, ordens de crédito e similares, por qualquer meio ou processo; serviços relacionados à transferência de valores, dados, fundos, pagamentos e similares, inclusive entre contas em geral', ARRAY['6619-3/99'], 5.0),
('15.17', 'Emissão, fornecimento, devolução, sustação, cancelamento e oposição de cheques quaisquer, avulso ou por talão', ARRAY['6611-8/01'], 5.0),
('15.18', 'Serviços relacionados a crédito imobiliário, avaliação e vistoria de imóvel ou obra, análise técnica e jurídica, emissão, reemissão, alteração, transferência e renegociação de contrato, emissão e reemissão do termo de quitação e demais serviços relacionados a crédito imobiliário', ARRAY['6619-3/03'], 5.0),

-- 16 - Serviços de transporte de natureza municipal
('16.01', 'Serviços de transporte de natureza municipal', ARRAY['4922-1/01'], 5.0),

-- 17 - Serviços de apoio técnico, administrativo, jurídico, contábil, comercial e congêneres
('17.01', 'Assessoria ou consultoria de qualquer natureza, não contida em outros itens desta lista; análise, exame, pesquisa, coleta, compilação e fornecimento de dados e informações de qualquer natureza, inclusive cadastro e similares', ARRAY['7020-4/00'], 5.0),
('17.02', 'Datilografia, digitação, estenografia, expediente, secretaria em geral, resposta audível, redação, edição, interpretação, revisão, tradução, apoio e infra-estrutura administrativa e congêneres', ARRAY['8219-9/99'], 5.0),
('17.03', 'Planejamento, coordenação, programação ou organização técnica, financeira ou administrativa', ARRAY['7020-4/00'], 5.0),
('17.04', 'Recrutamento, agenciamento, seleção e colocação de mão-de-obra', ARRAY['7810-8/00'], 5.0),
('17.05', 'Fornecimento de mão-de-obra, mesmo em caráter temporário, inclusive de empregados ou trabalhadores, avulsos ou temporários, contratados pelo prestador de serviço', ARRAY['7820-5/00'], 5.0),
('17.06', 'Propaganda e publicidade, inclusive promoção de vendas, planejamento de campanhas ou sistemas de publicidade, elaboração de desenhos, textos e demais materiais publicitários', ARRAY['7319-0/03'], 5.0),
('17.08', 'Franquia (franchising)', ARRAY['7740-3/00'], 5.0),
('17.09', 'Perícias, laudos, exames técnicos e análises técnicas', ARRAY['7120-1/00'], 5.0),
('17.10', 'Planejamento, organização e administração de feiras, exposições, congressos e congêneres', ARRAY['8230-0/02'], 5.0),
('17.11', 'Organização de festas e recepções; bufê (exceto o fornecimento de alimentação e bebidas, que fica sujeito ao ICMS)', ARRAY['5620-1/02'], 5.0),
('17.12', 'Administração em geral, inclusive de bens e negócios de terceiros', ARRAY['8211-3/00'], 5.0),
('17.13', 'Leilão e congêneres', ARRAY['8299-7/04'], 5.0),
('17.14', 'Advocacia', ARRAY['6911-7/01'], 5.0),
('17.15', 'Arbitragem de qualquer espécie, inclusive jurídica', ARRAY['6911-7/02'], 5.0),
('17.16', 'Auditoria', ARRAY['6920-6/02'], 5.0),
('17.17', 'Análise de Organização e Métodos', ARRAY['7020-4/00'], 5.0),
('17.18', 'Atuária e cálculos técnicos de qualquer natureza', ARRAY['6629-1/00'], 5.0),
('17.19', 'Contabilidade, inclusive serviços técnicos e auxiliares', ARRAY['6920-6/01'], 5.0),
('17.20', 'Consultoria e assessoria econômica ou financeira', ARRAY['7020-4/00'], 5.0),
('17.21', 'Estatística', ARRAY['7320-3/00'], 5.0),
('17.22', 'Cobrança em geral', ARRAY['8291-1/00'], 5.0),
('17.23', 'Assessoria, análise, avaliação, atendimento, consulta, cadastro, seleção, gerenciamento de informações, administração de contas a receber ou a pagar e em geral, relacionados a operações de faturização (factoring)', ARRAY['8291-1/00'], 5.0),
('17.24', 'Apresentação de palestras, conferências, seminários e congêneres', ARRAY['8599-6/03'], 5.0),

-- 18 - Serviços de regulação de sinistros vinculados a contratos de seguros
('18.01', 'Serviços de regulação de sinistros vinculados a contratos de seguros; inspeção e avaliação de riscos para cobertura de contratos de seguros; prevenção e gerência de riscos seguráveis e congêneres', ARRAY['6621-5/00'], 5.0),

-- 19 - Serviços de distribuição e venda de bilhetes e demais produtos de loteria
('19.01', 'Serviços de distribuição e venda de bilhetes e demais produtos de loteria, bingos, cartões, pules ou cupons de apostas, sorteios, prêmios, inclusive os decorrentes de títulos de capitalização e congêneres', ARRAY['9200-3/01'], 5.0),

-- 20 - Serviços portuários, aeroportuários, ferroportuários, de terminais rodoviários, ferroviários e metroviários
('20.01', 'Serviços portuários, ferroportuários, utilização de porto, movimentação de passageiros, reboque de embarcações, rebocador escoteiro, atracação, desatracação, serviços de praticagem, capatazia, armazenagem de qualquer natureza, serviços acessórios, movimentação de mercadorias, serviços de apoio marítimo, de movimentação ao largo, serviços de armadores, estiva, conferência, logística e congêneres', ARRAY['5231-1/01'], 5.0),
('20.02', 'Serviços aeroportuários, utilização de aeroporto, movimentação de passageiros, armazenagem de qualquer natureza, capatazia, movimentação de aeronaves, serviços de apoio aeroportuários, serviços acessórios, movimentação de mercadorias, logística e congêneres', ARRAY['5231-1/02'], 5.0),
('20.03', 'Serviços de terminais rodoviários, ferroviários, metroviários, movimentação de passageiros, mercadorias, inclusive suas operações, logística e congêneres', ARRAY['5222-2/00'], 5.0),

-- 21 - Serviços de registros públicos, cartorários e notariais
('21.01', 'Serviços de registros públicos, cartorários e notariais', ARRAY['6912-5/00'], 5.0),

-- 22 - Serviços de exploração de rodovia
('22.01', 'Serviços de exploração de rodovia mediante cobrança de preço ou pedágio dos usuários, envolvendo execução de serviços de conservação, manutenção, melhoramentos para adequação de capacidade e segurança de trânsito, operação, monitoração, assistência aos usuários e outros serviços definidos em contratos, atos de concessão ou de permissão ou em normas oficiais', ARRAY['5221-4/00'], 5.0),

-- 23 - Serviços de programação e comunicação visual, desenho industrial e congêneres
('23.01', 'Serviços de programação e comunicação visual, desenho industrial e congêneres', ARRAY['7410-2/02'], 5.0),

-- 24 - Serviços de chaveiros, confecção de carimbos, placas, sinalização visual, banners, adesivos e congêneres
('24.01', 'Serviços de chaveiros, confecção de carimbos, placas, sinalização visual, banners, adesivos e congêneres', ARRAY['9529-1/01'], 5.0),

-- 25 - Serviços funerários
('25.01', 'Funerais, inclusive fornecimento de caixão, urna ou esquifes; aluguel de capela; transporte do corpo cadavérico; fornecimento de flores, coroas e outros paramentos; desembaraço de certidão de óbito; fornecimento de véu, essa e outros adornos; embalsamento, embelezamento, conservação ou restauração de cadáveres', ARRAY['9603-3/01'], 5.0),
('25.02', 'Cremação de corpos e partes de corpos cadavéricos', ARRAY['9603-3/02'], 5.0),
('25.03', 'Planos ou convênio funerários', ARRAY['9603-3/03'], 5.0),
('25.04', 'Manutenção e conservação de jazigos e cemitérios', ARRAY['9603-3/04'], 5.0),

-- 26 - Serviços de coleta, remessa ou entrega de correspondências, documentos, objetos, bens ou valores
('26.01', 'Serviços de coleta, remessa ou entrega de correspondências, documentos, objetos, bens ou valores, inclusive pelos correios e suas agências franqueadas; courrier e congêneres', ARRAY['5310-5/01', '5320-2/01'], 5.0),

-- 27 - Serviços de assistência social
('27.01', 'Serviços de assistência social', ARRAY['9430-8/00'], 5.0),

-- 28 - Serviços de avaliação de bens e serviços de qualquer natureza
('28.01', 'Serviços de avaliação de bens e serviços de qualquer natureza', ARRAY['8299-7/02'], 5.0),

-- 29 - Serviços de biblioteconomia
('29.01', 'Serviços de biblioteconomia', ARRAY['9101-5/00'], 5.0),

-- 30 - Serviços de biologia, biotecnologia e química
('30.01', 'Serviços de biologia, biotecnologia e química', ARRAY['7210-0/00'], 5.0),

-- 31 - Serviços técnicos em edificações, eletrônica, eletrotécnica, mecânica, telecomunicações e congêneres
('31.01', 'Serviços técnicos em edificações, eletrônica, eletrotécnica, mecânica, telecomunicações e congêneres', ARRAY['7119-7/99'], 5.0),

-- 32 - Serviços de desenhos técnicos
('32.01', 'Serviços de desenhos técnicos', ARRAY['7119-7/01'], 5.0),

-- 33 - Serviços de desembaraço aduaneiro, comissários, despachantes e congêneres
('33.01', 'Serviços de desembaraço aduaneiro, comissários, despachantes e congêneres', ARRAY['5250-8/01'], 5.0),

-- 34 - Serviços de investigações particulares, detetives e congêneres
('34.01', 'Serviços de investigações particulares, detetives e congêneres', ARRAY['8030-7/00'], 5.0),

-- 35 - Serviços de reportagem, assessoria de imprensa, jornalismo e relações públicas
('35.01', 'Serviços de reportagem, assessoria de imprensa, jornalismo e relações públicas', ARRAY['6399-2/00'], 5.0),

-- 36 - Serviços de meteorologia
('36.01', 'Serviços de meteorologia', ARRAY['7210-0/00'], 5.0),

-- 37 - Serviços de artistas, atletas, modelos e manequins
('37.01', 'Serviços de artistas, atletas, modelos e manequins', ARRAY['9001-9/05'], 5.0),

-- 38 - Serviços de museologia
('38.01', 'Serviços de museologia', ARRAY['9102-3/00'], 5.0),

-- 39 - Serviços de ourivesaria e lapidação
('39.01', 'Serviços de ourivesaria e lapidação (quando o material for fornecido pelo tomador do serviço)', ARRAY['9529-1/02'], 5.0),

-- 40 - Serviços relativos a obras de arte sob encomenda
('40.01', 'Obras de arte sob encomenda', ARRAY['9001-9/99'], 5.0);