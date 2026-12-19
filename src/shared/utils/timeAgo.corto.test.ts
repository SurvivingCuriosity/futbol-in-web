import { timeAgo } from "./timeAgo";

it("en corto abrevia la unidad", () => {
  expect(timeAgo(new Date(Date.now() - 5 * 60_000), "es", true)).toBe("5 min");
  expect(timeAgo(new Date(Date.now() - 3 * 86_400_000), "en", true)).toBe("3 d");
  expect(timeAgo(new Date(Date.now() - 5 * 60_000))).toBe("5 minutos");
});
