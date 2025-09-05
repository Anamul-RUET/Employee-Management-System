import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

axios.defaults.withCredentials = true;

const Profile = () => {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    axios.get("http://localhost:3000/auth/get_profile")
      .then(res => {
        if (res.data.Status) {
          setProfile(res.data.Data);
        }
      })
      .catch(err => {
        console.error("Error fetching profile:", err);
      });
  }, []);

  if (!profile) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2 text-muted">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="row justify-content-center">
        <div className="col-md-8">
          {/* Profile Card */}
          <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
            <div className="card-body text-center p-5">
              
              {/* Avatar */}
              <div className="mb-3">
                <i className="bi bi-person-circle text-primary" style={{ fontSize: "100px" }}></i>
              </div>

              {/* Name & Role */}
              <h4 className="fw-bold mb-1">{profile.name}</h4>
              <p className="text-muted small mb-4">{profile.role || "Administrator"}</p>

              {/* Info Grid */}
              <div className="row g-3 text-start mb-4">
                <div className="col-sm-6">
                  <div className="p-3 bg-light rounded">
                    <strong>Email</strong>
                    <p className="text-muted mb-0">{profile.email}</p>
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="p-3 bg-light rounded">
                    <strong>Phone</strong>
                    <p className="text-muted mb-0">{profile.phone || "Not set"}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="d-flex justify-content-center gap-2">
                <Link to="/dashboard/edit-profile" className="btn btn-outline-primary btn-sm">
                  <i className="bi bi-pencil me-1"></i> Edit Profile
                </Link>
                <Link to="/dashboard/change-password" className="btn btn-primary btn-sm">
                  <i className="bi bi-lock me-1"></i> Change Password
                </Link>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
