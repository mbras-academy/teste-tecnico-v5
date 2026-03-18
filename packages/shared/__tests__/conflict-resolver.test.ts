// packages/shared/__tests__/conflict-resolver.test.ts

import { describe, it, expect } from "vitest";
import { resolveConflict } from "../domain/SyncConflictResolver";
import type { Property } from "../domain/Property";

function makeProperty(overrides: Partial<Property> = {}): Property {
  return {
    id: "1",
    slug: "teste",
    title: "Teste",
    description: "Desc",
    neighborhood: "Centro",
    price: 1000000,
    area: 100,
    bedrooms: 2,
    suites: 1,
    parkingSpots: 1,
    status: "available",
    notes: [],
    photos: [],
    amenities: [],
    updatedAt: 1000,
    updatedBy: "field_agent",
    ...overrides,
  };
}

describe("SyncConflictResolver", () => {
  const base = makeProperty({ updatedAt: 1000 });

  // 1. Apenas status mudou → SERVER_WINS
  it("resolve conflito de status priorizando o servidor (SERVER_WINS)", () => {
    const local = makeProperty({ ...base, status: "reserved" });
    const server = makeProperty({ ...base, status: "sold" });
    
    const result = resolveConflict(local, server, base);
    
    expect(result.strategy).toBe("SERVER_WINS");
    expect(result.resolved.status).toBe("sold");
    expect(result.requiresReview).toBe(false);
  });

  // 2. Apenas notes/photos mudaram → LOCAL_WINS
  it("prioriza notas locais quando apenas elas mudam (LOCAL_WINS)", () => {
    const local = makeProperty({ ...base, notes: ["Nota local"] });
    const server = makeProperty({ ...base });

    const result = resolveConflict(local, server, base);

    expect(result.strategy).toBe("LOCAL_WINS"); // Note: simplificado conforme regra 2
    expect(result.resolved.notes).toContain("Nota local");
  });

  // 3. Price mudou nos dois lados → SERVER_WINS
  it("prioriza o servidor em conflito de preço (SERVER_WINS)", () => {
    const local = makeProperty({ ...base, price: 1100000 });
    const server = makeProperty({ ...base, price: 1200000 });

    const result = resolveConflict(local, server, base);

    expect(result.strategy).toBe("SERVER_WINS");
    expect(result.resolved.price).toBe(1200000);
  });

  // 4. Campos diferentes mudaram em cada lado → MERGED
  it("faz o merge de alterações em campos diferentes (MERGED)", () => {
    const local = makeProperty({ ...base, title: "Título Local" });
    const server = makeProperty({ ...base, description: "Desc Servidor" });

    const result = resolveConflict(local, server, base);

    expect(result.strategy).toBe("MERGED");
    expect(result.resolved.title).toBe("Título Local");
    expect(result.resolved.description).toBe("Desc Servidor");
    expect(result.requiresReview).toBe(false);
  });

  // 5. Mesmo campo (não status/price) mudou nos dois → LOCAL_WINS + requiresReview
  it("marca para revisão quando o mesmo campo (ex: area) muda em ambos", () => {
    const local = makeProperty({ ...base, area: 120 });
    const server = makeProperty({ ...base, area: 130 });

    const result = resolveConflict(local, server, base);

    expect(result.strategy).toBe("LOCAL_WINS");
    expect(result.resolved.area).toBe(120);
    expect(result.requiresReview).toBe(true);
    expect(result.conflictingFields).toContain("area");
  });

  it("garante que campos não conflitantes do servidor são aplicados mesmo em conflito LOCAL_WINS", () => {
    const local = makeProperty({ ...base, area: 120 }); // conflito aqui
    const server = makeProperty({ ...base, area: 130, title: "Novo Titulo Server" }); // campo novo aqui

    const result = resolveConflict(local, server, base);

    expect(result.resolved.area).toBe(120); // Local wins conflito
    expect(result.resolved.title).toBe("Novo Titulo Server"); // Server win merge proativo
    expect(result.requiresReview).toBe(true);
  });
});
