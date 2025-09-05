import axios from "axios";
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Start.css"; // add this line

const Start = () => {
  const navigate = useNavigate();
  axios.defaults.withCredentials = true;

  useEffect(() => {
    axios
      .get("http://localhost:3000/verify")
      .then((result) => {
        if (result.data.Status) {
          localStorage.setItem("valid", "true");
          if (result.data.role === "admin") {
            navigate("/dashboard");
          } else {
            navigate("/employee_detail/" + result.data.id);
          }
        }
      })
      .catch((err) => console.log(err));
  }, []);

  return (
    <div className="d-flex justify-content-center align-items-center start-bg">
      <div className="p-4 p-sm-5 start-card w-100" style={{ maxWidth: 440 }}>
        <div className="text-center">
          <div className="badge rounded-pill text-bg-light px-3 py-2 mb-3 shadow-sm">
            Welcome
          </div>
          <h2 className="fw-bold mb-1">Login As</h2>
          <p className="text-muted mb-4">Choose your role to continue</p>
        </div>

        <div className="d-flex gap-3">
          <button
            type="button"
            className="btn btn-gradient-indigo flex-fill py-3 rounded-4 fw-semibold shadow-sm"
            onClick={() => navigate("/employee_login")}
          >
            Employee
          </button>
          <button
            type="button"
            className="btn btn-gradient-emerald flex-fill py-3 rounded-4 fw-semibold shadow-sm"
            onClick={() => navigate("/adminlogin")}
          >
            Admin
          </button>
        </div>

        <div className="mt-4 small text-center text-secondary">
          Having trouble? <span className="link-primary" role="button">Contact support</span>
        </div>
      </div>
    </div>
  );
};

export default Start;
