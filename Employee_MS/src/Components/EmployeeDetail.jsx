import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const EmployeeDetail = () => {
  const [employee, setEmployee] = useState({});
  const [requests, setRequests] = useState([]);
  const [type, setType] = useState("early_leave");
  const [message, setMessage] = useState("");
  const { id } = useParams();
  const navigate = useNavigate();

  // ✅ Static admin info
  const admin = {
    name: "Md. Anamul Haque",
    email: "mdanamulhaqe2084@gmail.com",
    phone: "01763488356",
  };

  useEffect(() => {
    // Fetch employee detail
    axios
      .get("http://localhost:3000/employee/detail/" + id)
      .then((res) => setEmployee(res.data[0] || {}))
      .catch((err) => console.log(err));

    // Fetch employee requests
    fetchRequests();
  }, [id]);

  const fetchRequests = () => {
    axios
      .get(`http://localhost:3000/request/employee/${id}`)
      .then((res) => {
        if (res.data.Status) setRequests(res.data.Data);
      })
      .catch((err) => console.log(err));
  };

  const handleLogout = () => {
    axios.get("http://localhost:3000/employee/logout").then((res) => {
      if (res.data.Status) {
        localStorage.removeItem("valid");
        navigate("/");
      }
    });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    axios
      .post("http://localhost:3000/request", {
        employee_id: id,
        type,
        message,
      })
      .then((res) => {
        if (res.data.Status) {
          alert("Request sent successfully!");
          setMessage("");
          fetchRequests(); // refresh requests
        } else {
          alert("Error: " + res.data.Error);
        }
      })
      .catch((err) => console.log(err));
  };

  return (
    <div className="d-flex vh-100 bg-light">
      {/* Sidebar */}
      <div
        className="bg-dark text-white p-3 d-flex flex-column"
        style={{ width: "250px" }}
      >
        <h4 className="text-center mb-4">Dashboard</h4>
        <ul className="nav flex-column">
          <li className="nav-item mb-2">
            <a className="nav-link text-white" href="#employee">
              Employee Detail
            </a>
          </li>
          <li className="nav-item mb-2">
            <a className="nav-link text-white" href="#admin">
              Admin Info
            </a>
          </li>
          <li className="nav-item mb-2">
            <a className="nav-link text-white" href="#requests">
              My Requests
            </a>
          </li>
          <li className="nav-item mb-2">
            <a className="nav-link text-white" href="#message">
              New Request
            </a>
          </li>
          <li className="nav-item mt-auto">
            <button className="btn btn-danger w-100" onClick={handleLogout}>
              Logout
            </button>
          </li>
        </ul>
      </div>

      {/* Main Content */}
      <div className="flex-grow-1 p-4 overflow-auto">
        {/* Header */}
        <div className="shadow p-3 mb-4 bg-white rounded">
          <h3 className="mb-0">Employee Management System</h3>
        </div>

        {/* Employee Detail */}
        <section id="employee" className="mb-4">
          <div className="card p-3 shadow-sm">
            <h5 className="mb-3">Employee Detail</h5>
            <div className="d-flex align-items-center">
              <img
                src={`http://localhost:3000/Images/${employee.image}`}
                alt="Employee"
                className="rounded-circle me-3"
                style={{ width: 120, height: 120, objectFit: "cover" }}
              />
              <div>
                <h4>{employee.name}</h4>
                <p className="mb-1 text-muted">{employee.email}</p>
                <p className="mb-1">Salary: ${employee.salary}</p>
                <p className="mb-0">
                  <strong>Address:</strong> {employee.address}
                </p>
                <p className="mb-0">
                  <strong>Category:</strong> {employee.cat_name}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Admin Info */}
        <section id="admin" className="mb-4">
          <div className="card p-3 shadow-sm">
            <h5 className="mb-3">Admin Information</h5>
            <p>
              <strong>Name:</strong> {admin.name}
            </p>
            <p>
              <strong>Email:</strong> {admin.email}
            </p>
            <p>
              <strong>Phone:</strong> {admin.phone}
            </p>
          </div>
        </section>

        {/* Requests List */}
        <section id="requests" className="mb-4">
          <div className="card p-3 shadow-sm">
            <h5 className="mb-3">My Requests</h5>
            {requests.length > 0 ? (
              <table className="table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Message</th>
                    <th>Status</th>
                    <th>Admin Comment</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((r) => (
                    <tr key={r.id}>
                      <td>{r.type}</td>
                      <td>{r.message}</td>
                      <td>
                        <span
                          className={
                            r.status === "pending"
                              ? "badge bg-warning"
                              : r.status === "accepted"
                              ? "badge bg-success"
                              : "badge bg-danger"
                          }
                        >
                          {r.status}
                        </span>
                      </td>
                      <td>{r.admin_comment || "-"}</td>
                      <td>{new Date(r.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No requests yet.</p>
            )}
          </div>
        </section>

        {/* New Request */}
        <section id="message">
          <div className="card p-3 shadow-sm">
            <h5 className="mb-3">New Request</h5>
            <form onSubmit={handleSendMessage}>
              <select
                className="form-select mb-2"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="early_leave">Early Leave</option>
                <option value="day_off">Day Off</option>
                <option value="work_from_home">Work From Home</option>
                <option value="other">Other</option>
              </select>
              <textarea
                className="form-control mb-2"
                rows="4"
                placeholder="Describe your request..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <button className="btn btn-primary">Send Request</button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
};

export default EmployeeDetail;
