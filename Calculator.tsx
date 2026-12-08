import React, { useMemo, useState } from "react";
import { brl, numberFromInput } from "../lib/format";
import {
  calculateFgts,
  calculateOvertime,
  calculateSalaryNet,
  calculateTermination,
  calculateThirteenth,
  calculateVacation
} from "../lib/calculations";

type Props = { slug: string };

function Field({
  label, value, onChange, suffix, min = "0", step = "0.01"
}: {
  label: string; value: string; onChange: (v: string) => void;
  suffix?: string; min?: string; step?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="input-wrap">
        <input type="number" min={min} step={step} value={value}
          onChange={(e) => onChange(e.target.value)} />
        {suffix && <small>{suffix}</small>}
      </div>
    </label>
  );
}

function Result({ title, value, note }: { title: string; value: string; note?: string }) {
  return <div className="result-box" aria-live="polite">
    <span>{title}</span><strong>{value}</strong>{note && <small>{note}</small>}
  </div>;
}

export default function Calculator({ slug }: Props) {
  const [salary, setSalary] = useState("2500");
  const [dependents, setDependents] = useState("0");
  const [weeklyHours, setWeeklyHours] = useState("44");
  const [hours, setHours] = useState("10");
  const [premium, setPremium] = useState("50");
  const [months, setMonths] = useState("6");
  const [days, setDays] = useState("30");
  const [vacationDays, setVacationDays] = useState("30");
  const [terminationType, setTerminationType] = useState("sem-justa-causa");
  const [noticeDays, setNoticeDays] = useState("30");
  const [vacationMonths, setVacationMonths] = useState("6");
  const [fgtsMonths, setFgtsMonths] = useState("12");

  const s = numberFromInput(salary);
  const result = useMemo(() => {
    switch (slug) {
      case "salario-liquido": {
        const r = calculateSalaryNet(s, numberFromInput(dependents));
        return <><Result title="Salário líquido estimado" value={brl(r.net)} />
          <div className="result-details"><span>INSS estimado: {brl(r.inss)}</span><span>IRRF estimado: {brl(r.irrf)}</span></div></>;
      }
      case "hora-extra": {
        const r = calculateOvertime(s, numberFromInput(weeklyHours), numberFromInput(hours), numberFromInput(premium));
        return <><Result title="Total de horas extras" value={brl(r.total)} />
          <div className="result-details"><span>Hora normal: {brl(r.hourly)}</span><span>Hora extra: {brl(r.overtimeValue)}</span></div></>;
      }
      case "decimo-terceiro":
        return <Result title="Décimo terceiro bruto estimado" value={brl(calculateThirteenth(s, numberFromInput(months)))} note="Antes dos descontos legais aplicáveis." />;
      case "ferias": {
        const r = calculateVacation(s, numberFromInput(vacationDays));
        return <><Result title="Total bruto estimado" value={brl(r.total)} note="Inclui adicional de 1/3 constitucional." />
          <div className="result-details"><span>Remuneração de férias: {brl(r.base)}</span><span>Adicional de 1/3: {brl(r.oneThird)}</span></div></>;
      }
      case "rescisao": {
        const r = calculateTermination({
          salary: s, daysWorked: numberFromInput(days),
          monthsThirteenth: numberFromInput(months),
          monthsVacation: numberFromInput(vacationMonths),
          type: terminationType as "sem-justa-causa" | "pedido-demissao" | "justa-causa" | "acordo",
          noticeDays: numberFromInput(noticeDays)
        });
        return <><Result title="Verbas brutas estimadas" value={brl(r.total)} note="Simulação simplificada; não inclui todas as particularidades do contrato." />
          <div className="result-details"><span>Saldo de salário: {brl(r.saldo)}</span><span>13º proporcional: {brl(r.thirteenth)}</span><span>Férias + 1/3: {brl(r.vacation)}</span><span>Aviso prévio estimado: {brl(r.notice)}</span></div></>;
      }
      case "fgts": {
        const r = calculateFgts(s, numberFromInput(fgtsMonths));
        return <><Result title="Depósitos estimados" value={brl(r.totalDeposits)} />
          <div className="result-details"><span>Depósito mensal (8%): {brl(r.monthlyDeposit)}</span></div></>;
      }
      default: return <p>Calculadora não encontrada.</p>;
    }
  }, [slug, s, dependents, weeklyHours, hours, premium, months, vacationDays, days, terminationType, noticeDays, vacationMonths, fgtsMonths]);

  return (
    <section className="calculator-panel">
      <div className="calculator-fields">
        <Field label="Salário bruto mensal" value={salary} onChange={setSalary} suffix="R$" />
        {slug === "salario-liquido" && <Field label="Número de dependentes" value={dependents} onChange={setDependents} step="1" />}
        {slug === "hora-extra" && <>
          <Field label="Jornada semanal" value={weeklyHours} onChange={setWeeklyHours} suffix="horas" step="1" />
          <Field label="Quantidade de horas extras" value={hours} onChange={setHours} suffix="horas" />
          <Field label="Adicional" value={premium} onChange={setPremium} suffix="%" step="1" />
        </>}
        {slug === "decimo-terceiro" && <Field label="Meses trabalhados no ano (15 dias ou mais no mês)" value={months} onChange={setMonths} suffix="de 12" step="1" />}
        {slug === "ferias" && <Field label="Dias de férias" value={vacationDays} onChange={setVacationDays} suffix="dias" step="1" />}
        {slug === "rescisao" && <>
          <label className="field"><span>Tipo de desligamento</span>
            <select value={terminationType} onChange={(e) => setTerminationType(e.target.value)}>
              <option value="sem-justa-causa">Demissão sem justa causa</option>
              <option value="pedido-demissao">Pedido de demissão</option>
              <option value="justa-causa">Demissão por justa causa</option>
              <option value="acordo">Acordo entre as partes</option>
            </select>
          </label>
          <Field label="Dias trabalhados no último mês" value={days} onChange={setDays} suffix="dias" step="1" />
          <Field label="Meses para 13º proporcional" value={months} onChange={setMonths} suffix="de 12" step="1" />
          <Field label="Meses de férias proporcionais" value={vacationMonths} onChange={setVacationMonths} suffix="de 12" step="1" />
          {terminationType === "sem-justa-causa" && <Field label="Dias de aviso prévio considerados" value={noticeDays} onChange={setNoticeDays} suffix="dias" step="1" />}
        </>}
        {slug === "fgts" && <Field label="Meses trabalhados" value={fgtsMonths} onChange={setFgtsMonths} suffix="meses" step="1" />}
      </div>
      <div className="calculator-output">{result}</div>
      <p className="disclaimer">Resultado estimado para fins informativos. Regras, descontos, adicionais e condições individuais podem alterar o valor final. Confira as informações oficiais antes de tomar decisões.</p>
    </section>
  );
}
