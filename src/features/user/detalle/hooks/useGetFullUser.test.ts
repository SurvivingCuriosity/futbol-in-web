import { API_URL } from "@/src/config";
import { fetchFullUser } from "./useGetFullUser";

describe("fetchFullUser", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("pide el perfil a la misma API que el resto de la aplicación, no siempre a producción", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ data: {} })));
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://produccion.example");
    await fetchFullUser("u1");
    expect(fetchMock).toHaveBeenCalledWith(`${API_URL}/user/full?userId=u1`);
    vi.unstubAllEnvs();
  });
});
