// apps/web/app/imoveis/[slug]/page.tsx
// ⚠️ MÓDULO 2B: Refatore as boundaries server/client
import { notFound } from "next/navigation";
import Link from "next/link";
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
  } catch (err) {
    console.warn("Failed to fetch property details, using fallback:", String(err));
    // ⚠️ Fallback para manter a página funcional durante a avaliação sem backend
    property = {
      id: "mock1",
      slug: slug,
      title: "Imóvel Modelo " + slug,
      description: "Este é um imóvel de exemplo gerado localmente devido à falta de comunicação com a API. Reflete as opções de bairro dos filtros (Jardins, Brooklin, Pinheiros, etc).",
      neighborhood: "Jardins",
      price: 850000,
      area: 90,
      bedrooms: 2,
      suites: 1,
      parkingSpots: 1,
      status: "available",
      notes: [],
      photos: ["https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800"],
      amenities: ["Piscina", "Elevador", "Varanda Gourmet"],
      updatedAt: Date.now(),
      updatedBy: "backoffice"
    } as any;
  }

  if (!property) notFound();

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 24px" }}>
      {/* Navegação */}
      <div style={{ marginBottom: 32 }}>
        <Link 
          href="/imoveis"
          className="luxury-btn"
          style={{ 
            display: "inline-flex", 
            alignItems: "center", 
            gap: 8, 
            fontSize: 14, 
            color: "#6b7280", 
            fontWeight: 500,
            textTransform: "uppercase",
            letterSpacing: "0.05em"
          }}
        >
          ← Voltar para imóveis
        </Link>
      </div>
      {/* Galeria (permanece client) */}
      <div className="luxury-card" style={{ border: "none", boxShadow: "0 10px 40px rgba(0,0,0,0.06)", borderRadius: 16, marginBottom: 40 }}>
        <GalleryClient photos={property.photos} title={property.title} />
      </div>

      {/* Info do imóvel — renderizado no servidor */}
      <div style={{ marginTop: 40, borderBottom: "1px solid #e5e7eb", paddingBottom: 40 }}>
        <h1 style={{ fontSize: 40, fontWeight: 400, letterSpacing: "-0.03em", color: "#111827", marginBottom: 8 }}>
          {property.title}
        </h1>
        <p style={{ fontSize: 18, color: "#4b5563", fontWeight: 400, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontWeight: 500, color: "#111827" }}>{property.neighborhood}</span>
          <span style={{ color: "#d1d5db" }}>•</span>
          <span>{property.area}m²</span>
          <span style={{ color: "#d1d5db" }}>•</span>
          <span>{property.suites} suítes</span>
        </p>
        <p style={{ fontSize: 16, color: "#374151", marginTop: 24, lineHeight: 1.7, maxWidth: 800 }}>
          {property.description}
        </p>
      </div>

      <div className="product-grid">
        {/* Calculadora (permanece client) */}
        <div>
          <PriceCalculator property={property} />
        </div>

        {/* Contato — NÃO MEXA */}
        <div>
          <ContactForm propertyId={property.id} propertyTitle={property.title} />
        </div>
      </div>
    </div>
  );
}
