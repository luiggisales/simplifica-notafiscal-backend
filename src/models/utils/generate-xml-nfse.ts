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
    naturezaOperacao,
    prestador,
    tomador,
    servicos,
    valorTotal,
  } = notaFiscal;

  // Cria o XML
  const xml = create({ version: '1.0', encoding: 'UTF-8' })
    .ele('NFSe', { xmlns: 'http://www.abrasf.org.br/nfse.xsd' })
    .ele('InfNfse', { Id: `NFSe${numero}` })
    .ele('IdentificacaoNfse')
    .ele('Numero')
    .txt(numero)
    .up()
    .ele('Serie')
    .txt(serie)
    .up()
    .ele('DataEmissao')
    .txt(dataEmissao.toISOString())
    .up()
    .up()
    .ele('NaturezaOperacao')
    .txt(naturezaOperacao)
    .up()
    .ele('Prestador')
    .ele('Cnpj')
    .txt(prestador.cnpj)
    .up()
    .ele('InscricaoMunicipal')
    .txt(prestador.inscricaoMunicipal)
    .up()
    .ele('RazaoSocial')
    .txt(prestador.razaoSocial)
    .up()
    .ele('Endereco')
    .ele('Logradouro')
    .txt(prestador.endereco)
    .up()
    .ele('Municipio')
    .txt(prestador.municipio)
    .up()
    .ele('Uf')
    .txt(prestador.uf)
    .up()
    .up()
    .up()
    .ele('Tomador')
    .ele('CpfCnpj')
    .txt(tomador.cpfCnpj)
    .up()
    .ele('Nome')
    .txt(tomador.nome)
    .up()
    .ele('Endereco')
    .ele('Logradouro')
    .txt(tomador.endereco)
    .up()
    .ele('Municipio')
    .txt(tomador.municipio)
    .up()
    .ele('Uf')
    .txt(tomador.uf)
    .up()
    .up()
    .up()
    .ele('Servicos')
    .ele('ValorTotal')
    .txt(valorTotal.toFixed(2))
    .up()
    .ele('Itens');

  // Adiciona os serviços (itens) ao XML
  servicos.forEach((servico, index) => {
    xml
      .ele('Item', { Numero: index + 1 })
      .ele('Codigo')
      .txt(servico.codigo)
      .up()
      .ele('Descricao')
      .txt(servico.descricao)
      .up()
      .ele('Valor')
      .txt(servico.valor.toFixed(2))
      .up()
      .up();
  });

  // Finaliza o XML
  const xmlString = xml.end({ prettyPrint: true });

  return xmlString;
}

export { generateXmlNFSe };
