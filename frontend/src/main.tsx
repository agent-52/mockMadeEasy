import { StrictMode, useEffect, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import routes from "./routes";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { refreshAuthSession } from "./api/apiClient";
import { authStore } from "./store/auth.store";
const router = createBrowserRouter(routes);
import "./App.css";

const queryClient = new QueryClient();

function AuthSessionBootstrap({ children }: { children: ReactNode }) {
  const setIsAuthenticated = authStore((s: any) => s.setIsAuthenticated);
  const setIsChecking = authStore((s: any) => s.setIsChecking);

  useEffect(() => {
    let active = true;
    refreshAuthSession()
      .then(() => { if (active) setIsAuthenticated(true); })
      .catch(() => {
        // A user can finish signing in while this initial check is still in
        // flight. Do not overwrite the newer authenticated state in that case.
        if (active && (authStore.getState() as any).isCheckingAuth) setIsAuthenticated(false);
      })
      .finally(() => { if (active) setIsChecking(false); });
    return () => { active = false; };
  }, [setIsAuthenticated, setIsChecking]);

  return children;
}

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <AuthSessionBootstrap>
          <RouterProvider router={router} />
        </AuthSessionBootstrap>
      </QueryClientProvider>
    </StrictMode>,
  );
}
