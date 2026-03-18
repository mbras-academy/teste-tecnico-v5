// apps/web/app/imoveis/page.tsx
// ⚠️ MÓDULO 2A: Refatore para Server Component
import { PropertyCard } from "./components/PropertyCard";
import { fetchProperties } from "../../lib/api";
import type { PropertySummary } from "@repo/shared/domain/Property";
import { SearchFilters } from "./components/SearchFilters";

type SearchParams = {
  neighborhood?: string;
  price_min?: string;
  price_max?: string;
  suites_min?: string;
  area_min?: string;
};

export default async function ImoveisPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;

  const filters = {
    neighborhoods: sp.neighborhood ? sp.neighborhood.split(",") : undefined,
    priceMin: sp.price_min ? Number(sp.price_min) : undefined,
    priceMax: sp.price_max ? Number(sp.price_max) : undefined,
    suitesMin: sp.suites_min ? Number(sp.suites_min) : undefined,
    areaMin: sp.area_min ? Number(sp.area_min) : undefined,
  };

  let properties: PropertySummary[] = [];
  try {
    properties = await fetchProperties(filters);
  } catch (error) {
    console.warn("Failed to fetch properties, using fallback mocks:", String(error));
    const allMocks: PropertySummary[] = [
      {
        id: "mock1",
        slug: "apto-jardins-mock",
        title: "Apartamento Jardins",
        neighborhood: "Jardins",
        price: 85000000, // 850k em centavos
        area: 90,
        suites: 1,
        photos: ["https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=400"],
        status: "available",
      },
      {
        id: "mock2",
        slug: "casa-brooklin-mock",
        title: "Casa Brooklin",
        neighborhood: "Brooklin",
        price: 150000000, // 1.5M em centavos
        area: 200,
        suites: 2,
        photos: ["https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400"],
        status: "available",
      },
      {
        id: "mock3",
        slug: "apto-pinheiros-mock",
        title: "Cobertura Pinheiros",
        neighborhood: "Pinheiros",
        price: 320000000, // 3.2M em centavos
        area: 150,
        suites: 3,
        photos: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=400"],
        status: "available",
      }
    ];

    properties = allMocks.filter(p => {
      const priceInReais = p.priceInReais ? p.price : p.price / 100;
      if (filters.neighborhoods && filters.neighborhoods.length > 0 && !filters.neighborhoods.includes(p.neighborhood)) return false;
      if (filters.priceMin && priceInReais < filters.priceMin) return false;
      if (filters.priceMax && priceInReais > filters.priceMax) return false;
      if (filters.suitesMin && p.suites < filters.suitesMin) return false;
      if (filters.areaMin && p.area < filters.areaMin) return false;
      return true;
    });
  }

  return (
    <div>
      <h1 style={{ fontSize: 36, fontWeight: 400, marginBottom: 32, letterSpacing: "-0.03em", color: "#111827" }}>
        Imóveis
      </h1>

      <SearchFilters />

      <div className="property-grid">
        {properties.map((prop: PropertySummary) => (
          <PropertyCard key={prop.id} property={prop} />
        ))}
      </div>
    </div>
  );
}
