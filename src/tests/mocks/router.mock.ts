import { vi } from "vitest";

export const pushMock = vi.fn();
export const replaceMock = vi.fn();
export const backMock = vi.fn();
export const refreshMock = vi.fn();
export const prefetchMock = vi.fn();
export const pathnameMock = vi.fn(() => "/");

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    replace: replaceMock,
    back: backMock,
    refresh: refreshMock,
    prefetch: prefetchMock,
  }),
  usePathname: () => pathnameMock(),
  useSearchParams: () => new URLSearchParams(),
}));

// Mismos dobles para la navegación con idioma; Link pasa a ser un <a> normal.
vi.mock("@/src/i18n/navigation", async () => {
  const { createElement } = await import("react");
  return {
    useRouter: () => ({
      push: pushMock,
      replace: replaceMock,
      back: backMock,
      refresh: refreshMock,
      prefetch: prefetchMock,
    }),
    usePathname: () => pathnameMock(),
    Link: ({ href, children, ...rest }: { href: string; children?: unknown }) =>
      createElement("a", { href, ...rest }, children as never),
  };
});

// Traducciones reales en español, sin provider: los tests siguen comprobando el texto que ve el usuario.
vi.mock("next-intl", async (original) => {
  const { createTranslator } = await original<typeof import("next-intl")>();
  const messages = (await import("@/messages/es")).default;
  return {
    useTranslations: (namespace?: string) =>
      createTranslator({ locale: "es", messages, namespace } as never),
    useLocale: () => "es",
  };
});
