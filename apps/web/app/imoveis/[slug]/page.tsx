// apps/web/app/imoveis/[slug]/page.tsx
// ⚠️ MÓDULO 2B: Refatore as boundaries server/client
import { notFound } from "next/navigation";
import { GalleryClient } from "./components/GalleryClient";
import { PriceCalculator } from "./components/PriceCalculator";
import { ContactForm } from "./components/ContactForm";
import { fetchPropertyBySlug } from "../../../lib/api";

export default async function PropertyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let property = null;
  try {
    property = await fetchPropertyBySlug(slug);
  } catch (error) {
    console.error(`Failed to fetch property by slug (${slug}):`, error);
  }

  if (!property) notFound();

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: 24 }}>
      {/* Galeria (permanece client) */}
      <GalleryClient photos={property.photos} title={property.title} />

      {/* Info do imóvel — renderizado no servidor */}
      <div style={{ marginTop: 32 }}>
        <h1 style={{ fontSize: 32, fontWeight: 700 }}>{property.title}</h1>
        <p style={{ fontSize: 18, color: "#64748b", marginTop: 4 }}>
          {property.neighborhood} · {property.area}m² · {property.suites} suítes
        </p>
        <p style={{ fontSize: 14, color: "#475569", marginTop: 16, lineHeight: 1.6 }}>
          {property.description}
        </p>
      </div>

      {/* Calculadora (permanece client) */}
      <div style={{ marginTop: 32 }}>
        <PriceCalculator property={property} />
      </div>

      {/* Contato — NÃO MEXA */}
      <div style={{ marginTop: 32 }}>
        <ContactForm propertyId={property.id} propertyTitle={property.title} />
      </div>
    </div>
  );
}
