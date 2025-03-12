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
  valor: number;
  codigoTributacaoMunicipio?: string;
  discriminacao: string;
  aliquota?: number;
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

export function generateXmlNFSe(notaFiscal: NotaFiscalServico): string {
  const xml = create({ version: '1.0', encoding: 'UTF-8' })
    .ele('GerarNfseEnvio', { xmlns: 'http://www.abrasf.org.br/nfse.xsd' })
    .ele('Rps')
    .ele('IdentificacaoRps')
    .ele('Numero')
    .txt(notaFiscal.numero)
    .up()
    .ele('Serie')
    .txt(notaFiscal.serie)
    .up()
    .ele('Tipo')
    .txt('1') // Tipo 1 para RPS
    .up()
    .up()
    .ele('DataEmissao')
    .txt(notaFiscal.dataEmissao.toISOString())
    .up()
    .ele('Status')
    .txt('1') // Status 1 para Normal
    .up()
    .up();

  // Adicionando os serviços dinamicamente
  notaFiscal.servicos.forEach((servico) => {
    xml
      .ele('Servico') // Cada serviço será tratado separadamente
      .ele('Valores')
      .ele('ValorServicos')
      .txt(servico.valor.toFixed(2)) // Valor do serviço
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
      .txt((servico.valor * 0.02).toFixed(2)) // Exemplo de cálculo do ISS (2%)
      .up()
      .ele('OutrasRetencoes')
      .txt('0.00')
      .up()
      .ele('Aliquota')
      .txt(servico.aliquota ? servico.aliquota.toFixed(2) : '2.00') // Alíquota do serviço, se definida
      .up()
      .ele('DescontoIncondicionado')
      .txt('0.00')
      .up()
      .ele('DescontoCondicionado')
      .txt('0.00')
      .up()
      .up()
      .ele('ItemListaServico')
      .txt(servico.codigo) // Código do serviço
      .up()
      .ele('CodigoTributacaoMunicipio')
      .txt(servico.codigoTributacaoMunicipio || '') // Código de tributação do serviço
      .up()
      .ele('Discriminacao')
      .txt(servico.discriminacao) // Discriminação ou descrição do serviço
      .up()
      .ele('CodigoMunicipio')
      .txt('3550308') // Código do município (exemplo: São Paulo)
      .up()
      .up(); // Finaliza o item de serviço
  });

  // Adicionando informações do prestador
  xml
    .ele('Prestador')
    .ele('Cnpj')
    .txt(notaFiscal.prestador.cnpj)
    .up()
    .ele('InscricaoMunicipal')
    .txt(notaFiscal.prestador.inscricaoMunicipal)
    .up()
    .up();

  // Adicionando informações do tomador
  xml
    .ele('Tomador')
    .ele('IdentificacaoTomador')
    .ele('CpfCnpj')
    .ele('Cnpj')
    .txt(notaFiscal.tomador.cpfCnpj)
    .up()
    .up()
    .up()
    .ele('RazaoSocial')
    .txt(notaFiscal.tomador.nome)
    .up()
    .ele('Endereco')
    .ele('Endereco')
    .txt(notaFiscal.tomador.endereco)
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
    .txt(notaFiscal.tomador.uf)
    .up()
    .ele('Cep')
    .txt('01001000') // CEP (exemplo)
    .up()
    .up()
    .up()
    .up();

  return xml.end({ prettyPrint: true });
}
