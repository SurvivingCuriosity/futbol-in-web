import { API_URL } from "@/src/config";
import type { ApiResponse } from "futbol-in-core/types";

const post = async (path: string, body: object) => {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return (await res.json()) as ApiResponse<null>;
};

export const forgotPasswordRequest = (email: string) => post("/auth/forgot-password", { email });

export const resetPasswordRequest = (body: { email: string; code: string; password: string }) =>
  post("/auth/reset-password", body);
