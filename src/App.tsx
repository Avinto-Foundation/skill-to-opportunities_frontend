import { Route, Routes } from "react-router-dom";

import ProtectedRoute from "./auth/ProtectedRoute";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import OpeningDetailPage from "./pages/OpeningDetailPage";
import OpeningsPage from "./pages/OpeningsPage";
import ProfilePage from "./pages/ProfilePage";
import RegisterPage from "./pages/RegisterPage";
import MyApplicationsPage from "./pages/MyApplicationsPage";

/** Application routes. */
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/openings" element={<OpeningsPage />} />
        <Route path="/openings/:id" element={<OpeningDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute roles={["candidate"]} />}>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/applications" element={<MyApplicationsPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
