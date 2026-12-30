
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
import EmployerApplicationsPage from "./pages/EmployerApplicationsPage";
import EmployerOpeningsPage from "./pages/EmployerOpeningsPage";
import CVPage from "./pages/CVPage";
import EmployerProfilePage from "./pages/EmployerProfilePage";
import CandidateDirectoryPage from "./pages/CandidateDirectoryPage";
import CandidateDetailPage from "./pages/CandidateDetailPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/openings" element={<OpeningsPage />} />
        <Route path="/openings/:id" element={<OpeningDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Candidate-only pages */}
        <Route element={<ProtectedRoute roles={["candidate"]} />}>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/applications" element={<MyApplicationsPage />} />
          <Route path="/cv" element={<CVPage />} />
        </Route>

        {/* Employer-only pages */}
        <Route element={<ProtectedRoute roles={["employer"]} />}>
          <Route
            path="/employer/openings"
            element={<EmployerOpeningsPage />}
          />
          <Route
            path="/employer/applications"
            element={<EmployerApplicationsPage />}
          />
          <Route path="/employer/profile" element={<EmployerProfilePage />} />
          <Route path="/employer/candidates" element={<CandidateDirectoryPage />} />
          <Route path="/employer/candidates/:id" element={<CandidateDetailPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
