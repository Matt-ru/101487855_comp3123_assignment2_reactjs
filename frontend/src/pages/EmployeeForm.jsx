import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";

export default function EmployeeForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditing = Boolean(id);

    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        email: "",
        position: "",
        department: "",
        salary: "",
        date_of_joining: ""
    });

    const [picture, setPicture] = useState(null);
    const [preview, setPreview] = useState("");
    const [existingPicture, setExistingPicture] = useState("");
    const [error, setError] = useState("");
    const [fileError, setFileError] = useState("");
    const [loading, setLoading] = useState(isEditing);
    const [saving, setSaving] = useState(false);
    const [loadFailed, setLoadFailed] = useState(false);

    useEffect(() => {
        if (!id) return;

        const fetchEmployee = async () => {
            try {
                const response = await api.get(
                    `/api/v1/emp/employees/${id}`
                );

                const employee = response.data.employee;

                setForm({
                    first_name: employee.first_name,
                    last_name: employee.last_name,
                    email: employee.email,
                    position: employee.position,
                    department: employee.department,
                    salary: employee.salary,
                    date_of_joining:
                        employee.date_of_joining.split("T")[0]
                });

                if (employee.profile_picture) {
                    setExistingPicture(
                        `${import.meta.env.VITE_API_URL}${employee.profile_picture}`
                    );
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to retrieve employee."
                );
                setLoadFailed(true);
            } finally {
                setLoading(false);
            }
        };

        fetchEmployee();
    }, [id]);

    useEffect(() => {
        return () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handlePicture = (e) => {
        const file = e.target.files[0];

        setFileError("");
        setPicture(null);
        setPreview("");

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setFileError("Only JPEG, PNG and WebP images are allowed.");
            e.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setFileError("Profile picture must not exceed 2 MB.");
            e.target.value = "";
            return;
        }

        setPicture(file);
        setPreview(URL.createObjectURL(file));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (fileError) return;

        const textFields = [
            "first_name",
            "last_name",
            "email",
            "position",
            "department"
        ];

        if (textFields.some((field) => !form[field].trim())) {
            setError("Please complete all required fields.");
            return;
        }

        if (Number(form.salary) <= 0) {
            setError("Salary must be greater than zero.");
            return;
        }

        setSaving(true);

        try {
            const formData = new FormData();

            Object.entries(form).forEach(([key, value]) => {
                formData.append(key, String(value).trim());
            });

            if (picture) {
                formData.append("profile_picture", picture);
            }

            if (isEditing) {
                await api.put(
                    `/api/v1/emp/employees/${id}`,
                    formData
                );
            } else {
                await api.post(
                    "/api/v1/emp/employees",
                    formData
                );
            }

            navigate("/employees");
        } catch (err) {
            setError(
                err.response?.data?.errors?.[0]?.message ||
                err.response?.data?.message ||
                "Unable to save employee."
            );
        } finally {
            setSaving(false);
        }
    };

    const fields = [
        {
            name: "first_name",
            label: "First Name",
            type: "text",
            maxLength: 50
        },
        {
            name: "last_name",
            label: "Last Name",
            type: "text",
            maxLength: 50
        },
        {
            name: "email",
            label: "Email",
            type: "email"
        },
        {
            name: "position",
            label: "Position",
            type: "text",
            maxLength: 100
        },
        {
            name: "department",
            label: "Department",
            type: "text",
            maxLength: 100
        },
        {
            name: "salary",
            label: "Salary (CAD)",
            type: "number",
            min: "0.01",
            step: "0.01"
        },
        {
            name: "date_of_joining",
            label: "Date of Joining",
            type: "date"
        }
    ];

    if (loading) {
        return (
            <div className="container py-5">
                Loading employee...
            </div>
        );
    }

    if (loadFailed) {
        return (
            <div className="container py-5">
                <div className="alert alert-danger" role="alert">
                    {error}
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
                <h2 className="mb-2">
                    {isEditing ? "Edit Employee" : "Add Employee"}
                </h2>

                <p className="text-muted mb-4">
                    Enter the employee's information below.
                </p>

                {error && (
                    <div className="alert alert-danger" role="alert">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="row g-3">
                        {fields.map((field) => (
                            <div
                                className="col-md-6"
                                key={field.name}
                            >
                                <label
                                    htmlFor={field.name}
                                    className="form-label"
                                >
                                    {field.label}
                                </label>

                                <input
                                    id={field.name}
                                    name={field.name}
                                    type={field.type}
                                    className="form-control"
                                    value={form[field.name]}
                                    onChange={handleChange}
                                    maxLength={field.maxLength}
                                    min={field.min}
                                    step={field.step}
                                    required
                                />
                            </div>
                        ))}
                    </div>

                    <div className="mt-4 mb-4">
                        <label
                            htmlFor="profile_picture"
                            className="form-label"
                        >
                            Profile Picture (Optional)
                        </label>

                        <input
                            id="profile_picture"
                            type="file"
                            className="form-control"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handlePicture}
                        />

                        <div className="form-text">
                            JPEG, PNG or WebP. Maximum size: 2 MB.
                        </div>

                        {fileError && (
                            <div className="text-danger mt-2" role="alert">
                                {fileError}
                            </div>
                        )}

                        {(preview || existingPicture) && (
                            <img
                                src={preview || existingPicture}
                                alt="Profile picture preview"
                                className="rounded mt-3"
                                style={{
                                    width: 120,
                                    height: 120,
                                    objectFit: "cover"
                                }}
                            />
                        )}
                    </div>

                    <div className="d-flex gap-2">
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={saving || Boolean(fileError)}
                        >
                            {saving
                                ? "Saving..."
                                : isEditing
                                ? "Save Changes"
                                : "Add Employee"}
                        </button>

                        <Link
                            to="/employees"
                            className="btn btn-outline-secondary"
                        >
                            Cancel
                        </Link>
                    </div>
                </form>
            </div>
        </main>
    );
}