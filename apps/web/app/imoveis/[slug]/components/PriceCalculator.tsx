// apps/web/app/imoveis/[slug]/components/PriceCalculator.tsx
"use client";

import { useState, useMemo } from "react";
import type { Property } from "@repo/shared/domain/Property";
import { calculateAcquisitionCosts } from "@repo/shared/domain/PriceEngine";
import { formatPrice } from "@/lib/formatters";

interface PriceCalculatorProps {
  property: Property;
}

/**
 * Calculadora de custos de aquisição.
 *
 * ⚠️ BUGS (consequência do bug no PriceEngine):
 * 1. Chama calculateAcquisitionCosts sem normalizar o preço para centavos
 *    Para imóveis de luxo (priceInReais=true), os valores ficam absurdamente errados
 * 2. O financiamento calcula parcela sobre o preço bruto (sem normalizar)
 * 3. A entrada mínima (20%) é calculada sobre valor errado para luxo
 */
export function PriceCalculator({ property }: PriceCalculatorProps) {
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [termYears, setTermYears] = useState(30);
  const annualRate = 0.0999; // 9.99% a.a.

  // BUG: calculateAcquisitionCosts não normaliza preço internamente
  const costs = useMemo(() => calculateAcquisitionCosts(property), [property]);

  const financing = useMemo(() => {
    const downPayment = Math.round(costs.basePrice * (downPaymentPct / 100));
    const principal = costs.basePrice - downPayment;
    const monthlyRate = annualRate / 12;
    const totalMonths = termYears * 12;

    // Parcela pela tabela Price
    const monthlyPayment =
      principal > 0
        ? Math.round(
            (principal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
              (Math.pow(1 + monthlyRate, totalMonths) - 1)
          )
        : 0;

    return { downPayment, principal, monthlyPayment };
  }, [costs.basePrice, downPaymentPct, termYears, annualRate]);

  return (
    <div className="luxury-card" style={{ padding: 32, border: "1px solid #f3f4f6", borderRadius: 16 }}>
      <h3 style={{ fontSize: 20, fontWeight: 500, marginBottom: 24, color: "#111827", letterSpacing: "-0.01em" }}>
        Simulação de Custos
      </h3>

      <div style={{ marginBottom: 16 }}>
        <label style={{ fontSize: 14, color: "#4b5563", fontWeight: 500 }}>
          Entrada: {downPaymentPct}%
          <input
            type="range"
            min={20}
            max={80}
            step={5}
            value={downPaymentPct}
            onChange={(e) => setDownPaymentPct(Number(e.target.value))}
            style={{ width: "100%", marginTop: 8, accentColor: "#111827" }}
          />
        </label>
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={{ fontSize: 14, color: "#4b5563", fontWeight: 500 }}>
          Prazo: {termYears} anos
          <input
            type="range"
            min={5}
            max={35}
            step={5}
            value={termYears}
            onChange={(e) => setTermYears(Number(e.target.value))}
            style={{ width: "100%", marginTop: 8, accentColor: "#111827" }}
          />
        </label>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, color: "#374151" }}>
        <tbody>
          <tr>
            <td style={{ padding: "12px 0", borderBottom: "1px solid #f3f4f6" }}>Valor do imóvel</td>
            <td style={{ padding: "12px 0", borderBottom: "1px solid #f3f4f6", textAlign: "right", fontWeight: 500, color: "#111827" }}>
              {formatPrice(costs.basePrice)}
            </td>
          </tr>
          <tr>
            <td style={{ padding: "12px 0", borderBottom: "1px solid #f3f4f6" }}>ITBI (3%)</td>
            <td style={{ padding: "12px 0", borderBottom: "1px solid #f3f4f6", textAlign: "right" }}>
              {formatPrice(costs.itbi)}
            </td>
          </tr>
          <tr>
            <td style={{ padding: "12px 0", borderBottom: "1px solid #f3f4f6" }}>Registro</td>
            <td style={{ padding: "12px 0", borderBottom: "1px solid #f3f4f6", textAlign: "right" }}>
              {formatPrice(costs.registryFee)}
            </td>
          </tr>
          <tr>
            <td style={{ padding: "16px 0", borderBottom: "1px solid #e5e7eb", fontWeight: 600, color: "#111827" }}>Total Estimado</td>
            <td style={{ padding: "16px 0", borderBottom: "1px solid #e5e7eb", textAlign: "right", fontWeight: 600, fontSize: 18, color: "#111827" }}>
              {formatPrice(costs.total)}
            </td>
          </tr>
          <tr>
            <td style={{ padding: "16px 0 8px 0", color: "#6b7280" }}>Entrada ({downPaymentPct}%)</td>
            <td style={{ padding: "16px 0 8px 0", textAlign: "right", fontWeight: 500 }}>
              {formatPrice(financing.downPayment)}
            </td>
          </tr>
          <tr>
            <td style={{ padding: "8px 0", fontWeight: 500, color: "#111827" }}>Parcela mensal</td>
            <td style={{ padding: "8px 0", textAlign: "right", fontWeight: 500, fontSize: 16, color: "#111827" }}>
              {formatPrice(financing.monthlyPayment)}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
