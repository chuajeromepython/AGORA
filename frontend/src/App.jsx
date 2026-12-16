import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";

// Auth
import { AuthProvider } from "./auth/AuthContext";
import ProtectedRoute from "./auth/ProtectedRoute";
import { ROLES, ROLE_HOME } from "./auth/roles";

// Shared components
import Navbar from "./components/navbar";
import Footer from "./components/footer";

// Landing pages
import Home from "./Landing Page/Home";
import About from "./Landing Page/About";
import Features from "./Landing Page/Features";
import Content from "./Landing Page/Content";
import Team from "./Landing Page/Team";
import Contact from "./Landing Page/Contact";

// Other pages
import RequestAccess from "./Request Access/RequestAccess";
import Login from "./LoginPage/Login";

// Temporary dashboards (replace with the real pages later)
import RoleDashboard from "./Dashboards/RoleDashboard";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

// Pages that have their own header/footer and should not show the shared ones
const PAGES_WITHOUT_CHROME = ["/request-access", "/login"];
const DASHBOARD_PATHS = Object.values(ROLE_HOME);

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function Layout() {
  const { pathname } = useLocation();
  const hideChrome =
    PAGES_WITHOUT_CHROME.includes(pathname) ||
    DASHBOARD_PATHS.some((p) => pathname.startsWith(p));

  return (
    <>
      <ScrollToTop />
      {!hideChrome && <Navbar />}

      <Routes>
        {/* Public landing pages */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/features" element={<Features />} />
        <Route path="/content" element={<Content />} />
        <Route path="/team" element={<Team />} />
        <Route path="/contact" element={<Contact />} />

        {/* Public access pages */}
        <Route path="/request-access" element={<RequestAccess />} />
        <Route path="/login" element={<Login />} />

        {/* Protected, role-based areas */}
        <Route
          path="/super-admin/*"
          element={
            <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN]}>
              <RoleDashboard title="Super Administrator Dashboard" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/school-admin/*"
          element={
            <ProtectedRoute allowedRoles={[ROLES.SCHOOL_ADMIN]}>
              <RoleDashboard title="School Administrator Dashboard" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/faculty/*"
          element={
            <ProtectedRoute allowedRoles={[ROLES.FACULTY]}>
              <RoleDashboard title="Faculty Dashboard" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/*"
          element={
            <ProtectedRoute allowedRoles={[ROLES.STUDENT]}>
              <RoleDashboard title="Virtual Classroom" />
            </ProtectedRoute>
          }
        />

        {/* Unknown URLs go back to the home page */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!hideChrome && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <BrowserRouter>
        <AuthProvider>
          <Layout />
        </AuthProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  );
}