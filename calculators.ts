export type CalculatorSlug =
  | "salario-liquido"
  | "hora-extra"
  | "decimo-terceiro"
  | "ferias"
  | "rescisao"
  | "fgts";

export const calculators = [
  {
    slug: "salario-liquido",
    title: "Salário líquido",
    description: "Estime quanto sobra do salário após os principais descontos.",
    category: "Salário e trabalho",
    icon: "💵",
    keywords: "salário líquido, desconto INSS, desconto IRRF"
  },
  {
    slug: "hora-extra",
    title: "Hora extra",
    description: "Calcule o valor estimado da hora extra com adicional.",
    category: "Salário e trabalho",
    icon: "⏱️",
    keywords: "calcular hora extra, hora extra 50%, hora extra 100%"
  },
  {
    slug: "decimo-terceiro",
    title: "Décimo terceiro",
    description: "Veja uma estimativa do décimo terceiro proporcional.",
    category: "Direitos trabalhistas",
    icon: "🎁",
    keywords: "calcular décimo terceiro, décimo terceiro proporcional"
  },
  {
    slug: "ferias",
    title: "Férias",
    description: "Simule férias com adicional constitucional de um terço.",
    category: "Direitos trabalhistas",
    icon: "🏖️",
    keywords: "calcular férias, férias mais um terço"
  },
  {
    slug: "rescisao",
    title: "Rescisão",
    description: "Faça uma simulação inicial das verbas rescisórias.",
    category: "Direitos trabalhistas",
    icon: "📄",
    keywords: "calcular rescisão, verbas rescisórias"
  },
  {
    slug: "fgts",
    title: "FGTS",
    description: "Estime depósitos mensais e saldo acumulado do FGTS.",
    category: "Organização financeira",
    icon: "🏦",
    keywords: "calcular FGTS, depósito FGTS"
  }
] as const;
