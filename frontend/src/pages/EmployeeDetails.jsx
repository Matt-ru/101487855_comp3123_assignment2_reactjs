import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";

export default function EmployeeDetails() {
    const { id } = useParams();

    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchEmployee = async () => {
            try {
                const response = await api.get(
                    `/api/v1/emp/employees/${id}`
                );

                setEmployee(response.data.employee);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to retrieve employee."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchEmployee();
    }, [id]);

    if (loading) {
        return (
            <div className="container py-5">
                <p>Loading employee details...</p>
            </div>
        );
    }

    if (error || !employee) {
        return (
            <div className="container py-5">
                <div className="alert alert-danger" role="alert">
                    {error || "Employee not found."}
                </div>

                <Link to="/employees" className="btn btn-secondary">
                    Back to Employees
                </Link>
            </div>
        );
    }

    return (
        <main className="container py-5">
            <Link
                to="/employees"
                className="btn btn-outline-secondary mb-4"
            >
                Back to Employees
            </Link>

            <div className="card shadow-sm border-0 p-4">
                <div className="row g-4">
                    <div className="col-md-4 text-center">
                        {employee.profile_picture ? (
                            <img
                                src={`${import.meta.env.VITE_API_URL}${employee.profile_picture}`}
                                alt={`${employee.first_name} ${employee.last_name}`}
                                className="rounded-circle img-fluid"
                                style={{
                                    width: 180,
                                    height: 180,
                                    objectFit: "cover"
                                }}
                            />
                        ) : (
                            <div
                                className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center mx-auto"
                                style={{
                                    width: 180,
                                    height: 180,
                                    fontSize: 48
                                }}
                            >
                                {employee.first_name[0]}
                                {employee.last_name[0]}
                            </div>
                        )}

                        <h3 className="mt-3">
                            {employee.first_name} {employee.last_name}
                        </h3>

                        <p className="text-muted">
                            {employee.position}
                        </p>
                    </div>

                    <div className="col-md-8">
                        <h3 className="mb-4">Employee Details</h3>

                        <table className="table">
                            <tbody>
                                <tr>
                                    <th>First Name</th>
                                    <td>{employee.first_name}</td>
                                </tr>

                                <tr>
                                    <th>Last Name</th>
                                    <td>{employee.last_name}</td>
                                </tr>

                                <tr>
                                    <th>Email</th>
                                    <td>{employee.email}</td>
                                </tr>

                                <tr>
                                    <th>Position</th>
                                    <td>{employee.position}</td>
                                </tr>

                                <tr>
                                    <th>Department</th>
                                    <td>{employee.department}</td>
                                </tr>

                                <tr>
                                    <th>Salary</th>
                                    <td>
                                        {Number(employee.salary).toLocaleString(
                                            "en-CA",
                                            {
                                                style: "currency",
                                                currency: "CAD"
                                            }
                                        )}
                                    </td>
                                </tr>

                                <tr>
                                    <th>Date of Joining</th>
                                    <td>
                                        {new Date(
                                            employee.date_of_joining
                                        ).toLocaleDateString("en-CA", {
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric",
                                            timeZone: "UTC"
                                        })}
                                    </td>
                                </tr>
                            </tbody>
                        </table>

                        <Link
                            to={`/employees/${employee._id}/edit`}
                            className="btn btn-primary"
                        >
                            Edit Employee
                        </Link>
                    </div>
                </div>
            </div>
        </main>
    );
}