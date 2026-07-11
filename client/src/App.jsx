import { Routes, Route } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProtectedRoute from "@/components/ProtectedRoute";

import Home from "@/pages/Home";
import Explore from "@/pages/Explore";
import Cars from "@/pages/Cars";
import CarDetail from "@/pages/CarDetail";
import Parts from "@/pages/Parts";
import PartDetail from "@/pages/PartDetail";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import SellerProfile from "@/pages/SellerProfile";
import SellerReports from "@/pages/SellerReports";
import ListingForm from "@/pages/ListingForm";
import AdminDashboard from "@/pages/AdminDashboard";
import NotFound from "@/pages/NotFound";

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/cars" element={<Cars />} />
          <Route path="/cars/:id" element={<CarDetail />} />
          <Route path="/parts" element={<Parts />} />
          <Route path="/parts/:id" element={<PartDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Seller area */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute role="seller">
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/profile"
            element={
              <ProtectedRoute role="seller">
                <SellerProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/reports"
            element={
              <ProtectedRoute role="seller">
                <SellerReports />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/new/:type"
            element={
              <ProtectedRoute role="seller">
                <ListingForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/edit/:type/:id"
            element={
              <ProtectedRoute role="seller">
                <ListingForm />
              </ProtectedRoute>
            }
          />

          {/* Admin area */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
