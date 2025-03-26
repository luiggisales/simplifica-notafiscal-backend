// servicos-cnaes.ts
export interface ServicoCnae {
  codigoServico: string;
  descricao: string;
  cnaes: string[];
  aliquotaMaxima: number;
}

export const servicosCnaes: ServicoCnae[] = [
  // 1 - Serviços de informática e congêneres
  {
    codigoServico: '1.01',
    descricao: 'Análise e desenvolvimento de sistemas',
    cnaes: ['6201-5/01'], // Desenvolvimento de programas de computador sob encomenda
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '1.02',
    descricao: 'Programação',
    cnaes: ['6201-5/01'], // Desenvolvimento de programas de computador sob encomenda
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '1.03',
    descricao:
      'Processamento, armazenamento ou hospedagem de dados, textos, imagens, vídeos, páginas eletrônicas, aplicativos e sistemas de informação, entre outros formatos, e congêneres',
    cnaes: ['6311-9/00'], // Tratamento de dados, provedores de serviços de aplicação e serviços de hospedagem na internet
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '1.04',
    descricao:
      'Elaboração de programas de computadores, inclusive de jogos eletrônicos, independentemente da arquitetura construtiva da máquina em que o programa será executado, incluindo tablets, smartphones e congêneres',
    cnaes: ['6201-5/02'], // Desenvolvimento e licenciamento de programas de computador customizáveis
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '1.05',
    descricao:
      'Licenciamento ou cessão de direito de uso de programas de computação',
    cnaes: ['6203-1/00'], // Desenvolvimento e licenciamento de programas de computador não-customizáveis
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '1.06',
    descricao: 'Assessoria e consultoria em informática',
    cnaes: ['6204-0/00'], // Consultoria em tecnologia da informação
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '1.07',
    descricao:
      'Suporte técnico em informática, inclusive instalação, configuração e manutenção de programas de computação e bancos de dados',
    cnaes: ['6209-1/00'], // Suporte técnico, manutenção e outros serviços em tecnologia da informação
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '1.08',
    descricao:
      'Planejamento, confecção, manutenção e atualização de páginas eletrônicas',
    cnaes: ['6319-4/00'], // Portais, provedores de conteúdo e outros serviços de informação na internet
    aliquotaMaxima: 5.0,
  },

  // 2 - Serviços de pesquisas e desenvolvimento de qualquer natureza
  {
    codigoServico: '2.01',
    descricao: 'Serviços de pesquisas e desenvolvimento de qualquer natureza',
    cnaes: ['7210-0/00'], // Pesquisa e desenvolvimento experimental em ciências físicas e naturais
    aliquotaMaxima: 5.0,
  },

  // 3 - Serviços prestados mediante locação, cessão de direito de uso e congêneres
  {
    codigoServico: '3.02',
    descricao: 'Cessão de direito de uso de marcas e de sinais de propaganda',
    cnaes: ['7740-3/00'], // Gestão de ativos intangíveis não-financeiros
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '3.03',
    descricao:
      'Exploração de salões de festas, centro de convenções, escritórios virtuais, stands, quadras esportivas, estádios, ginásios, auditórios, casas de espetáculos, parques de diversões, canchas e congêneres, para realização de eventos ou negócios de qualquer natureza',
    cnaes: ['8230-0/01', '9319-1/01'], // Organização de eventos e atividades esportivas
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '3.04',
    descricao:
      'Locação, sublocação, arrendamento, direito de passagem ou permissão de uso, compartilhado ou não, de ferrovia, rodovia, postes, cabos, dutos e condutos de qualquer natureza',
    cnaes: ['7739-0/03'], // Aluguel de outras máquinas e equipamentos comerciais e industriais
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '3.05',
    descricao:
      'Cessão de andaimes, palcos, coberturas e outras estruturas de uso temporário',
    cnaes: ['7739-0/02'], // Aluguel de andaimes
    aliquotaMaxima: 5.0,
  },

  // 4 - Serviços de saúde, assistência médica e congêneres
  {
    codigoServico: '4.01',
    descricao: 'Medicina e biomedicina',
    cnaes: ['8630-5/03'], // Atividade médica ambulatorial restrita a consultas
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.02',
    descricao:
      'Análises clínicas, patologia, eletricidade médica, radioterapia, quimioterapia, ultra-sonografia, ressonância magnética, radiologia, tomografia e congêneres',
    cnaes: ['8640-2/02'], // Atividades de serviços de complementação diagnóstica e terapêutica
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.03',
    descricao:
      'Hospitais, clínicas, laboratórios, sanatórios, manicômios, casas de saúde, prontos-socorros, ambulatórios e congêneres',
    cnaes: ['8610-1/01'], // Atividades de atendimento hospitalar
    aliquotaMaxima: 5.0,
  },
  // 3 - Serviços prestados mediante locação, cessão de direito de uso e congêneres (continuação)
  {
    codigoServico: '4.04',
    descricao: 'Instrumentação cirúrgica',
    cnaes: ['8630-5/03'], // Atividade médica ambulatorial (inclui procedimentos cirúrgicos ambulatoriais)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.05',
    descricao: 'Acupuntura',
    cnaes: ['8690-9/01'], // Atividades de práticas integrativas e complementares em saúde humana
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.06',
    descricao: 'Enfermagem, inclusive serviços auxiliares',
    cnaes: ['8712-3/00'], // Atividades de fornecimento de infraestrutura de apoio e assistência a pacientes em domicílio
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.07',
    descricao: 'Serviços farmacêuticos',
    cnaes: ['8650-0/02'], // Atividades de profissionais da área de saúde (farmacêuticos em consultórios)
    aliquotaMaxima: 5.0,
  },
  // 4 - Serviços de saúde, assistência médica e congêneres (continuação)
  {
    codigoServico: '4.08',
    descricao: 'Terapia ocupacional, fisioterapia e fonoaudiologia',
    cnaes: ['8650-0/03'], // Atividades de terapia ocupacional, fisioterapia e fonoaudiologia
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.09',
    descricao:
      'Terapias de qualquer espécie destinadas ao tratamento físico, orgânico e mental',
    cnaes: ['8690-9/99'], // Outras atividades de atenção à saúde humana não especificadas
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.10',
    descricao: 'Nutrição',
    cnaes: ['8650-0/02'], // Atividades de profissionais da nutrição
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.11',
    descricao: 'Obstetrícia',
    cnaes: ['8630-5/03'], // Atividade médica ambulatorial (inclui obstetrícia em consultórios)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.12',
    descricao: 'Odontologia',
    cnaes: ['8630-5/04'], // Atividade odontológica
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.13',
    descricao: 'Ortóptica',
    cnaes: ['8650-0/99'], // Outras atividades de profissionais da saúde (ortóptica)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.14',
    descricao: 'Próteses sob encomenda',
    cnaes: ['3250-7/06'], // Fabricação de instrumentos não-eletrônicos e acessórios para uso médico (próteses sob encomenda)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.15',
    descricao: 'Psicanálise',
    cnaes: ['8650-0/01'], // Atividades de psicologia e psicanálise
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.16',
    descricao: 'Psicologia',
    cnaes: ['8650-0/01'], // Atividades de psicologia e psicanálise
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.17',
    descricao:
      'Casas de repouso e de recuperação, creches, asilos e congêneres',
    cnaes: ['8711-5/00'], // Atividades de assistência a idosos, deficientes físicos, e outros em instituições
    aliquotaMaxima: 5.0,
  },
  // 4 - Serviços de saúde, assistência médica e congêneres (continuação)
  {
    codigoServico: '4.18',
    descricao: 'Inseminação artificial, fertilização in vitro e congêneres',
    cnaes: ['8630-5/99'], // Atividades médicas não especificadas (inclui fertilização)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.19',
    descricao:
      'Bancos de sangue, leite, pele, olhos, óvulos, sêmen e congêneres',
    cnaes: ['8640-2/03'], // Atividades de bancos de células e tecidos humanos
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.20',
    descricao:
      'Coleta de sangue, leite, tecidos, sêmen, órgãos e materiais biológicos de qualquer espécie',
    cnaes: ['8640-2/03'], // Atividades de bancos de células e tecidos humanos (inclui coleta)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.21',
    descricao:
      'Unidade de atendimento, assistência ou tratamento móvel e congêneres',
    cnaes: ['8610-1/02'], // Atividades de atendimento em pronto-socorro e unidades móveis
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.22',
    descricao:
      'Planos de medicina de grupo ou individual e convênios para prestação de assistência médica, hospitalar, odontológica e congêneres',
    cnaes: ['6550-2/00'], // Planos de saúde
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '4.23',
    descricao:
      'Outros planos de saúde que se cumpram através de serviços de terceiros contratados, credenciados, cooperados ou apenas pagos pelo operador do plano mediante indicação do beneficiário',
    cnaes: ['6550-2/00'], // Planos de saúde (abrangência geral)
    aliquotaMaxima: 5.0,
  },
  // 5 - Serviços de medicina e assistência veterinária e congêneres
  {
    codigoServico: '5.01',
    descricao: 'Medicina veterinária e zootecnia',
    cnaes: ['7500-1/00'], // Atividades veterinárias
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '5.02',
    descricao:
      'Hospitais, clínicas, ambulatórios, prontos-socorros e congêneres, na área veterinária',
    cnaes: ['7500-1/00'], // Atividades veterinárias (inclui atendimento clínico)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '5.03',
    descricao: 'Laboratórios de análise na área veterinária',
    cnaes: ['7500-1/00'], // Atividades veterinárias (inclui análises laboratoriais)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '5.04',
    descricao: 'Inseminação artificial, fertilização in vitro e congêneres',
    cnaes: ['7500-1/00'], // Atividades veterinárias (inclui inseminação)
    aliquotaMaxima: 5.0,
  },
  // 5 - Serviços de medicina e assistência veterinária e congêneres (continuação)
  {
    codigoServico: '5.05',
    descricao: 'Bancos de sangue e de órgãos e congêneres',
    cnaes: ['7500-1/00'], // Atividades veterinárias (inclui bancos de sangue e órgãos veterinários)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '5.06',
    descricao:
      'Coleta de sangue, leite, tecidos, sêmen, órgãos e materiais biológicos de qualquer espécie',
    cnaes: ['7500-1/00'], // Atividades veterinárias (inclui coleta de materiais biológicos)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '5.07',
    descricao:
      'Unidade de atendimento, assistência ou tratamento móvel e congêneres',
    cnaes: ['7500-1/00'], // Atividades veterinárias (inclui unidades móveis)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '5.08',
    descricao:
      'Guarda, tratamento, amestramento, embelezamento, alojamento e congêneres',
    cnaes: ['9609-2/06'], // Criação de animais de estimação (inclui guarda e embelezamento)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '5.09',
    descricao: 'Planos de atendimento e assistência médico-veterinária',
    cnaes: ['6550-2/00'], // Planos de saúde (abrangência geral, incluindo veterinária)
    aliquotaMaxima: 5.0,
  },

  // 6 - Serviços de cuidados pessoais, estética, atividades físicas e congêneres
  {
    codigoServico: '6.01',
    descricao: 'Barbearia, cabeleireiros, manicuros, pedicuros e congêneres',
    cnaes: ['9602-5/01'], // Cabeleireiros e outras atividades de tratamento de beleza
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '6.02',
    descricao: 'Esteticistas, tratamento de pele, depilação e congêneres',
    cnaes: ['9602-5/02'], // Atividades de estética e outros serviços de cuidados com a beleza
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '6.03',
    descricao: 'Banhos, duchas, sauna, massagens e congêneres',
    cnaes: ['9609-2/99'], // Outras atividades de serviços pessoais (inclui saunas e massagens)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '6.04',
    descricao:
      'Ginástica, dança, esportes, natação, artes marciais e demais atividades físicas',
    cnaes: ['9313-1/00'], // Atividades de condicionamento físico
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '6.05',
    descricao: 'Centros de emagrecimento, spa e congêneres',
    cnaes: ['8690-9/02'], // Atividades de apoio à educação e saúde (inclui spas voltados a emagrecimento)
    aliquotaMaxima: 5.0,
  },
  // 7 - Serviços relativos a engenharia, arquitetura, geologia, urbanismo, construção civil, manutenção, limpeza, meio ambiente, saneamento e congêneres
  {
    codigoServico: '7.01',
    descricao:
      'Engenharia, agronomia, agrimensura, arquitetura, geologia, urbanismo, paisagismo e congêneres',
    cnaes: ['7112-0/00', '7119-7/03'], // Serviços de engenharia e arquitetura técnica relacionada
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '7.02',
    descricao:
      'Execução, por administração, empreitada ou subempreitada, de obras de construção civil, hidráulica ou elétrica e de outras obras semelhantes, inclusive sondagem, perfuração de poços, escavação, drenagem e irrigação, terraplanagem, pavimentação, concretagem e a instalação e montagem de produtos, peças e equipamentos',
    cnaes: ['4120-4/00', '4221-9/01', '4321-5/00', '4329-1/01'], // Construção de edifícios, obras hidráulicas e instalações elétricas
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '7.03',
    descricao:
      'Elaboração de planos diretores, estudos de viabilidade, estudos organizacionais e outros, relacionados com obras e serviços de engenharia; elaboração de anteprojetos, projetos básicos e projetos executivos para trabalhos de engenharia',
    cnaes: ['7119-7/01'], // Serviços técnicos de engenharia (projetos e estudos)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '7.04',
    descricao: 'Demolição',
    cnaes: ['4311-8/01'], // Demolição de edifícios e outras estruturas
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '7.05',
    descricao:
      'Reparação, conservação e reforma de edifícios, estradas, pontes, portos e congêneres (exceto o fornecimento de mercadorias produzidas pelo prestador dos serviços, fora do local da prestação dos serviços, que fica sujeito ao ICMS)',
    cnaes: ['4330-4/99'], // Outras obras de acabamento na construção
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '7.06',
    descricao:
      'Colocação e instalação de tapetes, carpetes, assoalhos, cortinas, revestimentos de parede, vidros, divisórias, placas de gesso e congêneres, com material fornecido pelo tomador do serviço',
    cnaes: ['4330-4/02'], // Instalação de portas, janelas, divisórias e revestimentos
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '7.07',
    descricao:
      'Recuperação, raspagem, polimento e lustração de pisos e congêneres',
    cnaes: ['4330-4/03'], // Obras de acabamento em gesso e estuque (inclui polimento de pisos)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '7.08',
    descricao: 'Calafetação',
    cnaes: ['4330-4/99'], // Outras obras de acabamento (calafetação como reparo)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '7.09',
    descricao:
      'Varrição, coleta, remoção, incineração, tratamento, reciclagem, separação e destinação final de lixo, rejeitos e outros resíduos quaisquer',
    cnaes: ['3811-4/00'], // Coleta de resíduos não-perigosos
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '7.10',
    descricao:
      'Limpeza, manutenção e conservação de vias e logradouros públicos, imóveis, chaminés, piscinas, parques, jardins e congêneres',
    cnaes: ['8129-0/00'], // Atividades de limpeza não especificadas
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '7.11',
    descricao: 'Decoração e jardinagem, inclusive corte e poda de árvores',
    cnaes: ['8130-3/00'], // Atividades paisagísticas
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '7.12',
    descricao:
      'Controle e tratamento de efluentes de qualquer natureza e de agentes físicos, químicos e biológicos',
    cnaes: ['3702-9/00'], // Atividades relacionadas a esgoto (tratamento de efluentes)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '7.13',
    descricao:
      'Dedetização, desinfecção, desinsetização, imunização, higienização, desratização, pulverização e congêneres',
    cnaes: ['8122-2/00'], // Atividades de imunização e controle de pragas urbanas
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '7.16',
    descricao:
      'Florestamento, reflorestamento, semeadura, adubação e congêneres',
    cnaes: ['0210-1/07'], // Produção de mudas e outras formas de propagação vegetal (reflorestamento)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '7.17',
    descricao: 'Escoramento, contenção de encostas e serviços congêneres',
    cnaes: ['4399-1/02'], // Serviços especializados de contenção e escoramento
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '7.18',
    descricao:
      'Limpeza e dragagem de rios, portos, canais, baías, lagos, lagoas, represas, açudes e congêneres',
    cnaes: ['4292-8/02'], // Obras de dragagem
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '7.19',
    descricao:
      'Acompanhamento e fiscalização da execução de obras de engenharia, arquitetura e urbanismo',
    cnaes: ['7119-7/04'], // Serviços de fiscalização de obras
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '7.20',
    descricao:
      'Aerofotogrametria (inclusive interpretação), cartografia, mapeamento, levantamentos topográficos, batimétricos, geográficos, geodésicos, geológicos, geofísicos e congêneres',
    cnaes: ['7119-7/02'], // Atividades de cartografia, topografia e geodésia
    aliquotaMaxima: 5.0,
  },
  // 7 - Serviços relativos a engenharia, arquitetura, geologia, urbanismo, construção civil, manutenção, limpeza, meio ambiente, saneamento e congêneres (continuação)
  {
    codigoServico: '7.21',
    descricao:
      'Pesquisa, perfuração, cimentação, mergulho, perfilagem, concretação, testemunhagem, pescaria, estimulação e outros serviços relacionados com a exploração e explotação de petróleo, gás natural e de outros recursos minerais',
    cnaes: ['0910-6/00'], // Atividades de apoio à extração de petróleo e gás natural
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '7.22',
    descricao: 'Nucleação e bombardeamento de nuvens e congêneres',
    cnaes: ['7210-0/00'], // Pesquisa e desenvolvimento experimental (inclui nucleação de nuvens como atividade científica)
    aliquotaMaxima: 5.0,
  },

  // 8 - Serviços de educação, ensino, orientação pedagógica e educacional, instrução, treinamento e avaliação pessoal
  {
    codigoServico: '8.01',
    descricao: 'Ensino regular pré-escolar, fundamental, médio e superior',
    cnaes: ['8511-2/00', '8512-1/00', '8513-9/00', '8532-5/00'], // Educação infantil, fundamental, médio e superior
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '8.02',
    descricao:
      'Instrução, treinamento, orientação pedagógica e educacional, avaliação de conhecimentos de qualquer natureza',
    cnaes: ['8599-6/04'], // Treinamento em desenvolvimento profissional e gerencial
    aliquotaMaxima: 5.0,
  },
  // 9 - Serviços relativos a hospedagem, turismo, viagens e congêneres
  {
    codigoServico: '9.01',
    descricao:
      'Hospedagem de qualquer natureza em hotéis, apart-service condominiais, flat, apart-hotéis, hotéis residência, residence-service, suite service, hotelaria marítima, motéis, pensões e congêneres; ocupação por temporada com fornecimento de serviço (o valor da alimentação e gorjeta, quando incluído no preço da diária, fica sujeito ao Imposto Sobre Serviços)',
    cnaes: ['5510-8/01', '5510-8/03'], // Hotéis e similares; outros tipos de alojamento
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '9.02',
    descricao:
      'Agenciamento, organização, promoção, intermediação e execução de programas de turismo, passeios, viagens, excursões, hospedagens e congêneres',
    cnaes: ['7911-2/00'], // Agências de viagens
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '9.03',
    descricao: 'Guias de turismo',
    cnaes: ['7912-1/00'], // Operadores turísticos (inclui guias)
    aliquotaMaxima: 5.0,
  },
  // 10 - Serviços de intermediação e congêneres
  {
    codigoServico: '10.01',
    descricao:
      'Agenciamento, corretagem ou intermediação de câmbio, de seguros, de cartões de crédito, de planos de saúde e de planos de previdência privada',
    cnaes: ['6619-3/02', '6622-3/00'], // Intermediação de câmbio e seguros
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '10.02',
    descricao:
      'Agenciamento, corretagem ou intermediação de títulos em geral, valores mobiliários e contratos quaisquer',
    cnaes: ['6612-6/05'], // Corretores e agentes de valores mobiliários
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '10.03',
    descricao:
      'Agenciamento, corretagem ou intermediação de direitos de propriedade industrial, artística ou literária',
    cnaes: ['7740-3/00'], // Gestão de ativos intangíveis não-financeiros
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '10.04',
    descricao:
      'Agenciamento, corretagem ou intermediação de contratos de arrendamento mercantil (leasing), de franquia (franchising) e de faturização (factoring)',
    cnaes: ['8291-1/00'], // Atividades de cobrança e informações cadastrais (inclui factoring)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '10.05',
    descricao:
      'Agenciamento, corretagem ou intermediação de bens móveis ou imóveis, não abrangidos em outros itens ou subitens, inclusive aqueles realizados no âmbito de Bolsas de Mercadorias e Futuros, por quaisquer meios',
    cnaes: ['6821-8/01', '6821-8/02'], // Corretagem de imóveis e administração de imóveis por conta de terceiros
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '10.06',
    descricao: 'Agenciamento marítimo',
    cnaes: ['5250-8/02'], // Agenciamento de transporte marítimo
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '10.07',
    descricao: 'Agenciamento de notícias',
    cnaes: ['6391-7/00'], // Agências de notícias
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '10.08',
    descricao:
      'Agenciamento de publicidade e propaganda, inclusive o agenciamento de veiculação por quaisquer meios',
    cnaes: ['7311-4/00'], // Agências de publicidade
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '10.09',
    descricao: 'Representação de qualquer natureza, inclusive comercial',
    cnaes: ['4619-2/00'], // Representantes comerciais e agentes do comércio
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '10.10',
    descricao: 'Distribuição de bens de terceiros',
    cnaes: ['4618-4/01'], // Representantes comerciais de produtos diversos
    aliquotaMaxima: 5.0,
  },

  // 11 - Serviços de guarda, estacionamento, armazenamento, vigilância e congêneres
  {
    codigoServico: '11.01',
    descricao:
      'Guarda e estacionamento de veículos terrestres automotores, de aeronaves e de embarcações',
    cnaes: ['5229-0/01'], // Estacionamento de veículos
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '11.02',
    descricao:
      'Vigilância, segurança ou monitoramento de bens, pessoas e semoventes',
    cnaes: ['8011-1/01'], // Atividades de vigilância e segurança privada
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '11.03',
    descricao: 'Escolta, inclusive de veículos e cargas',
    cnaes: ['8011-1/02'], // Atividades de transporte de valores (inclui escolta)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '11.04',
    descricao:
      'Armazenamento, depósito, carga, descarga, arrumação e guarda de bens de qualquer espécie',
    cnaes: ['5211-7/01'], // Armazéns gerais - emissão de warrant
    aliquotaMaxima: 5.0,
  },
  // 12 - Serviços de diversões, lazer, entretenimento e congêneres
  {
    codigoServico: '12.01',
    descricao: 'Espetáculos teatrais',
    cnaes: ['9001-9/01'], // Produção teatral
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '12.02',
    descricao: 'Exibições cinematográficas',
    cnaes: ['5914-6/00'], // Atividades de exibição cinematográfica
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '12.03',
    descricao: 'Espetáculos circenses',
    cnaes: ['9001-9/02'], // Produção de espetáculos circenses
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '12.04',
    descricao: 'Programas de auditório',
    cnaes: ['9001-9/03'], // Produção de espetáculos de dança (adaptado para programas de auditório)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '12.05',
    descricao: 'Parques de diversões, centros de lazer e congêneres',
    cnaes: ['9321-2/00'], // Parques de diversão e temáticos
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '12.06',
    descricao: 'Boates, taxi-dancing e congêneres',
    cnaes: ['9329-8/01'], // Discotecas, danceterias, salões de dança e similares
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '12.07',
    descricao:
      'Shows, ballet, danças, desfiles, bailes, óperas, concertos, recitais, festivais e congêneres',
    cnaes: ['9001-9/01'], // Produção teatral (abrangência ampla para shows e eventos culturais)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '12.08',
    descricao: 'Feiras, exposições, congressos e congêneres',
    cnaes: ['8230-0/02'], // Organização de feiras, congressos e exposições
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '12.09',
    descricao: 'Bilhares, boliches e diversões eletrônicas ou não',
    cnaes: ['9329-8/02'], // Exploração de jogos de sinuca, bilhar e similares
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '12.10',
    descricao: 'Corridas e competições de animais',
    cnaes: ['9319-1/02'], // Atividades de exploração de apostas em corridas de cavalos
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '12.11',
    descricao:
      'Competições esportivas ou de destreza física ou intelectual, com ou sem a participação do espectador',
    cnaes: ['9319-1/01'], // Outras atividades esportivas
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '12.12',
    descricao: 'Execução de música',
    cnaes: ['9001-9/06'], // Atividades de músicos e bandas
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '12.13',
    descricao:
      'Produção, mediante ou sem encomenda prévia, de eventos, espetáculos, entrevistas, shows, ballet, danças, desfiles, bailes, teatros, óperas, concertos, recitais, festivais e congêneres',
    cnaes: ['9001-9/02'], // Produção de espetáculos circenses, de marionetes e similares (abrangência ampla)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '12.14',
    descricao:
      'Fornecimento de música para ambientes fechados ou não, mediante transmissão por qualquer processo',
    cnaes: ['9001-9/06'], // Atividades de músicos e bandas (adaptado para fornecimento de música)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '12.15',
    descricao:
      'Desfiles de blocos carnavalescos ou folclóricos, trios elétricos e congêneres',
    cnaes: ['9001-9/99'], // Outras atividades artísticas (desfiles culturais)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '12.16',
    descricao:
      'Exibição de filmes, entrevistas, musicais, espetáculos, shows, concertos, desfiles, óperas, competições esportivas, de destreza intelectual ou congêneres',
    cnaes: ['5914-6/00'], // Atividades de exibição cinematográfica
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '12.17',
    descricao:
      'Recreação e animação, inclusive em festas e eventos de qualquer natureza',
    cnaes: ['9329-8/03'], // Atividades de recreação e animação
    aliquotaMaxima: 5.0,
  },

  // 13 - Serviços relativos a fonografia, fotografia, cinematografia e reprografia
  {
    codigoServico: '13.02',
    descricao:
      'Fonografia ou gravação de sons, inclusive trucagem, dublagem, mixagem e congêneres',
    cnaes: ['5920-1/00'], // Atividades de gravação de som e edição de música
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '13.03',
    descricao:
      'Fotografia e cinematografia, inclusive revelação, ampliação, cópia, reprodução, trucagem e congêneres',
    cnaes: ['7420-0/01'], // Atividades fotográficas e similares
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '13.04',
    descricao: 'Reprografia, microfilmagem e digitalização',
    cnaes: ['8219-9/01'], // Fotocópias, microfilmagem e digitalização
    aliquotaMaxima: 5.0,
  },
  // 13 - Serviços relativos a fonografia, fotografia, cinematografia e reprografia (continuação)
  {
    codigoServico: '13.05',
    descricao:
      'Produção, mediante ou sem encomenda prévia, de artefatos de som ou imagem por qualquer processo, inclusive composição, edição, legendagem, sincronização e congêneres',
    cnaes: ['5912-0/00'], // Atividades de pós-produção cinematográfica, de vídeo e de programas de televisão
    aliquotaMaxima: 5.0,
  },

  // 14 - Serviços relativos a bens de terceiros
  {
    codigoServico: '14.01',
    descricao:
      'Lubrificação, limpeza, lustração, revisão, carga e recarga, conserto, restauração, blindagem, manutenção e conservação de máquinas, veículos, aparelhos, equipamentos, motores, elevadores, ar condicionado e congêneres',
    cnaes: ['4520-0/01'], // Manutenção e reparação de veículos automotores
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '14.02',
    descricao: 'Assistência técnica',
    cnaes: ['9511-8/00'], // Reparação e manutenção de computadores e periféricos
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '14.03',
    descricao: 'Recauchutagem ou regeneração de pneus',
    cnaes: ['2212-9/00'], // Reforma de pneumáticos usados
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '14.04',
    descricao:
      'Restauração, recondicionamento, acondicionamento, pintura, beneficiamento, lavagem, secagem, tingimento, galvanoplastia, anodização, corte, recorte, polimento, plastificação e congêneres, de objetos quaisquer',
    cnaes: ['4520-0/05', '3299-0/03', '3299-0/04'], // Serviços de pintura de veículos (adaptado para pintura e beneficiamento geral)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '14.05',
    descricao:
      'Instalação e montagem de aparelhos, máquinas e equipamentos, prestados ao usuário final, exclusivamente com material por ele fornecido',
    cnaes: ['3321-0/00', '4329-1/01'], // Instalação de máquinas e equipamentos industriais
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '14.06',
    descricao: 'Colocação de molduras e congêneres',
    cnaes: ['1629-3/02'], // Fabricação de artefatos de madeira (adaptado para molduras como serviço)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '14.07',
    descricao:
      'Encadernação, gravação e douração de livros, revistas e congêneres',
    cnaes: ['1813-0/01'], // Impressão de material para uso publicitário (adaptado para encadernação)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '14.08',
    descricao:
      'Alfaiataria e costura, quando o material for fornecido pelo usuário final, exceto aviamento',
    cnaes: ['1412-6/02'], // Confecção, sob medida, de roupas femininas (adaptado para alfaiataria sob encomenda)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '14.09',
    descricao: 'Tinturaria e lavanderia',
    cnaes: ['9601-7/01'], // Lavanderias
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '14.10',
    descricao: 'Tapeçaria e reforma de estofados em geral',
    cnaes: ['9529-1/02'], // Reparação de estofados
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '14.11',
    descricao: 'Funilaria e lanternagem',
    cnaes: ['4520-0/03'], // Serviços de funilaria e lanternagem
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '14.12',
    descricao: 'Carpintaria e serralheria',
    cnaes: ['4330-4/02'], // Instalação de portas, janelas e elementos similares (adaptado para carpintaria e serralheria)
    aliquotaMaxima: 5.0,
  },
  // 15 - Serviços relacionados ao setor bancário ou financeiro, inclusive aqueles prestados por instituições financeiras públicas ou privadas, ou por cooperativas de crédito ou assemelhados
  {
    codigoServico: '15.01',
    descricao:
      'Administração de fundos quaisquer, de consórcio, de cartão de crédito ou débito e congêneres, de carteira de clientes, de cheques pré-datados e congêneres',
    cnaes: ['6619-3/99'], // Outras atividades de serviços financeiros
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '15.02',
    descricao:
      'Abertura de contas em geral, inclusive conta-corrente, conta de investimentos e aplicação e congêneres',
    cnaes: ['6611-3/01'], // Administração de mercados financeiros
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '15.03',
    descricao:
      'Locação e manutenção de cofres particulares, de terminais eletrônicos, de terminais de atendimento e de bens e equipamentos em geral',
    cnaes: ['7739-0/99'], // Aluguel de outras máquinas e equipamentos não especificados
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '15.04',
    descricao:
      'Fornecimento ou emissão de atestados em geral, inclusive atestado de idoneidade, atestado de capacidade financeira e congêneres',
    cnaes: ['8299-7/99'], // Outras atividades de serviços prestados principalmente às empresas
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '15.05',
    descricao:
      'Cadastro, elaboração de ficha cadastral, renovação cadastral e congêneres, inclusão ou exclusão no Cadastro de Emitentes de Cheques sem Fundos – CCF ou em quaisquer outros bancos cadastrais',
    cnaes: ['8291-1/00'], // Atividades de cobranças e informações cadastrais
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '15.06',
    descricao:
      'Emissão, reemissão e fornecimento de avisos, comprovantes e documentos em geral; abono de firmas, coleta e entrega de documentos, bens e valores; fornecimento de informações e congêneres',
    cnaes: ['8299-7/99'], // Outras atividades de serviços prestados principalmente às empresas
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '15.07',
    descricao:
      'Devolução de títulos, protesto de títulos, sustação de protesto, manutenção de títulos e congêneres',
    cnaes: ['8291-1/00'], // Atividades de cobranças e informações cadastrais (adaptado para protesto de títulos)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '15.08',
    descricao: 'Custódia em geral, inclusive de títulos e valores mobiliários',
    cnaes: ['6619-3/03'], // Serviços de custódia de valores mobiliários
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '15.09',
    descricao:
      'Fornecimento, emissão, reemissão, renovação, manutenção, cancelamento ou baixa de cartão de crédito ou débito, de carteira de clientes, de cheques pré-datados e congêneres',
    cnaes: ['6619-3/99'], // Outras atividades auxiliares dos serviços financeiros
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '15.10',
    descricao:
      'Abertura de contas em geral, inclusive conta-corrente, conta de investimentos e aplicação e congêneres',
    cnaes: ['6619-3/99'], // Outras atividades auxiliares dos serviços financeiros (abertura de contas)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '15.11',
    descricao:
      'Arrendamento mercantil (leasing) de quaisquer bens, inclusive cessão de direitos e obrigações, substituição de garantia, alteração, cancelamento e registro de contrato, e demais serviços relacionados ao arrendamento mercantil',
    cnaes: ['7711-0/00'], // Locação de automóveis sem condutor (adaptado para leasing em geral)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '15.12',
    descricao:
      'Serviços relacionados a operações de câmbio em geral, edição, alteração, prorrogação, cancelamento e baixa de contrato de câmbio; emissão, fornecimento e cancelamento de cheques de viagem e congêneres',
    cnaes: ['6619-3/02'], // Corretoras de câmbio
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '15.13',
    descricao:
      'Serviços relacionados a crédito imobiliário, avaliação e vistoria de imóvel ou obra, análise técnica, jurídica ou documental, emissão, fornecimento, renovação, manutenção, cancelamento e baixa de contrato e congêneres',
    cnaes: ['6822-6/00'], // Gestão e administração de imóveis
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '15.14',
    descricao:
      'Fornecimento, emissão, reemissão, renovação, manutenção, cancelamento ou baixa de contrato de seguro, cosseguro ou resseguro; serviços relacionados a sinistro, inclusive vistoria, análise técnica, liquidação e congêneres',
    cnaes: ['6629-1/00'], // Atividades auxiliares de seguros
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '15.15',
    descricao:
      'Serviços relacionados a fiança, aval, inclusive análise técnica, jurídica ou documental, emissão, fornecimento, renovação, manutenção, cancelamento e baixa de contrato e congêneres',
    cnaes: ['6619-3/99'], // Outras atividades auxiliares dos serviços financeiros (fiança e aval)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '15.16',
    descricao:
      'Abertura de crédito em geral, inclusive sob a forma de promessa, cartão de crédito, cheque especial, crédito pessoal ou rotativo e congêneres',
    cnaes: ['6619-3/99'], // Outras atividades auxiliares dos serviços financeiros (crédito)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '15.17',
    descricao:
      'Planejamento, coordenação, programação ou organização técnica, jurídica, contábil ou financeira de serviços relacionados ao setor bancário ou financeiro',
    cnaes: ['7020-4/00'], // Atividades de consultoria em gestão empresarial
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '15.18',
    descricao: 'Faturização (factoring)',
    cnaes: ['8291-1/00'], // Atividades de cobrança e informações cadastrais (factoring)
    aliquotaMaxima: 5.0,
  },

  // 16 - Serviços de transporte de natureza municipal
  {
    codigoServico: '16.01',
    descricao: 'Serviços de transporte de natureza municipal',
    cnaes: ['4922-1/01'], // Transporte rodoviário coletivo de passageiros, municipal
    aliquotaMaxima: 5.0,
  },
  // 17 - Serviços de apoio técnico, administrativo, jurídico, contábil, comercial e congêneres
  {
    codigoServico: '17.01',
    descricao:
      'Assessoria ou consultoria de qualquer natureza, exceto a técnica prevista no subitem 14.02',
    cnaes: ['7020-4/00'], // Atividades de consultoria em gestão empresarial
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.02',
    descricao: 'Auditoria',
    cnaes: ['6920-6/02'], // Atividades de auditoria
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.03',
    descricao: 'Análise de organização e métodos',
    cnaes: ['7020-4/00'], // Atividades de consultoria em gestão empresarial (organização e métodos)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.04',
    descricao: 'Atuária e cálculos técnicos de qualquer natureza',
    cnaes: ['6621-5/00'], // Avaliação de riscos e perdas (atuária)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.05',
    descricao: 'Contabilidade, inclusive serviços técnicos e auxiliares',
    cnaes: ['6920-6/01'], // Atividades de contabilidade
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.06',
    descricao:
      'Consultoria e assistência técnica ou científica nas áreas de biologia, biotecnologia, química, física, matemática e congêneres',
    cnaes: ['7119-7/03'], // Serviços técnicos de engenharia (consultoria científica)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.07',
    descricao: 'Relações públicas',
    cnaes: ['7319-0/02'], // Promoção de vendas e relações públicas
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.08',
    descricao:
      'Planejamento, organização e administração de feiras, exposições, congressos, seminários e congêneres',
    cnaes: ['8230-0/02'], // Organização de feiras, congressos e exposições
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.09',
    descricao:
      'Organização de festas e recepções; bufê (exceto o fornecimento de alimentação e bebidas, que fica sujeito ao ICMS)',
    cnaes: ['8230-0/01'], // Serviços de organização de eventos
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.10',
    descricao:
      'Administração em geral, inclusive de bens e negócios de terceiros',
    cnaes: ['6822-6/00'], // Gestão e administração de imóveis
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.11',
    descricao: 'Leilão',
    cnaes: ['8299-7/02'], // Serviços de leiloeiros independentes
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.12',
    descricao: 'Advocacia',
    cnaes: ['6911-7/01'], // Serviços advocatícios
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.13',
    descricao: 'Arbitragem',
    cnaes: ['6911-7/02'], // Serviços de arbitragem
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.14',
    descricao: 'Perícias técnicas ou judiciais de qualquer natureza',
    cnaes: ['6911-7/03'], // Atividades auxiliares da justiça (perícias)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.15',
    descricao: 'Cobrança em geral',
    cnaes: ['8291-1/00'], // Atividades de cobrança e informações cadastrais
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.16',
    descricao:
      'Assessoria, análise, avaliação, atendimento, consulta, cadastro, seleção, gerenciamento de informações e congêneres',
    cnaes: ['8299-7/99'], // Outras atividades de serviços prestados a empresas
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.17',
    descricao:
      'Datilografia, digitação, estenografia, taquigrafia, secretaria em geral e congêneres',
    cnaes: ['8219-9/99'], // Outras atividades de serviços administrativos (secretaria)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.18',
    descricao:
      'Planejamento, organização, administração e execução de serviços de seleção e de fornecimento de mão-de-obra',
    cnaes: ['7810-8/00'], // Seleção e agenciamento de mão-de-obra
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.19',
    descricao:
      'Fornecimento de mão-de-obra, inclusive de empregados ou trabalhadores avulsos, contratados pelo prestador de serviço',
    cnaes: ['7820-5/00'], // Locação de mão-de-obra temporária
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.20',
    descricao: 'Tradução e interpretação',
    cnaes: ['8599-6/03'], // Serviços de tradução, interpretação e similares
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.21',
    descricao:
      'Preservação, conservação e restauração de documentos, livros, filmes, fitas e congêneres',
    cnaes: ['9102-3/00'], // Atividades de museus e conservação de acervos
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.22',
    descricao:
      'Correios e telégrafos (exclusive os serviços prestados pela EBCT, que não estão sujeitos ao ISS)',
    cnaes: ['5310-5/02'], // Atividades de franqueadas dos Correios
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.23',
    descricao: 'Despacho e desembaraço aduaneiro',
    cnaes: ['5250-8/03'], // Serviços de despachantes aduaneiros
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.24',
    descricao: 'Meteorologia',
    cnaes: ['7210-0/00'], // Pesquisa e desenvolvimento experimental (meteorologia)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '17.25',
    descricao:
      'Registro, cadastramento, guarda e abertura de arquivos e congêneres',
    cnaes: ['8219-9/02'], // Serviços de arquivamento de documentos
    aliquotaMaxima: 5.0,
  },

  // 18 - Serviços de regulação de sinistros e de distribuição de títulos, valores mobiliários e mercadorias
  {
    codigoServico: '18.01',
    descricao:
      'Serviços de regulação de sinistros vinculados a contratos de seguros; inspeção e avaliação de riscos para cobertura de contratos de seguros; prevenção e gerência de riscos seguráveis e congêneres',
    cnaes: ['6621-5/00'], // Avaliação de riscos e perdas
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '18.02',
    descricao:
      'Serviços de distribuição e venda de bilhetes e demais produtos de loteria, bingos, cartões, apostas, sorteios e prêmios, inclusive os decorrentes de títulos de capitalização e congêneres',
    cnaes: ['8299-7/03'], // Distribuição de bilhetes de loteria e similares
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '18.03',
    descricao:
      'Serviços de investigação, análise técnica, vistorias, exames, laudos e congêneres vinculados à emissão e renovação de contratos de seguros',
    cnaes: ['6629-1/00'], // Atividades auxiliares de seguros (vistorias e análises)
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '18.04',
    descricao:
      'Serviços de distribuição, lançamento, colocação no mercado, oferta pública ou privada de títulos e valores mobiliários',
    cnaes: ['6612-6/05'], // Corretores e agentes de valores mobiliários
    aliquotaMaxima: 5.0,
  },
  // 19 - Serviços de comercialização de mercadorias
  {
    codigoServico: '19.01',
    descricao:
      'Serviços de comercialização de mercadorias em geral, por conta de terceiros, inclusive mediante a utilização de pontos, milhas ou assemelhados',
    cnaes: ['4619-2/00'], // Representantes comerciais e agentes do comércio
    aliquotaMaxima: 5.0,
  },
  // 20 - Serviços de registros públicos, cartorários e notariais
  {
    codigoServico: '20.01',
    descricao: 'Registros públicos, cartorários e notariais',
    cnaes: ['6912-5/00'], // Cartórios
    aliquotaMaxima: 5.0,
  },
  // 21 - Serviços de exploração de rodovias, terminais rodoviários e congêneres
  {
    codigoServico: '21.01',
    descricao:
      'Exploração de rodovias mediante cobrança de preço ou pedágio dos usuários, envolvendo execução de serviços de manutenção, conservação, melhoramentos, segurança e congêneres',
    cnaes: ['5221-4/00'], // Concessionárias de rodovias e pedágios
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '21.02',
    descricao:
      'Exploração de terminais rodoviários, ferroviários, metroviários e congêneres',
    cnaes: ['5229-0/02'], // Operação de terminais de transporte
    aliquotaMaxima: 5.0,
  },
  // 22 - Serviços de programação e comunicação visual, desenho industrial e congêneres
  {
    codigoServico: '22.01',
    descricao:
      'Planejamento, criação, elaboração, confecção, impressão, produção, manutenção e veiculação de propaganda e publicidade por qualquer meio',
    cnaes: ['7311-4/00'], // Agências de publicidade
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '22.02',
    descricao:
      'Planejamento, criação, elaboração e confecção de desenhos técnicos, industriais ou artísticos, diagramação, ilustrações, cartazes, painéis, out-doors, letreiros luminosos, mostruários, maquetes, modelos, protótipos e congêneres',
    cnaes: ['7410-2/00'], // Design e decoração de interiores (adaptado para desenho técnico e industrial)
    aliquotaMaxima: 5.0,
  },
  // 23 - Serviços de segurança do trabalho
  {
    codigoServico: '23.01',
    descricao:
      'Elaboração de planos, programas, laudos e congêneres, relacionados à segurança do trabalho, medicina do trabalho, ergonomia, higiene ocupacional e congêneres',
    cnaes: ['7119-7/03'], // Serviços técnicos de engenharia (segurança do trabalho)
    aliquotaMaxima: 5.0,
  },

  // 24 - Serviços de avaliação de bens e serviços de qualquer natureza
  {
    codigoServico: '24.01',
    descricao: 'Serviços de avaliação de bens e serviços de qualquer natureza',
    cnaes: ['8299-7/99'], // Outras atividades de serviços prestados a empresas (avaliação genérica)
    aliquotaMaxima: 5.0,
  },

  // 25 - Serviços de auxílio à lavoura, à pecuária, à pesca e à agroindústria
  {
    codigoServico: '25.01',
    descricao:
      'Serviços de preparação de terrenos, plantio, cultivo, colheita, manejo, pulverização, adubação, controle de pragas e congêneres',
    cnaes: ['0161-0/01'], // Atividades de apoio à agricultura
    aliquotaMaxima: 5.0,
  },
  {
    codigoServico: '25.02',
    descricao:
      'Serviços de tosquia, inseminação, ordenha, vacinação, ferragem, marcação, pastoreio, abate, curtimento e congêneres',
    cnaes: ['0162-8/00'], // Atividades de apoio à pecuária
    aliquotaMaxima: 5.0,
  },
];
