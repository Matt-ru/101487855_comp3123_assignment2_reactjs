import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

export default function Employees() {
    const { user, logout } = useAuth();

    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [department, setDepartment] = useState("");
    const [position, setPosition] = useState("");

    const fetchEmployees = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/api/v1/emp/employees");
            setEmployees(response.data.employees);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to retrieve employees."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;

        const loadEmployees = async () => {
            try {
                const response = await api.get("/api/v1/emp/employees");

                if (active) {
                    setEmployees(response.data.employees);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to retrieve employees."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadEmployees();

        return () => {
            active = false;
        };
    }, []);

    const searchEmployees = async (e) => {
        e.preventDefault();
        setError("");

        const params = {};

        if (department.trim()) {
            params.department = department.trim();
        }

        if (position.trim()) {
            params.position = position.trim();
        }

        if (Object.keys(params).length === 0) {
            fetchEmployees();
            return;
        }

        setLoading(true);

        try {
            const response = await api.get(
                "/api/v1/emp/employees/search",
                { params }
            );

            setEmployees(response.data.employees);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to search employees."
            );
        } finally {
            setLoading(false);
        }
    };

    const clearSearch = () => {
        setDepartment("");
        setPosition("");
        fetchEmployees();
    };

    const deleteEmployee = async (id) => {
        if (!window.confirm("Are you sure you want to delete this employee?")) {
            return;
        }

        setError("");

        try {
            await api.delete("/api/v1/emp/employees", {
                params: { eid: id }
            });

            setEmployees((previous) =>
                previous.filter((employee) => employee._id !== id)
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete employee."
            );
        }
    };

    return (
        <>
            <nav className="navbar navbar-dark bg-dark">
                <div className="container">
                    <span className="navbar-brand">
                        Employee Management System
                    </span>

                    <div className="d-flex align-items-center gap-3">
                        <span className="text-white">
                            {user?.username}
                        </span>

                        <button
                            className="btn btn-outline-light btn-sm"
                            onClick={logout}
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </nav>

            <main className="container py-5">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                    <div>
                        <h2>Employees</h2>
                        <p className="text-muted mb-0">
                            View and manage your employees.
                        </p>
                    </div>

                    <Link
                        to="/employees/add"
                        className="btn btn-primary"
                    >
                        + Add Employee
                    </Link>
                </div>

                {error && (
                    <div className="alert alert-danger" role="alert">
                        {error}
                    </div>
                )}

                <div className="card shadow-sm border-0 p-3 mb-4">
                    <h5 className="mb-3">Search Employees</h5>

                    <form onSubmit={searchEmployees}>
                        <div className="row g-3 align-items-end">
                            <div className="col-md">
                                <label
                                    htmlFor="searchDepartment"
                                    className="form-label"
                                >
                                    Department
                                </label>

                                <input
                                    id="searchDepartment"
                                    type="text"
                                    className="form-control"
                                    placeholder="e.g. Engineering"
                                    value={department}
                                    onChange={(e) => setDepartment(e.target.value)}
                                    maxLength={100}
                                />
                            </div>

                            <div className="col-md">
                                <label
                                    htmlFor="searchPosition"
                                    className="form-label"
                                >
                                    Position
                                </label>

                                <input
                                    id="searchPosition"
                                    type="text"
                                    className="form-control"
                                    placeholder="e.g. Developer"
                                    value={position}
                                    onChange={(e) => setPosition(e.target.value)}
                                    maxLength={100}
                                />
                            </div>

                            <div className="col-md-auto d-flex gap-2">
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={loading}
                                >
                                    Search
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={clearSearch}
                                    disabled={loading}
                                >
                                    Clear
                                </button>
                            </div>
                        </div>
                    </form>
                </div>

                <div className="card shadow-sm border-0 p-3">
                    {loading ? (
                        <p className="text-center py-4">
                            Loading employees...
                        </p>
                    ) : employees.length === 0 ? (
                        <p className="text-center text-muted py-4">
                            No employees found.
                        </p>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>Photo</th>
                                        <th>Name</th>
                                        <th>Position</th>
                                        <th>Department</th>
                                        <th>Salary</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {employees.map((employee) => (
                                        <tr key={employee._id}>
                                            <td>
                                                {employee.profile_picture ? (
                                                    <img
                                                        src={`${import.meta.env.VITE_API_URL}${employee.profile_picture}`}
                                                        alt={`${employee.first_name} ${employee.last_name}`}
                                                        width="48"
                                                        height="48"
                                                        className="rounded-circle"
                                                        style={{ objectFit: "cover" }}
                                                    />
                                                ) : (
                                                    <div
                                                        className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center"
                                                        style={{
                                                            width: 48,
                                                            height: 48
                                                        }}
                                                    >
                                                        {employee.first_name[0]}
                                                        {employee.last_name[0]}
                                                    </div>
                                                )}
                                            </td>

                                            <td>
                                                {employee.first_name}{" "}
                                                {employee.last_name}
                                            </td>

                                            <td>{employee.position}</td>
                                            <td>{employee.department}</td>

                                            <td>
                                                {Number(employee.salary).toLocaleString(
                                                    "en-CA",
                                                    {
                                                        style: "currency",
                                                        currency: "CAD"
                                                    }
                                                )}
                                            </td>

                                            <td>
                                                <div className="d-flex gap-2 flex-wrap">
                                                    <Link
                                                        to={`/employees/${employee._id}`}
                                                        className="btn btn-outline-primary btn-sm"
                                                    >
                                                        View
                                                    </Link>

                                                    <Link
                                                        to={`/employees/${employee._id}/edit`}
                                                        className="btn btn-outline-secondary btn-sm"
                                                    >
                                                        Edit
                                                    </Link>

                                                    <button
                                                        className="btn btn-outline-danger btn-sm"
                                                        onClick={() =>
                                                            deleteEmployee(employee._id)
                                                        }
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}