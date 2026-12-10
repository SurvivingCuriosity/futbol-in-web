"use client";

import { Protected } from "@/src/features/auth/components/Protected";
import { AuthProvider } from "@/src/features/auth/context/AuthContext";
import { queryClient } from "@/src/shared/client/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { UIProvider } from "@/src/shared/context/UIProvider/components/UIProviders";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <GoogleOAuthProvider
        clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID as string}
      >
        <AuthProvider>
          <UIProvider>
            <Protected>{children}</Protected>
          </UIProvider>
        </AuthProvider>
      </GoogleOAuthProvider>
    </QueryClientProvider>
  );
}
