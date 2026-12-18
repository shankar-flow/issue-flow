import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { IssuesPage } from "./pages/IssuesPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage/>} />
          <Route path="/register" element={<RegisterPage/>} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Navigate to="/issues" replace />} />
              <Route path="/issues" element={<IssuesPage/>} />
              <Route path="/projects" element={<ProjectsPage/>} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/issues" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}