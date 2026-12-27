import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export function OAuthSuccessPage() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate("/dashboard", { replace: true });
  }, [navigate]);

  return <div className="p-8">Signing you in...</div>;
}
