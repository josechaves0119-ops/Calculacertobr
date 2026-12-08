/**
 * Cálculos demonstrativos para uma primeira versão.
 * Atualize as tabelas tributárias conforme fontes oficiais e vigência.
 * Não usar como folha oficial sem revisão e testes.
 */

export type SalaryResult = {
  gross: number;
  inss: number;
  irrf: number;
  net: number;
};

type InssBand = { limit: number; rate: number };
const INSS_BANDS_2025_DEMO: InssBand[] = [
  { limit: 1518, rate: 0.075 },
  { limit: 2793.88, rate: 0.09 },
  { limit: 4190.83, rate: 0.12 },
  { limit: 8157.41, rate: 0.14 }
];

function progressiveContribution(base: number, bands: InssBand[]) {
  let previous = 0;
  let total = 0;
  for (const band of bands) {
    const slice = Math.max(0, Math.min(base, band.limit) - previous);
    total += slice * band.rate;
    previous = band.limit;
    if (base <= band.limit) break;
  }
  return Math.min(total, 951.63);
}

export function calculateSalaryNet(gross: number, dependents = 0): SalaryResult {
  const safeGross = Math.max(0, gross);
  const inss = progressiveContribution(safeGross, INSS_BANDS_2025_DEMO);
  const irBase = Math.max(0, safeGross - inss - Math.max(0, dependents) * 189.59);
  // Tabela mensal demonstrativa 2025; desconto simplificado e redutores especiais
  // não estão implementados. Resultado deve ser tratado como aproximação.
  let irrf = 0;
  if (irBase > 4664.68) irrf = irBase * 0.275 - 908.73;
  else if (irBase > 3751.05) irrf = irBase * 0.225 - 675.49;
  else if (irBase > 2826.65) irrf = irBase * 0.15 - 394.16;
  else if (irBase > 2259.20) irrf = irBase * 0.075 - 169.44;
  irrf = Math.max(0, irrf);
  return { gross: safeGross, inss, irrf, net: Math.max(0, safeGross - inss - irrf) };
}

export function calculateOvertime(
  monthlySalary: number,
  weeklyHours: number,
  overtimeHours: number,
  premiumPercent: number
) {
  const divisor = weeklyHours > 0 ? weeklyHours * 5 : 220;
  const hourly = monthlySalary / (divisor || 220);
  const overtimeValue = hourly * (1 + premiumPercent / 100);
  return { hourly, overtimeValue, total: overtimeValue * Math.max(0, overtimeHours) };
}

export function calculateThirteenth(monthlySalary: number, months: number) {
  const eligibleMonths = Math.min(12, Math.max(0, Math.floor(months)));
  return (Math.max(0, monthlySalary) * eligibleMonths) / 12;
}

export function calculateVacation(monthlySalary: number, days = 30) {
  const proportionalSalary = (Math.max(0, monthlySalary) / 30) * Math.min(30, Math.max(0, days));
  const oneThird = proportionalSalary / 3;
  return { base: proportionalSalary, oneThird, total: proportionalSalary + oneThird };
}

export type TerminationType =
  | "sem-justa-causa"
  | "pedido-demissao"
  | "justa-causa"
  | "acordo";

export function calculateTermination(input: {
  salary: number;
  daysWorked: number;
  monthsThirteenth: number;
  monthsVacation: number;
  type: TerminationType;
  noticeDays: number;
}) {
  const salary = Math.max(0, input.salary);
  const saldo = (salary / 30) * Math.min(30, Math.max(0, input.daysWorked));
  const thirteenth = calculateThirteenth(salary, input.monthsThirteenth);
  const vacationBase = (salary * Math.min(12, Math.max(0, input.monthsVacation))) / 12;
  const vacation = vacationBase + vacationBase / 3;
  const notice = input.type === "sem-justa-causa"
    ? (salary / 30) * Math.max(0, input.noticeDays)
    : 0;
  const total = input.type === "justa-causa"
    ? saldo
    : saldo + thirteenth + vacation + notice;
  return { saldo, thirteenth, vacation, notice, total };
}

export function calculateFgts(monthlySalary: number, months: number, rate = 0.08) {
  const monthlyDeposit = Math.max(0, monthlySalary) * rate;
  return { monthlyDeposit, totalDeposits: monthlyDeposit * Math.max(0, months) };
}
