// apps/web/app/imoveis/page.tsx
// ⚠️ MÓDULO 2A: Refatore para Server Component
import { PropertyCard } from "./components/PropertyCard";
import { fetchProperties } from "../../lib/api";
import type { PropertySummary } from "@repo/shared/domain/Property";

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
    console.error("Failed to fetch properties:", error);
    // Graceful degradation para dev mode sem backend
  }

  return (
    <div>
      <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 24 }}>Imóveis</h1>

      {/* TODO: SearchFilters vai aqui (Módulo 3) */}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
        {properties.map((prop: PropertySummary) => (
          <PropertyCard key={prop.id} property={prop} />
        ))}
      </div>
    </div>
  );
}
