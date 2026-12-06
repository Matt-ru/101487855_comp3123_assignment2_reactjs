import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await login(identifier.trim(), password);
            navigate("/employees", { replace: true });
        } catch (err) {
            if (err.response?.status === 429) {
                setError("Too many attempts. Please try again later.");
            } else {
                setError(
                    err.response?.data?.message ||
                    "Unable to log in. Please try again."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container py-5">
            <div className="row justify-content-center">
                <div className="col-md-6 col-lg-5">
                    <div className="card shadow-sm border-0 p-4">

                        <h2 className="text-center mb-2">
                            Welcome Back
                        </h2>

                        <p className="text-center text-muted mb-4">
                            Employee Management System
                        </p>

                        {error && (
                            <div className="alert alert-danger" role="alert">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label htmlFor="identifier" className="form-label">
                                    Username or Email
                                </label>

                                <input
                                    id="identifier"
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter username or email"
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    autoComplete="username"
                                    required
                                />
                            </div>

                            <div className="mb-4">
                                <label htmlFor="password" className="form-label">
                                    Password
                                </label>

                                <input
                                    id="password"
                                    type="password"
                                    className="form-control"
                                    placeholder="Enter password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="current-password"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary w-100"
                                disabled={loading}
                            >
                                {loading ? "Logging in..." : "Login"}
                            </button>
                        </form>

                        <p className="text-center mt-4 mb-0">
                            Don't have an account?{" "}
                            <Link to="/signup">Sign up</Link>
                        </p>

                    </div>
                </div>
            </div>
        </div>
    );
}