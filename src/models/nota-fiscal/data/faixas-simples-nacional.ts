export const FAIXAS_SIMPLES_NACIONAL = [
  { min: 0.01, max: 180000.0, aliquota: 6.0 }, // 1ª faixa
  { min: 180000.01, max: 360000.0, aliquota: 8.6 }, // 2ª faixa (média)
  { min: 360000.01, max: 720000.0, aliquota: 10.8 }, // 3ª faixa (média)
  { min: 720000.01, max: 1800000.0, aliquota: 13.5 }, // 4ª faixa (média)
  { min: 1800000.01, max: 3600000.0, aliquota: 17.25 }, // 5ª faixa (média)
  { min: 3600000.01, max: 4800000.0, aliquota: 19.5 }, // 6ª faixa (média)
  { min: 4800000.01, max: 999999999.0, aliquota: 19.5 }, // Acima do limite
];

export const LIMITE_SIMPLES_NACIONAL = 4800000.0; // Limite em 2025

export type FaixaSimplesNacional = {
  min: number;
  max: number;
  aliquota: number;
};

export type FaixasSimplesNacional = FaixaSimplesNacional[];
