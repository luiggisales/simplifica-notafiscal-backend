export function formartCpfCnpj(cnpjCpf: string): string {
  // Remover qualquer caractere que não seja número
  const somenteNumeros = cnpjCpf.replace(/\D/g, '');

  // Verifica se é um CPF (11 dígitos)
  if (somenteNumeros.length === 11) {
    return somenteNumeros.replace(
      /(\d{3})(\d{3})(\d{3})(\d{2})/,
      '$1.$2.$3-$4',
    );
  }
  // Verifica se é um CNPJ (14 dígitos)
  else if (somenteNumeros.length === 14) {
    return somenteNumeros.replace(
      /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,
      '$1.$2.$3/$4-$5',
    );
  } else {
    return cnpjCpf;
  }
}
