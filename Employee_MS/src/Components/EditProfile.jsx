import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const EditProfile = () => {
  const navigate = useNavigate();

  // form state; email will be loaded from server and kept read-only
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "Administrator",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // load current admin profile - adjust URL if your backend differs
    axios
      .get("http://localhost:3000/verify", { withCredentials: true })
      .then((res) => {
        const data = res.data || {};
        // server may wrap profile; try to read common fields
        setFormData((f) => ({
          ...f,
          name: data.name || data.fullName || f.name,
          email: data.email || f.email,
          phone: data.phone || f.phone,
          role: data.role || f.role,
        }));
      })
      .catch((err) => {
        console.error("Failed to load profile:", err);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    // do not allow changing email locally
    if (name === "email") return;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Only send updatable fields (do NOT send email)
    const payload = { name: formData.name, phone: formData.phone };
    setSaving(true);
    axios
      .post("http://localhost:3000/auth/update_profile", payload, { withCredentials: true })
      .then((res) => {
        if (res.data && (res.data.success || res.data.Status)) {
          alert("Profile updated successfully!");
          navigate("/dashboard/profile");
        } else {
          alert(res.data?.message || res.data?.Error || "Failed to update profile");
        }
      })
      .catch((err) => {
        console.error(err);
        alert(err.response?.data?.message || err.response?.data?.Error || "Something went wrong");
      })
      .finally(() => setSaving(false));
  };

  if (loading) {
    return (
      <div className="container py-4">
        <div className="text-center">Loading profile…</div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="row justify-content-center">
        <div className="col-md-8">
          {/* Profile Edit Card */}
          <div className="card shadow border-0 rounded-3">
            <div className="card-body p-4">
              <h4 className="fw-bold mb-4">Edit Profile</h4>

              <form onSubmit={handleSubmit}>
                {/* Name */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Email */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    name="email"
                    value={formData.email}
                    readOnly
                    placeholder="(will be loaded from admin record)"
                  />
                  <div className="form-text">Email is loaded from the admin database and cannot be changed here.</div>
                </div>

                {/* Phone */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">Phone</label>
                  <input
                    type="text"
                    className="form-control"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>

                {/* Role (readonly for Admin) */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">Role</label>
                  <input
                    type="text"
                    className="form-control"
                    name="role"
                    value={formData.role}
                    readOnly
                  />
                </div>

                {/* Action Buttons */}
                <div className="d-flex justify-content-between">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => navigate("/dashboard/profile")}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
