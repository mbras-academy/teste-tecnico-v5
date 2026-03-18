// apps/web/__tests__/search-filters.test.tsx

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { SearchFilters } from "../app/imoveis/components/SearchFilters";
import { useRouter, useSearchParams } from "next/navigation";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
  useSearchParams: vi.fn(),
}));

describe("SearchFilters", () => {
  const mockPush = vi.fn();
  const mockSearchParams = {
    get: vi.fn(),
    toString: vi.fn().mockReturnValue(""),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useRouter as any).mockReturnValue({ push: mockPush });
    (useSearchParams as any).mockReturnValue({
      ...mockSearchParams,
      get: (key: string) => null,
      toString: () => "",
    });
  });

  // 1. Filtro de bairro aplica nos searchParams
  it("aplica filtro de bairro nos searchParams", () => {
    render(<SearchFilters />);
    const jardimsButton = screen.getByText("Jardins");
    fireEvent.click(jardimsButton);

    expect(mockPush).toHaveBeenCalledWith(expect.stringContaining("neighborhood=Jardins"), expect.any(Object));
  });

  // 2. Faixa de preço com min > max mostra erro de validação
  it("mostra erro quando preço mínimo > máximo", async () => {
    render(<SearchFilters />);
    const minInput = screen.getByLabelText("Min price");
    const maxInput = screen.getByLabelText("Max price");

    fireEvent.change(minInput, { target: { value: "1000" } });
    fireEvent.change(maxInput, { target: { value: "500" } });

    // Use findBy to wait for the useEffect and re-render
    const errorMsg = await screen.findByTestId("price-error");
    expect(errorMsg.textContent).toBe("Preço mínimo não pode ser maior que o máximo");
  });

  // 3. Limpar filtros reseta URL
  it("limpar filtros reseta URL", () => {
    render(<SearchFilters />);
    const clearButton = screen.getByTestId("clear-filters");
    fireEvent.click(clearButton);

    expect(mockPush).toHaveBeenCalledWith("/imoveis");
  });

  // 4. Filtros restaurados a partir de URL com query strings
  it("restaura filtros a partir da URL", () => {
    (useSearchParams as any).mockReturnValue({
      get: (key: string) => {
        if (key === "neighborhood") return "Jardins,Itaim";
        return null;
      },
      toString: () => "neighborhood=Jardins,Itaim",
    });

    render(<SearchFilters />);

    const jardimsButton = screen.getByText("Jardins");
    const itaimButton = screen.getByText("Itaim");
    expect(jardimsButton.getAttribute("aria-pressed")).toBe("true");
    expect(itaimButton.getAttribute("aria-pressed")).toBe("true");
  });

  /**
   * 5. [EDGE CASE]: Clicar em bairro já selecionado remove do filtro.
   * POR QUE: Em filtros multi-select baseados em URL (string separada por vírgula),
   * a lógica de remoção é crítica para evitar parâmetros vazios ou formatação
   * incorreta (como vírgulas sobrando). Este teste garante que o toggle funciona nos dois sentidos.
   */
  it("clicar em bairro já selecionado remove do filtro", () => {
    (useSearchParams as any).mockReturnValue({
      get: (key: string) => (key === "neighborhood" ? "Jardins,Itaim" : null),
      toString: () => "neighborhood=Jardins,Itaim",
    });

    render(<SearchFilters />);
    const jardimsButton = screen.getByText("Jardins");
    fireEvent.click(jardimsButton);

    // Deve restar apenas Itaim
    expect(mockPush).toHaveBeenCalledWith(expect.stringContaining("neighborhood=Itaim"), expect.any(Object));
    expect(mockPush).not.toHaveBeenCalledWith(expect.stringContaining("Jardins"), expect.any(Object));
  });
});
