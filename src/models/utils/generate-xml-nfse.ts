import { create } from 'xmlbuilder2';

interface Prestador {
  cnpj: string;
  inscricaoMunicipal: string;
  razaoSocial: string;
  endereco: string;
  municipio: string;
  uf: string;
}

interface Tomador {
  cpfCnpj: string;
  nome: string;
  endereco: string;
  municipio: string;
  uf: string;
}

interface Servico {
  codigo: string;
  descricao: string;
  valor: number;
}

interface NotaFiscalServico {
  numero: string;
  serie: string;
  dataEmissao: Date;
  naturezaOperacao: string;
  prestador: Prestador;
  tomador: Tomador;
  servicos: Servico[];
  valorTotal: number;
}

function generateXmlNFSe(notaFiscal: NotaFiscalServico): string {
  const {
    numero,
    serie,
    dataEmissao,
    // naturezaOperacao,
    prestador,
    tomador,
    // servicos,
    valorTotal,
  } = notaFiscal;

  // Cria o XML
  const xml = create({ version: '1.0', encoding: 'UTF-8' })
    .ele('GerarNfseEnvio', { xmlns: 'http://www.abrasf.org.br/nfse.xsd' })
    .ele('Rps')
    .ele('IdentificacaoRps')
    .ele('Numero')
    .txt(numero)
    .up()
    .ele('Serie')
    .txt(serie)
    .up()
    .ele('Tipo')
    .txt('1') // Tipo 1 para RPS
    .up()
    .up()
    .ele('DataEmissao')
    .txt(dataEmissao.toISOString())
    .up()
    .ele('Status')
    .txt('1') // Status 1 para Normal
    .up()
    .up()
    .ele('Servico')
    .ele('Valores')
    .ele('ValorServicos')
    .txt(valorTotal.toFixed(2))
    .up()
    .ele('ValorDeducoes')
    .txt('0.00')
    .up()
    .ele('ValorPis')
    .txt('0.00')
    .up()
    .ele('ValorCofins')
    .txt('0.00')
    .up()
    .ele('ValorInss')
    .txt('0.00')
    .up()
    .ele('ValorIr')
    .txt('0.00')
    .up()
    .ele('ValorCsll')
    .txt('0.00')
    .up()
    .ele('IssRetido')
    .txt('2') // 2 para Não Retido
    .up()
    .ele('ValorIss')
    .txt((valorTotal * 0.02).toFixed(2)) // Exemplo de cálculo do ISS (2%)
    .up()
    .ele('OutrasRetencoes')
    .txt('0.00')
    .up()
    .ele('Aliquota')
    .txt('2.00') // Alíquota de 2%
    .up()
    .ele('DescontoIncondicionado')
    .txt('0.00')
    .up()
    .ele('DescontoCondicionado')
    .txt('0.00')
    .up()
    .up()
    .ele('ItemListaServico')
    .txt('0107') // Código do serviço (exemplo)
    .up()
    .ele('CodigoTributacaoMunicipio')
    .txt('0107') // Código de tributação (exemplo)
    .up()
    .ele('Discriminacao')
    .txt('Serviço de consultoria em TI') // Descrição do serviço
    .up()
    .ele('CodigoMunicipio')
    .txt('3550308') // Código do município (exemplo: São Paulo)
    .up()
    .up()
    .ele('Prestador')
    .ele('Cnpj')
    .txt(prestador.cnpj)
    .up()
    .ele('InscricaoMunicipal')
    .txt(prestador.inscricaoMunicipal)
    .up()
    .up()
    .ele('Tomador')
    .ele('IdentificacaoTomador')
    .ele('CpfCnpj')
    .ele('Cnpj')
    .txt(tomador.cpfCnpj)
    .up()
    .up()
    .up()
    .ele('RazaoSocial')
    .txt(tomador.nome)
    .up()
    .ele('Endereco')
    .ele('Endereco')
    .txt(tomador.endereco)
    .up()
    .ele('Numero')
    .txt('123') // Número do endereço (exemplo)
    .up()
    .ele('Bairro')
    .txt('Centro') // Bairro (exemplo)
    .up()
    .ele('CodigoMunicipio')
    .txt('3550308') // Código do município (exemplo: São Paulo)
    .up()
    .ele('Uf')
    .txt(tomador.uf)
    .up()
    .ele('Cep')
    .txt('01001000') // CEP (exemplo)
    .up()
    .up()
    .up()
    .up();

  // Finaliza o XML
  const xmlString = xml.end({ prettyPrint: true });

  return xmlString;
}

export { generateXmlNFSe };
