import { useEffect } from "react";
import { apiClient } from "../api/apiClient";
import { authStore } from "../store/auth.store";
import { useNavigate } from "react-router";
import { FullScreenLoader } from "../components/FullScreenLoader";

const OAuthCallback = () => {
  const navigate = useNavigate();
  const setIsAuthenticated = authStore((s: any) => s.setIsAuthenticated);
  const setIsChecking = authStore((s: any) => s.setIsChecking);

  useEffect(() => {
    const authenticate = async () => {
      try {
        const response = await apiClient.get("/api/auth/me");
        if (response.data.success == true) {
          setIsAuthenticated(true);
          setIsChecking(false);
          navigate("/dashboard", {
            replace: true,
          });
        } else {
          navigate("/auth", {
            replace: true,
          });
        }
      } catch {
        setIsAuthenticated(false);
        setIsChecking(false);
        navigate("/auth", {
          replace: true,
        });
      }
    };

    authenticate();
  }, [navigate]);

  return <FullScreenLoader label="Signing you in…" />;
};

export default OAuthCallback;
