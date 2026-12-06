import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
    const { signup } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) {
            setError(
                "Password must contain at least 8 characters, an uppercase letter, a lowercase letter and a number."
            );
            return;
        }

        setLoading(true);

        try {
            await signup(username.trim(), email.trim(), password);
            navigate("/login", { replace: true });
        } catch (err) {
            if (err.response?.status === 429) {
                setError("Too many attempts. Please try again later.");
            } else {
                setError(
                    err.response?.data?.errors?.[0]?.message ||
                    err.response?.data?.message ||
                    "Unable to create account. Please try again."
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
                            Create Account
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
                                <label htmlFor="username" className="form-label">
                                    Username
                                </label>

                                <input
                                    id="username"
                                    type="text"
                                    className="form-control"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Enter username"
                                    autoComplete="username"
                                    minLength={3}
                                    maxLength={30}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="email" className="form-label">
                                    Email
                                </label>

                                <input
                                    id="email"
                                    type="email"
                                    className="form-control"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter email"
                                    autoComplete="email"
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="password" className="form-label">
                                    Password
                                </label>

                                <input
                                    id="password"
                                    type="password"
                                    className="form-control"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter password"
                                    autoComplete="new-password"
                                    minLength={8}
                                    required
                                />

                                <div className="form-text">
                                    At least 8 characters, including uppercase,
                                    lowercase and a number.
                                </div>
                            </div>

                            <div className="mb-4">
                                <label htmlFor="confirmPassword" className="form-label">
                                    Confirm Password
                                </label>

                                <input
                                    id="confirmPassword"
                                    type="password"
                                    className="form-control"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Confirm password"
                                    autoComplete="new-password"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary w-100"
                                disabled={loading}
                            >
                                {loading ? "Creating account..." : "Sign Up"}
                            </button>
                        </form>

                        <p className="text-center mt-4 mb-0">
                            Already have an account?{" "}
                            <Link to="/login">Login</Link>
                        </p>

                    </div>
                </div>
            </div>
        </div>
    );
}