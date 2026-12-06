import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Employees from "./pages/Employees";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import EmployeeDetails from "./pages/EmployeeDetails";
import EmployeeForm from "./pages/EmployeeForm";

export default function App() {
    const { isAuthenticated } = useAuth();

    return (
        <Routes>
            <Route
                path="/"
                element={<Navigate to="/employees" replace />}
            />

            <Route
                path="/login"
                element={
                    isAuthenticated
                        ? <Navigate to="/employees" replace />
                        : <Login />
                }
            />

            <Route
                path="/signup"
                element={
                    isAuthenticated
                        ? <Navigate to="/employees" replace />
                        : <Signup />
                }
            />

            <Route
                path="/employees"
                element={
                    <ProtectedRoute>
                        <Employees />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/employees/:id"
                element={
                    <ProtectedRoute>
                        <EmployeeDetails />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/employees/add"
                element={
                    <ProtectedRoute>
                        <EmployeeForm key="add" />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/employees/:id/edit"
                element={
                    <ProtectedRoute>
                        <EmployeeForm key="edit" />
                    </ProtectedRoute>
                }
            />

            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />
        </Routes>
    );
}