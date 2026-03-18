// apps/mobile/__tests__/sync.test.ts

/**
 * CANDIDATO: Escreva no mínimo 4 testes:
 *
 * 1. Enfileira e processa operação com sucesso → status DONE
 * 2. Retry com backoff após falha do executor
 * 3. Não duplica operação com mesma entityId + type (idempotência)
 * 4. Marca como FAILED após maxRetries tentativas
 *
 * Dica: Use vi.fn() para criar executors que falham ou sucedem conforme o teste.
 * Dica: Use vi.useFakeTimers() para testar o backoff sem esperar segundos reais.
 */

describe.todo("useOfflineQueue — candidato implementa");


import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import React, { useImperativeHandle, forwardRef } from "react";
import { render, act } from "@testing-library/react-native";
import { useOfflineQueue } from "../src/hooks/useOfflineQueue";

const TestComponent = forwardRef((props: { executor: any; maxRetries?: number }, ref) => {
  const queue = useOfflineQueue(props);
  useImperativeHandle(ref, () => queue);
  return null;
});

describe("useOfflineQueue", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("enfileira e processa operação com sucesso", async () => {
    const executor = vi.fn().mockResolvedValue(undefined);
    const hookRef = React.createRef<ReturnType<typeof useOfflineQueue>>();

    render(React.createElement(TestComponent, { executor, ref: hookRef }));

    await act(async () => {
      hookRef.current?.enqueue({
        type: "UPDATE_STATUS",
        entityId: "1",
        payload: { status: "sold" },
      });
    });

    expect(hookRef.current?.pending.length).toBe(1);
    expect(hookRef.current?.pending[0].status).toBe("PENDING");

    await act(async () => {
      await hookRef.current?.processQueue();
    });

    expect(executor).toHaveBeenCalledTimes(1);
    expect(hookRef.current?.pending.length).toBe(0); // DONE não fica em pending
  });

  it("realiza retry com backoff exponencial após falha", async () => {
    const executor = vi.fn().mockRejectedValueOnce(new Error("Falha")).mockResolvedValueOnce(undefined);
    const hookRef = React.createRef<ReturnType<typeof useOfflineQueue>>();

    render(React.createElement(TestComponent, { executor, ref: hookRef }));

    await act(async () => {
      hookRef.current?.enqueue({ type: "ADD_NOTE", entityId: "1", payload: "Nota" });
    });

    // Primeira tentativa (falha)
    await act(async () => {
      await hookRef.current?.processQueue();
    });

    expect(executor).toHaveBeenCalledTimes(1);
    expect(hookRef.current?.pending[0].retryCount).toBe(1);
    expect(hookRef.current?.pending[0].status).toBe("PENDING");

    // Tentar processar imediatamente (deve ser ignorado pelo backoff de 1s)
    await act(async () => {
      await hookRef.current?.processQueue();
    });
    expect(executor).toHaveBeenCalledTimes(1);

    // Avançar 1 segundo (2^0 * 1000)
    act(() => {
      vi.advanceTimersByTime(1001);
    });

    // Segunda tentativa (sucesso)
    await act(async () => {
      await hookRef.current?.processQueue();
    });
    expect(executor).toHaveBeenCalledTimes(2);
    expect(hookRef.current?.pending.length).toBe(0);
  });

  it("mantém idempotência não duplicando operações PENDING", async () => {
    const executor = vi.fn();
    const hookRef = React.createRef<ReturnType<typeof useOfflineQueue>>();

    render(React.createElement(TestComponent, { executor, ref: hookRef }));

    await act(async () => {
      hookRef.current?.enqueue({ type: "UPDATE_STATUS", entityId: "1", payload: "A" });
      hookRef.current?.enqueue({ type: "UPDATE_STATUS", entityId: "1", payload: "B" }); // Mesmo type/entityId
      hookRef.current?.enqueue({ type: "ADD_NOTE", entityId: "1", payload: "C" }); // Outro type
    });

    expect(hookRef.current?.pending.length).toBe(2);
  });

  it("marca como FAILED após atingir o limite de tentativas", async () => {
    const executor = vi.fn().mockRejectedValue(new Error("Erro Permanente"));
    const hookRef = React.createRef<ReturnType<typeof useOfflineQueue>>();

    render(React.createElement(TestComponent, { executor, maxRetries: 3, ref: hookRef }));

    await act(async () => {
      hookRef.current?.enqueue({ type: "UPDATE_STATUS", entityId: "1", payload: "X" });
    });

    // Tentativa 1
    await act(async () => { await hookRef.current?.processQueue(); });
    // Avança backoff 1s
    act(() => { vi.advanceTimersByTime(1001); });
    // Tentativa 2
    await act(async () => { await hookRef.current?.processQueue(); });
    // Avança backoff 2s
    act(() => { vi.advanceTimersByTime(2001); });
    // Tentativa 3 (FAILED)
    await act(async () => { await hookRef.current?.processQueue(); });

    expect(executor).toHaveBeenCalledTimes(3);
    expect(hookRef.current?.pending.length).toBe(0); // FAILED não é pending
  });
});
