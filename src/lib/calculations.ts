
/**
 * CalculaCerto BR
 * Tabelas de INSS e IRRF vigentes em 2026.
 *
 * Cálculos estimativos para empregados CLT.
 * Não substitui folha oficial, contador ou orientação jurídica.
 */

export type SalaryResult = {
  gross: number;
  inss: number;
  irrf: number;
  net: number;
};

type InssBand = {
  limit: number;
  rate: number;
};

const INSS_BANDS_2026: InssBand[] = [
  { limit: 1621.00, rate: 0.075 },
  { limit: 2902.84, rate: 0.09 },
  { limit: 4354.27, rate: 0.12 },
  { limit: 8475.55, rate: 0.14 }
];

const INSS_CEILING_2026 = 8475.55;
const DEPENDENT_DEDUCTION_2026 = 189.59;
const SIMPLIFIED_DEDUCTION_2026 = 607.20;

function progressiveContribution(
  base: number,
  bands: InssBand[]
): number {
  const contributionBase = Math.min(
    Math.max(0, base),
    INSS_CEILING_2026
  );

  let previous = 0;
  let total = 0;

  for (const band of bands) {
    const slice = Math.max(
      0,
      Math.min(contributionBase, band.limit) - previous
    );

    total += slice * band.rate;
    previous = band.limit;

    if (contributionBase <= band.limit) break;
  }

  return total;
}

function calculateProgressiveIRRF(base: number): number {
  if (base <= 2428.80) return 0;
  if (base <= 2826.65) return base * 0.075 - 182.16;
  if (base <= 3751.05) return base * 0.15 - 394.16;
  if (base <= 4664.68) return base * 0.225 - 675.49;

  return base * 0.275 - 908.73;
}

function calculateIRReduction(
  taxableIncome: number,
  tax: number
): number {
  if (taxableIncome <= 5000) {
    return Math.min(tax, 312.89);
  }

  if (taxableIncome <= 7350) {
    const reduction = 978.62 - (0.133145 * taxableIncome);
    return Math.min(tax, Math.max(0, reduction));
  }

  return 0;
}

export function calculateSalaryNet(
  gross: number,
  dependents = 0
): SalaryResult {
  const safeGross = Math.max(0, gross);
  const safeDependents = Math.max(0, Math.floor(dependents));

  const inss = progressiveContribution(
    safeGross,
    INSS_BANDS_2026
  );

  const legalDeductions =
    inss + safeDependents * DEPENDENT_DEDUCTION_2026;

  const simplifiedBase = Math.max(
    0,
    safeGross - SIMPLIFIED_DEDUCTION_2026
  );

  const legalBase = Math.max(
    0,
    safeGross - legalDeductions
  );

  // A fonte pagadora utiliza a alternativa mais vantajosa.
  const irBase = Math.min(legalBase, simplifiedBase);

  const progressiveTax = Math.max(
    0,
    calculateProgressiveIRRF(irBase)
  );

  const reduction = calculateIRReduction(
    safeGross,
    progressiveTax
  );

  const irrf = Math.max(
    0,
    progressiveTax - reduction
  );

  return {
    gross: safeGross,
    inss,
    irrf,
    net: Math.max(0, safeGross - inss - irrf)
  };
}

export function calculateOvertime(
  monthlySalary: number,
  weeklyHours: number,
  overtimeHours: number,
  premiumPercent: number
) {
  const divisor = weeklyHours > 0
    ? weeklyHours * 5
    : 220;

  const hourly = Math.max(0, monthlySalary) / divisor;
  const overtimeValue =
    hourly * (1 + Math.max(0, premiumPercent) / 100);

  return {
    hourly,
    overtimeValue,
    total: overtimeValue * Math.max(0, overtimeHours)
  };
}

export function calculateThirteenth(
  monthlySalary: number,
  months: number
) {
  const eligibleMonths = Math.min(
    12,
    Math.max(0, Math.floor(months))
  );

  return (
    Math.max(0, monthlySalary) * eligibleMonths
  ) / 12;
}

export function calculateVacation(
  monthlySalary: number,
  days = 30
) {
  const safeDays = Math.min(30, Math.max(0, days));

  const proportionalSalary =
    (Math.max(0, monthlySalary) / 30) * safeDays;

  const oneThird = proportionalSalary / 3;

  return {
    base: proportionalSalary,
    oneThird,
    total: proportionalSalary + oneThird
  };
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

  const saldo =
    (salary / 30) *
    Math.min(30, Math.max(0, input.daysWorked));

  const thirteenth = calculateThirteenth(
    salary,
    input.monthsThirteenth
  );

  const vacationBase =
    (salary * Math.min(
      12,
      Math.max(0, input.monthsVacation)
    )) / 12;

  const vacation = vacationBase + vacationBase / 3;

  const notice = input.type === "sem-justa-causa"
    ? (salary / 30) * Math.max(0, input.noticeDays)
    : 0;

  const total = input.type === "justa-causa"
    ? saldo
    : saldo + thirteenth + vacation + notice;

  return {
    saldo,
    thirteenth,
    vacation,
    notice,
    total
  };
}

export function calculateFgts(
  monthlySalary: number,
  months: number,
  rate = 0.08
) {
  const monthlyDeposit =
    Math.max(0, monthlySalary) * rate;

  return {
    monthlyDeposit,
    totalDeposits:
      monthlyDeposit * Math.max(0, months)
  };
}
