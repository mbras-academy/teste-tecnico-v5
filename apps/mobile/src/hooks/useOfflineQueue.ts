// apps/mobile/src/hooks/useOfflineQueue.ts

import { useState, useCallback, useRef } from "react";

export interface QueuedOperation {
  id: string;
  type: "UPDATE_STATUS" | "ADD_NOTE" | "ADD_PHOTO";
  entityId: string;
  payload: unknown;
  createdAt: number;
  retryCount: number;
  lastAttemptAt?: number;
  status: "PENDING" | "PROCESSING" | "FAILED" | "DONE";
}

export interface ProcessResult {
  processed: number;
  failed: number;
  skipped: number;
}

interface UseOfflineQueueOptions {
  /** Função que executa a operação remota. Deve lançar erro se falhar. */
  executor: (op: QueuedOperation) => Promise<void>;
  /** Máximo de tentativas antes de marcar como FAILED (default: 5) */
  maxRetries?: number;
}

/**
 * Hook para gerenciar fila de operações offline.
 *
 * CANDIDATO: Implemente este hook seguindo os requisitos:
 *
 * - enqueue: Adiciona operação com status PENDING. Gera id único (uuid ou timestamp).
 *   Se já existe operação PENDING com mesma entityId + type, NÃO duplica (idempotência).
 *
 * - processQueue: Processa operações PENDING em ordem FIFO (createdAt crescente).
 *   Para cada operação:
 *     1. Marca como PROCESSING
 *     2. Chama executor(op)
 *     3. Se sucesso → marca como DONE
 *     4. Se falha → incrementa retryCount, volta para PENDING
 *     5. Se retryCount >= maxRetries → marca como FAILED
 *   Retry com backoff exponencial: delay = 1000 * 2^retryCount (1s, 2s, 4s, 8s, 16s)
 *   Se processQueue é chamado enquanto já está processando → retorna sem fazer nada.
 *
 * - pending: Array de operações com status PENDING ou PROCESSING
 *
 * - processing: boolean indicando se está processando a fila
 */

export function useOfflineQueue({ executor, maxRetries = 5 }: UseOfflineQueueOptions) {
  const [queue, setQueue] = useState<QueuedOperation[]>([]);
  const isProcessing = useRef(false);

  const enqueue = useCallback(
    (op: Omit<QueuedOperation, "id" | "createdAt" | "retryCount" | "status">) => {
      setQueue((current) => {
        // Idempotência: não duplica se já há uma PENDING igual
        const exists = current.find(
          (item) =>
            item.entityId === op.entityId &&
            item.type === op.type &&
            item.status === "PENDING"
        );
        if (exists) return current;

        const newOp: QueuedOperation = {
          ...op,
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          createdAt: Date.now(),
          retryCount: 0,
          status: "PENDING",
        };
        return [...current, newOp];
      });
    },
    []
  );

  const processQueue = useCallback(async (): Promise<ProcessResult> => {
    if (isProcessing.current) return { processed: 0, failed: 0, skipped: 0 };
    isProcessing.current = true;

    let result: ProcessResult = { processed: 0, failed: 0, skipped: 0 };
    // Aqui operamos na fila em memória do estado.
    const pendingOps = [...queue]
      .filter((op) => op.status === "PENDING")
      .sort((a, b) => a.createdAt - b.createdAt);

    for (const op of pendingOps) {
      // Verificar Backoff Exponencial
      if (op.retryCount > 0 && op.lastAttemptAt) {
        const delay = 1000 * Math.pow(2, op.retryCount - 1);
        if (Date.now() - op.lastAttemptAt < delay) {
          result.skipped++;
          continue;
        }
      }

      // Marcar como PROCESSING
      setQueue((prev) =>
        prev.map((item) => item.id === op.id ? { ...item, status: "PROCESSING", lastAttemptAt: Date.now() } : item)
      );

      try {
        await executor(op);

        // Sucesso -> DONE
        setQueue((prev) =>
          prev.map((item) => item.id === op.id ? { ...item, status: "DONE" } : item)
        );
        result.processed++;
      } catch (error) {
        // Falha -> Incrementar retry ou FAILED
        const nextRetryCount = op.retryCount + 1;
        const reachedMax = nextRetryCount >= maxRetries;

        setQueue((prev) =>
          prev.map((item) =>
            item.id === op.id
              ? {
                ...item,
                status: reachedMax ? "FAILED" : "PENDING",
                retryCount: nextRetryCount,
                lastAttemptAt: Date.now()
              }
              : item
          )
        );

        if (reachedMax) result.failed++;
      }
    }

    isProcessing.current = false;
    return result;
  }, [queue, executor, maxRetries]);

  return {
    enqueue,
    processQueue,
    pending: queue.filter((op) => op.status === "PENDING" || op.status === "PROCESSING"),
    processing: isProcessing.current,
  };
}
