// apps/web/app/imoveis/components/PropertyCard.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import type { PropertySummary } from "@repo/shared/domain/Property";
import { normalizePriceToCents } from "@repo/shared/domain/PriceEngine";
import { formatPrice, formatArea, formatRooms } from "@/lib/formatters";

interface PropertyCardProps {
  property: PropertySummary;
  onFavorite?: (id: string) => void;
  isFavorited?: boolean;
}

/**
 * ⚠️ BUGS neste componente:
 * 1. Não normaliza preço antes de formatar (luxo em reais vs centavos)
 * 2. Cria objetos inline no style que causam re-renders desnecessários
 * 3. A função onFavorite não previne propagação do evento (navega + favorita ao mesmo tempo)
 * 4. Imagem sem fallback se photos array estiver vazio
 */
export function PropertyCard({ property, onFavorite, isFavorited }: PropertyCardProps) {
  return (
    <div className="luxury-card">
      <Link href={`/imoveis/${property.slug}`}>
        <Image
          src={property.photos[0] ?? "/placeholder.jpg"}
          alt={property.title}
          width={400}
          height={300}
          style={{ objectFit: "cover", width: "100%", height: 200 }}
        />

        <div style={{ padding: 16 }}>
          <h3 style={{ fontSize: 18, fontWeight: 500, letterSpacing: "-0.01em", marginBottom: 4, color: "#111827" }}>
            {property.title}
          </h3>
          <p style={{ color: "#64748b", fontSize: 14, marginBottom: 8 }}>
            {property.neighborhood}
          </p>

          <p style={{ fontSize: 22, fontWeight: 400, color: "#111827", marginTop: 8, letterSpacing: "-0.02em" }}>
            {formatPrice(normalizePriceToCents(property))}
          </p>

          <div style={{ display: "flex", gap: 12, marginTop: 8, color: "#64748b", fontSize: 13 }}>
            <span>{formatArea(property.area)}</span>
            <span>{formatRooms(property.suites, "suite")}</span>
          </div>
        </div>
      </Link>

      {onFavorite && (
        <button
          onClick={() => onFavorite(property.id)}
          style={{
            margin: "0 16px 16px",
            padding: "10px 16px",
            background: isFavorited ? "#111827" : "#f3f4f6",
            color: isFavorited ? "#fff" : "#374151",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
            fontWeight: 500,
            fontSize: 14,
          }}
        >
          {isFavorited ? "♥ Favoritado" : "♡ Favoritar"}
        </button>
      )}
    </div>
  );
}
