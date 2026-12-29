import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import RoleProtectedRoute from "./components/RoleProtectedRoute";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Events from "./pages/Events";
import EventDetails from "./pages/EventDetails";
import BookingSummaryPage from "./pages/BookingSummaryPage";
import AttendeeDashboard from "./pages/AttendeeDashboard";
import AdminDashboard from "./pages/AdminDashboard";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyOTP from "./pages/VerifyOTP";
import ResetPassword from "./pages/ResetPassword";
import OrganizerDashboard from "./pages/OrganizerDashboard";

function ScrollToSection() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const sectionId = location.hash.substring(1);

      requestAnimationFrame(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      });
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  return null;
}

function App() {
  const location = useLocation();

  const hideNavbar =
    location.pathname === "/booking-summary" ||
    location.pathname === "/attendee-dashboard" ||
    location.pathname === "/admin-dashboard" ||
    location.pathname === "/organizer-dashboard" ||
    location.pathname === "/login" ||
    location.pathname === "/register" ||
    location.pathname === "/forgot-password";

  return (
    <>
      <ScrollToSection />

      {!hideNavbar && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/events" element={<Events />} />

        <Route path="/events/:id" element={<EventDetails />} />

        <Route
          path="/booking-summary"
          element={<BookingSummaryPage />}
        />

        <Route
          path="/attendee-dashboard"
          element={
            <RoleProtectedRoute allowedRole="attendee">
              <AttendeeDashboard />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/admin-dashboard"
          element={
            <RoleProtectedRoute allowedRole="admin">
              <AdminDashboard />
            </RoleProtectedRoute>
          }
        />
        <Route
  path="/organizer-dashboard"
  element={
    <RoleProtectedRoute allowedRole="organizer">
      <OrganizerDashboard />
    </RoleProtectedRoute>
  }
/>

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route path="/verify-otp" element={<VerifyOTP />} />

        <Route path="/reset-password" element={<ResetPassword />} />

      </Routes>
    </>
  );
}

export default App;