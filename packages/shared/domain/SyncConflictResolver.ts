// packages/shared/domain/SyncConflictResolver.ts

import type { Property } from "./Property";

export type ConflictStrategy = "LOCAL_WINS" | "SERVER_WINS" | "MERGED";

export interface ConflictResult {
  resolved: Property;
  strategy: ConflictStrategy;
  requiresReview: boolean;
  /** Campos que foram modificados em ambos os lados */
  conflictingFields: string[];
}

/**
 * Resolve conflitos de sincronização entre versão local e do servidor.
 * 
 * Regras de negócio:
 * 1. Se apenas `status` mudou → SERVER_WINS (backoffice controla status)
 * 2. Se apenas `notes` ou `photos` mudaram → LOCAL_WINS (corretor em campo)
 * 3. Se `price` mudou nos dois lados → SERVER_WINS (proprietário define preço)
 * 4. Se campos DIFERENTES mudaram em cada lado → MERGED (sem conflito real)
 * 5. Se mesmo campo (exceto status/price) mudou nos dois → LOCAL_WINS + requiresReview=true
 *
 * @param local   - versão do dispositivo do corretor
 * @param server  - versão vinda do backend
 * @param base    - última versão sincronizada (ancestral comum)
 */
export function resolveConflict(
  local: Property,
  server: Property,
  base: Property
): ConflictResult {
  const localChanges = getChangedFields(local, base);
  const serverChanges = getChangedFields(server, base);
  const conflictingFields = localChanges.filter(f => serverChanges.includes(f));
  const allChanges = Array.from(new Set([...localChanges, ...serverChanges]));

  let resolved = { ...local };
  let strategy: ConflictStrategy = "MERGED";
  let requiresReview = false;

  // Regra 1: Se apenas status mudou -> SERVER_WINS
  if (allChanges.length > 0 && allChanges.every(f => f === "status")) {
    return { resolved: { ...server }, strategy: "SERVER_WINS", requiresReview: false, conflictingFields };
  }

  // Regra 2: Se apenas notes ou photos mudaram -> LOCAL_WINS
  if (allChanges.length > 0 && allChanges.every(f => f === "notes" || f === "photos")) {
    return { resolved: { ...local }, strategy: "LOCAL_WINS", requiresReview: false, conflictingFields };
  }

  // Regra 3: Se price mudou nos dois -> SERVER_WINS
  if (conflictingFields.includes("price")) {
    return { resolved: { ...server }, strategy: "SERVER_WINS", requiresReview: false, conflictingFields };
  }

  // Regra 4: Se campos diferentes mudaram em cada lado -> MERGED
  if (conflictingFields.length === 0) {
    serverChanges.forEach(field => {
      (resolved as any)[field] = server[field];
    });
    return { resolved, strategy: "MERGED", requiresReview: false, conflictingFields: [] };
  }

  // Regra 5: Se o mesmo campo mudou nos dois (não sendo apenas status/notes/photos, e sem conflito no preço) -> LOCAL_WINS + requiresReview
  strategy = "LOCAL_WINS";
  requiresReview = true;

  // Merge proativo: campos que mudaram apenas no server são aplicados
  serverChanges.forEach(field => {
    if (!conflictingFields.includes(field)) {
      (resolved as any)[field] = server[field];
    }
  });

  return { resolved, strategy, requiresReview, conflictingFields };
}

/**
 * Detecta quais campos mudaram entre duas versões de uma Property.
 * Retorna array de nomes de campos que diferem.
 */
export function getChangedFields(a: Property, b: Property): (keyof Property)[] {
  const fields = Object.keys(a) as (keyof Property)[];
  return fields.filter(field => {
    const valA = a[field];
    const valB = b[field];

    if (Array.isArray(valA) && Array.isArray(valB)) {
      return JSON.stringify(valA) !== JSON.stringify(valB);
    }

    return valA !== valB;
  });
}
