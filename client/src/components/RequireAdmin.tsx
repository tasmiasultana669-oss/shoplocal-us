import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";

// Only admins see these pages. Logged-out visitors go to login;
// logged-in customers see a "no access" message.
// (The server checks too: hiding a page is not security on its own.)
export default function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, checking } = useAuth();
  const location = useLocation();

  if (checking) return <main><p>Loading...</p></main>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role !== "ADMIN") {
    return (
      <main>
        <h1>No access</h1>
        <p data-testid="no-access">This page is for store admins only.</p>
      </main>
    );
  }
  return children;
}
