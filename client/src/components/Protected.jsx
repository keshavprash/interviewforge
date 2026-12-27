import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

export function Protected({ children }) {
  const { user, hydrated } = useSelector((state) => state.auth);
  if (!hydrated) return <div className="p-8">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
