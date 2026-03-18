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
        backgroundColor: "#f8fafc",
        padding: 24,
        borderRadius: 12,
        marginBottom: 32,
        border: "1px solid #e2e8f0"
      }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24 }}>

        {/* Bairros */}
        <div data-testid="bairro-filter">
          <label style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>Bairros</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {NEIGHBORHOODS.map(n => (
              <button
                key={n}
                onClick={() => toggleNeighborhood(n)}
                aria-pressed={selectedNeighborhoods.includes(n)}
                style={{
                  padding: "6px 12px",
                  borderRadius: 20,
                  fontSize: 14,
                  border: "1px solid",
                  borderColor: selectedNeighborhoods.includes(n) ? "transparent" : "#cbd5e1",
                  backgroundColor: selectedNeighborhoods.includes(n) ? "#3b82f6" : "white",
                  color: selectedNeighborhoods.includes(n) ? "white" : "#475569",
                  cursor: "pointer"
                }}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Faixa de Preço */}
        <div data-testid="price-filter">
          <label style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>Preço (R$)</label>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input
              type="number"
              placeholder="Min"
              value={priceMin}
              aria-label="Min price"
              onChange={(e) => {
                setPriceMin(e.target.value);
                updateUrl({ price_min: e.target.value });
              }}
              style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #cbd5e1" }}
            />
            <span>-</span>
            <input
              type="number"
              placeholder="Max"
              value={priceMax}
              aria-label="Max price"
              onChange={(e) => {
                setPriceMax(e.target.value);
                updateUrl({ price_max: e.target.value });
              }}
              style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #cbd5e1" }}
            />
          </div>
          {error && <p data-testid="price-error" style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>{error}</p>}
        </div>

        {/* Suítes */}
        <div data-testid="suites-filter">
          <label style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>Suítes</label>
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
                    padding: "8px",
                    borderRadius: 6,
                    border: "1px solid",
                    borderColor: isActive ? "transparent" : "#cbd5e1",
                    backgroundColor: isActive ? "#3b82f6" : "white",
                    color: isActive ? "white" : "#475569",
                    cursor: "pointer"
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
          <label style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>Área Mínima (m²)</label>
          <input
            type="number"
            placeholder="Ex: 50"
            value={areaMin}
            aria-label="Min area"
            onChange={(e) => {
              setAreaMin(e.target.value);
              updateUrl({ area_min: e.target.value });
            }}
            style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #cbd5e1" }}
          />
        </div>
      </div>

      <div style={{ marginTop: 16, display: "flex", justifyContent: "flex-end" }}>
        <button
          onClick={clearFilters}
          data-testid="clear-filters"
          style={{
            color: "#64748b",
            backgroundColor: "transparent",
            border: "none",
            cursor: "pointer",
            fontSize: 14,
            textDecoration: "underline"
          }}
        >
          Limpar Filtros
        </button>
      </div>
    </div>
  );
}
