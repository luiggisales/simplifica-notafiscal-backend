import { Contribuinte, Municipio, Tomador, Usuario } from '@prisma/client';
import { create } from 'xmlbuilder2';

interface ContribuinteWithUsuario extends Contribuinte {
  usuario: Usuario;
}

// Interface para os serviços retornados pelo calcularImpostos
interface ServicoDetalhado {
  codigo: string;
  descricao: string;
  valorBase: number;
  codigoTributacaoMunicipio: string;
  aliquota: number;
  impostos: {
    valorIss: number;
    valorPis: number;
    valorCofins: number;
    valorInss: number;
    valorIr: number;
    valorCsll: number;
    valorLiquido: number;
  };
  valorDeducoes: number;
}

// Interface ajustada para NotaFiscalServico
interface NotaFiscalServico {
  numero: string;
  serie: string;
  dataEmissao: Date;
  naturezaOperacao: string;
  prestador: Omit<
    ContribuinteWithUsuario,
    'id' | 'createdAt' | 'updatedAt' | 'key_aws' | 'name_file'
  > & {
    municipio: Municipio;
  };
  tomador: Omit<Tomador, 'id' | 'createdAt' | 'updatedAt' | 'notasFiscais'> & {
    codigoIbge: string;
  };
  servicos: ServicoDetalhado[];
  valorTotal: number;
  issRetido?: boolean;
  cofinsRetido?: boolean;
  irRetido?: boolean;
  csllRetido?: boolean;
  inssRetido?: boolean;
  pisRetido?: boolean;
  codigoVerificacao?: string;
}

export function generateXmlNFSe(notaFiscal: NotaFiscalServico): string {
  const xml = create({ version: '1.0', encoding: 'ISO-8859-1' })
    .ele('NFSE', {
      xmlns: 'http://www.ginfes.com.br/tipos',
      'xmlns:ns2': 'http://www.w3.org/2000/09/xmldsig#',
    })
    .ele('ns2:Nfse')
    .ele('Nfse')
    .ele('IdentificacaoNfse')
    .ele('Numero')
    .txt(notaFiscal.numero)
    .up()
    .ele('CodigoVerificacao')
    .txt(notaFiscal.codigoVerificacao || 'TEMP')
    .up()
    .up()
    .ele('DataEmissao')
    .txt(notaFiscal.dataEmissao.toISOString())
    .up()
    .ele('NaturezaOperacao')
    .txt(notaFiscal.naturezaOperacao)
    .up()
    .ele('OptanteSimplesNacional')
    .txt(
      notaFiscal.prestador.regime_tributario === 'SIMPLES_NACIONAL' ? 'S' : 'N',
    )
    .up()
    .ele('IncentivadorCultural')
    .txt('N')
    .up()
    .ele('Competencia')
    .txt(notaFiscal.dataEmissao.toISOString())
    .up();

  const totalServicos = notaFiscal.servicos.reduce(
    (sum, s) => sum + s.valorBase,
    0,
  );
  const totalDeducoes = notaFiscal.servicos.reduce(
    (sum, s) => sum + (s.valorDeducoes || 0),
    0,
  );
  const baseCalculo = totalServicos - totalDeducoes;

  const totalIss = notaFiscal.servicos.reduce(
    (sum, s) => sum + s.impostos.valorIss,
    0,
  );
  const totalPis = notaFiscal.servicos.reduce(
    (sum, s) => sum + s.impostos.valorPis,
    0,
  );
  const totalCofins = notaFiscal.servicos.reduce(
    (sum, s) => sum + s.impostos.valorCofins,
    0,
  );
  const totalInss = notaFiscal.servicos.reduce(
    (sum, s) => sum + s.impostos.valorInss,
    0,
  );
  const totalIr = notaFiscal.servicos.reduce(
    (sum, s) => sum + s.impostos.valorIr,
    0,
  );
  const totalCsll = notaFiscal.servicos.reduce(
    (sum, s) => sum + s.impostos.valorCsll,
    0,
  );

  const issRetido = notaFiscal.issRetido || false;
  const totalRetencoes =
    (issRetido ? totalIss : 0) +
    totalPis +
    totalCofins +
    totalInss +
    totalIr +
    totalCsll;
  const valorLiquidoNfse = baseCalculo - totalRetencoes;

  xml
    .ele('Servico')
    .ele('Valores')
    .ele('ValorServicos')
    .txt(totalServicos.toFixed(2))
    .up()
    .ele('ValorDeducoes')
    .txt(totalDeducoes.toFixed(2))
    .up()
    .ele('ValorPis')
    .txt(totalPis.toFixed(2))
    .up()
    .ele('ValorCofins')
    .txt(totalCofins.toFixed(2))
    .up()
    .ele('ValorInss')
    .txt(totalInss.toFixed(2))
    .up()
    .ele('ValorIr')
    .txt(totalIr.toFixed(2))
    .up()
    .ele('ValorCsll')
    .txt(totalCsll.toFixed(2))
    .up()
    .ele('IssRetido')
    .txt(issRetido ? 'S' : 'N')
    .up()
    .ele('ValorIss')
    .txt(totalIss.toFixed(2))
    .up()
    .ele('ValorIssRetido')
    .txt(issRetido ? totalIss.toFixed(2) : '0.00')
    .up()
    .ele('OutrasRetencoes')
    .txt('0.00')
    .up()
    .ele('BaseCalculo')
    .txt(baseCalculo.toFixed(2))
    .up()
    .ele('Aliquota')
    .txt(notaFiscal.servicos[0]?.aliquota?.toFixed(2) || '0.00')
    .up()
    .ele('ValorLiquidoNfse')
    .txt(valorLiquidoNfse.toFixed(2))
    .up()
    .ele('DescontoIncondicionado')
    .txt('0.00')
    .up()
    .ele('DescontoCondicionado')
    .txt('0.00')
    .up()
    .up();

  notaFiscal.servicos.forEach((servico) => {
    xml
      .ele('ItemListaServico')
      .txt(servico.codigo)
      .up()
      .ele('CodigoTributacaoMunicipio')
      .txt(servico.codigoTributacaoMunicipio || servico.codigo)
      .up()
      .ele('Discriminacao')
      .txt(servico.descricao || '') // A descrição já foi ajustada no create e calcularImpostos
      .up()
      .ele('CodigoMunicipio')
      .txt(notaFiscal.prestador.municipio.codigoIbge || '2307700')
      .up();
  });

  xml
    .ele('PrestadorServico')
    .ele('IdentificacaoPrestador')
    .ele('Cnpj')
    .txt(notaFiscal.prestador.cnpj_cpf)
    .up()
    .ele('InscricaoMunicipal')
    .txt(notaFiscal.prestador.inscricao_municipal ?? '')
    .up()
    .up()
    .ele('RazaoSocial')
    .txt(notaFiscal.prestador.razao_social)
    .up()
    .ele('NomeFantasia')
    .txt(notaFiscal.prestador.nome || '')
    .up()
    .ele('Endereco')
    .ele('Endereco')
    .txt(notaFiscal.prestador.logradouro || '')
    .up()
    .ele('Numero')
    .txt(notaFiscal.prestador.numero_casa || '')
    .up()
    .ele('Complemento')
    .txt(notaFiscal.prestador.complemento || '')
    .up()
    .ele('Bairro')
    .txt(notaFiscal.prestador.bairro || '')
    .up()
    .ele('CodigoMunicipio')
    .txt(notaFiscal.prestador.municipio.codigoIbge || '2307700')
    .up()
    .ele('Uf')
    .txt(notaFiscal.prestador.uf || '')
    .up()
    .ele('Cep')
    .txt(notaFiscal.prestador.cep || '')
    .up()
    .up()
    .ele('Contato')
    .ele('Telefone')
    .txt(
      notaFiscal.prestador.telefone_comercial ||
        notaFiscal.prestador.telefone_celular ||
        '',
    )
    .up()
    .ele('Email')
    .txt(notaFiscal.prestador.usuario.email || '')
    .up()
    .up()
    .up();

  xml
    .ele('TomadorServico')
    .ele('IdentificacaoTomador')
    .ele('CpfCnpj')
    .ele(notaFiscal.tomador.tipo_pessoa === 'JURIDICA' ? 'Cnpj' : 'Cpf')
    .txt(notaFiscal.tomador.cpf_cnpj || '')
    .up()
    .up()
    .up()
    .ele('RazaoSocial')
    .txt(notaFiscal.tomador.razao_social || '')
    .up()
    .ele('Endereco')
    .ele('Endereco')
    .txt(notaFiscal.tomador.endereco || '')
    .up()
    .ele('Numero')
    .txt(notaFiscal.tomador.numero || '')
    .up()
    .ele('Complemento')
    .txt(notaFiscal.tomador.bairro || '')
    .up()
    .ele('Bairro')
    .txt(notaFiscal.tomador.bairro || '')
    .up()
    .ele('CodigoMunicipio')
    .txt(notaFiscal.tomador.codigoIbge || 'Não informado')
    .up()
    .ele('Uf')
    .txt(notaFiscal.tomador.uf || '')
    .up()
    .ele('Cep')
    .txt(notaFiscal.tomador.cep || '')
    .up()
    .up()
    .ele('Contato')
    .ele('Telefone')
    .txt(notaFiscal.tomador.telefone || '')
    .up()
    .ele('Email')
    .txt(notaFiscal.tomador.email || '')
    .up()
    .up()
    .up();

  xml
    .ele('OrgaoGerador')
    .ele('CodigoMunicipio')
    .txt(notaFiscal.prestador.municipio.codigoIbge || '2307700')
    .up()
    .ele('Uf')
    .txt(notaFiscal.prestador.uf || 'CE')
    .up()
    .up();

  return xml.end({ prettyPrint: true });
}
