// apps/web/app/imoveis/components/SearchFilters.tsx
// MÓDULO 3: Candidato deve implementar este componente + testes

"use client";

/**
 * CANDIDATO: Implemente este componente.
 *
 * Requisitos:
 * 1. Filtros: bairro (multi-select), faixa de preço (min/max), suítes (1-5+), metragem mínima
 * 2. Cada filtro atualiza os searchParams da URL (sem page reload)
 * 3. URL é source of truth — abrir URL com filtros deve restaurá-los
 * 4. Funciona sem JavaScript no primeiro render (searchParams do Server Component)
 * 5. Botão "Limpar filtros" reseta tudo
 * 6. Validação: preço mínimo > máximo mostra erro
 *
 * Bairros disponíveis: Jardins, Itaim Bibi, Vila Nova Conceição, Moema, Pinheiros, Brooklin
 */


import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useCallback } from "react";

const NEIGHBORHOODS = ["Jardins", "Vila Nova Conceição", "Itaim", "Brooklin", "Pinheiros"];
const SUITE_OPTIONS = ["1", "2", "3", "4", "5+"];

export function SearchFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedNeighborhoods, setSelectedNeighborhoods] = useState<string[]>(
    () => searchParams.get("neighborhood")?.split(",") || []
  );
  const [priceMin, setPriceMin] = useState<string>(() => searchParams.get("price_min") || "");
  const [priceMax, setPriceMax] = useState<string>(() => searchParams.get("price_max") || "");
  const [suitesMin, setSuitesMin] = useState<string>(() => searchParams.get("suites_min") || "");
  const [areaMin, setAreaMin] = useState<string>(() => searchParams.get("area_min") || "");

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const neighborhood = searchParams.get("neighborhood");
    setSelectedNeighborhoods(neighborhood ? neighborhood.split(",") : []);
    setPriceMin(searchParams.get("price_min") || "");
    setPriceMax(searchParams.get("price_max") || "");
    setSuitesMin(searchParams.get("suites_min") || "");
    setAreaMin(searchParams.get("area_min") || "");
  }, [searchParams]);

  const updateUrl = useCallback((newParams: Record<string, string | string[] | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(newParams).forEach(([key, value]) => {
      if (value === undefined || value === "" || (Array.isArray(value) && value.length === 0)) {
        params.delete(key);
      } else if (Array.isArray(value)) {
        params.set(key, value.join(","));
      } else {
        params.set(key, String(value));
      }
    });

    router.push(`?${params.toString()}`, { scroll: false });
  }, [router, searchParams]);


  useEffect(() => {
    if (priceMin && priceMax && Number(priceMin) > Number(priceMax)) {
      setError("Preço mínimo não pode ser maior que o máximo");
    } else {
      setError(null);
    }
  }, [priceMin, priceMax]);

  const toggleNeighborhood = (name: string) => {
    const next = selectedNeighborhoods.includes(name)
      ? selectedNeighborhoods.filter(n => n !== name)
      : [...selectedNeighborhoods, name];
    setSelectedNeighborhoods(next);
    updateUrl({ neighborhood: next });
  };

  const handleSuitesChange = (opt: string) => {
    const val = opt.replace("+", "");
    const newVal = val === "1" ? "" : val;
    setSuitesMin(newVal);
    updateUrl({ suites_min: newVal });
  };

  const clearFilters = () => {
    setSelectedNeighborhoods([]);
    setPriceMin("");
    setPriceMax("");
    setSuitesMin("");
    setAreaMin("");
    router.push("/imoveis");
  };

  return (
    <div
      data-testid="search-filters"
      style={{
        backgroundColor: "#ffffff",
        padding: "32px 24px",
        borderRadius: 16,
        marginBottom: 40,
        boxShadow: "0 2px 10px rgba(0,0,0,0.02)",
        border: "1px solid #f3f4f6"
      }}
    >
      <div className="filter-grid">

        {/* Bairros */}
        <div data-testid="bairro-filter">
          <label style={{ display: "block", fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em", color: "#6b7280", fontWeight: 600, marginBottom: 12 }}>Bairros</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {NEIGHBORHOODS.map(n => (
              <button
                key={n}
                onClick={() => toggleNeighborhood(n)}
                aria-pressed={selectedNeighborhoods.includes(n)}
                style={{
                  padding: "8px 16px",
                  borderRadius: 30,
                  fontSize: 14,
                  fontWeight: selectedNeighborhoods.includes(n) ? 500 : 400,
                  border: "1px solid",
                  borderColor: selectedNeighborhoods.includes(n) ? "#111827" : "#e5e7eb",
                  backgroundColor: selectedNeighborhoods.includes(n) ? "#111827" : "white",
                  color: selectedNeighborhoods.includes(n) ? "white" : "#4b5563",
                  cursor: "pointer",
                  transition: "all 0.2s"
                }}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Faixa de Preço */}
        <div data-testid="price-filter">
          <label style={{ display: "block", fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em", color: "#6b7280", fontWeight: 600, marginBottom: 12 }}>Preço (R$)</label>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <input
              type="number"
              placeholder="Min"
              value={priceMin}
              aria-label="Min price"
              onChange={(e) => {
                setPriceMin(e.target.value);
                updateUrl({ price_min: e.target.value });
              }}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #e5e7eb", outline: "none", fontSize: 14 }}
            />
            <span style={{ color: "#9ca3af" }}>—</span>
            <input
              type="number"
              placeholder="Max"
              value={priceMax}
              aria-label="Max price"
              onChange={(e) => {
                setPriceMax(e.target.value);
                updateUrl({ price_max: e.target.value });
              }}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #e5e7eb", outline: "none", fontSize: 14 }}
            />
          </div>
          {error && <p data-testid="price-error" style={{ color: "#b91c1c", fontSize: 12, marginTop: 6 }}>{error}</p>}
        </div>

        {/* Suítes */}
        <div data-testid="suites-filter">
          <label style={{ display: "block", fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em", color: "#6b7280", fontWeight: 600, marginBottom: 12 }}>Suítes</label>
          <div style={{ display: "flex", gap: 8 }}>
            {SUITE_OPTIONS.map(opt => {
              const val = opt.replace("+", "");
              const isActive = (val === "1" && !suitesMin) || suitesMin === val;
              return (
                <button
                  key={opt}
                  onClick={() => handleSuitesChange(opt)}
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: isActive ? 500 : 400,
                    border: "1px solid",
                    borderColor: isActive ? "#111827" : "#e5e7eb",
                    backgroundColor: isActive ? "#111827" : "white",
                    color: isActive ? "white" : "#4b5563",
                    cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                >
                  {opt}
                </button>
              )
            })}
          </div>
        </div>

        {/* Metragem */}
        <div data-testid="area-filter">
          <label style={{ display: "block", fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em", color: "#6b7280", fontWeight: 600, marginBottom: 12 }}>Área Mínima (m²)</label>
          <input
            type="number"
            placeholder="Ex: 50"
            value={areaMin}
            aria-label="Min area"
            onChange={(e) => {
              setAreaMin(e.target.value);
              updateUrl({ area_min: e.target.value });
            }}
            style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #e5e7eb", outline: "none", fontSize: 14 }}
          />
        </div>
      </div>

      <div style={{ marginTop: 24, display: "flex", justifyContent: "flex-end" }}>
        <button
          className="luxury-btn"
          onClick={clearFilters}
          data-testid="clear-filters"
          style={{
            color: "#6b7280",
            backgroundColor: "transparent",
            border: "none",
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 500,
            textTransform: "uppercase",
            letterSpacing: "0.05em"
          }}
        >
          Limpar Filtros
        </button>
      </div>
    </div>
  );
}
