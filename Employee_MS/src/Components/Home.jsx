import axios from "axios";
import React, { useEffect, useState } from "react";

const Home = () => {
  const [adminTotal, setAdminTotal] = useState(0);
  const [employeeTotal, setEmployeeTotal] = useState(0);
  const [salaryTotal, setSalaryTotal] = useState(0);
  const [admins, setAdmins] = useState([]);
  const [requests, setRequests] = useState([]);
  const [comment, setComment] = useState({}); // store comment per request

  useEffect(() => {
    adminCount();
    employeeCount();
    salaryCount();
    AdminRecords();
    fetchRequests();
  }, []);

  const fetchRequests = () => {
    axios
      .get("http://localhost:3000/request")
      .then((res) => {
        if (res.data.Status) setRequests(res.data.Data);
      })
      .catch((err) => console.log(err));
  };

  const handleUpdate = (id, status) => {
    axios
      .put("http://localhost:3000/request/" + id, {
        status,
        admin_comment: comment[id] || "",
      })
      .then((res) => {
        if (res.data.Status) {
          alert("Request updated");
          setComment((prev) => ({ ...prev, [id]: "" }));
          fetchRequests();
        }
      })
      .catch((err) => console.log(err));
  };

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this request?")) return;
    axios
      .delete("http://localhost:3000/request/" + id)
      .then((res) => {
        if (res.data.Status) {
          alert("Request deleted");
          fetchRequests();
        }
      })
      .catch((err) => console.log(err));
  };

  const AdminRecords = () => {
    axios.get("http://localhost:3000/auth/admin_records").then((result) => {
      if (result.data.Status) {
        setAdmins(result.data.Result);
      }
    });
  };

  const adminCount = () => {
    axios.get("http://localhost:3000/auth/admin_count").then((result) => {
      if (result.data.Status) {
        setAdminTotal(result.data.Result[0].admin);
      }
    });
  };

  const employeeCount = () => {
    axios.get("http://localhost:3000/auth/employee_count").then((result) => {
      if (result.data.Status) {
        setEmployeeTotal(result.data.Result[0].employee);
      }
    });
  };

  const salaryCount = () => {
    axios.get("http://localhost:3000/auth/salary_count").then((result) => {
      if (result.data.Status) {
        setSalaryTotal(result.data.Result[0].salaryOFEmp);
      }
    });
  };

  return (
    <div className="container-fluid">
      {/* Top Summary */}
      <div className="p-3 d-flex justify-content-around mt-3">
        <div className="px-3 pt-2 pb-3 border shadow-sm w-25">
          <div className="text-center pb-1">
            <h4>Admin</h4>
          </div>
          <hr />
          <div className="d-flex justify-content-between">
            <h5>Total:</h5>
            <h5>{adminTotal}</h5>
          </div>
        </div>
        <div className="px-3 pt-2 pb-3 border shadow-sm w-25">
          <div className="text-center pb-1">
            <h4>Employee</h4>
          </div>
          <hr />
          <div className="d-flex justify-content-between">
            <h5>Total:</h5>
            <h5>{employeeTotal}</h5>
          </div>
        </div>
        <div className="px-3 pt-2 pb-3 border shadow-sm w-25">
          <div className="text-center pb-1">
            <h4>Salary</h4>
          </div>
          <hr />
          <div className="d-flex justify-content-between">
            <h5>Total:</h5>
            <h5>${salaryTotal}</h5>
          </div>
        </div>
      </div>

      {/* Admin List */}
      <div className="mt-4 px-3 pt-3">
        <h3>List of Admins</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {admins.map((a, i) => (
              <tr key={i}>
                <td>{a.email}</td>
                <td>
                  <button className="btn btn-info btn-sm me-2">Edit</button>
                  <button className="btn btn-warning btn-sm">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Requests Section */}
      <div className="mt-5 px-3 pt-3">
        <h3>Employee Requests</h3>
        {requests.length > 0 ? (
          <table className="table table-bordered align-middle">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Type & Time</th>
                <th>Message</th>
                <th>Status</th>
                <th>Admin Comment</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td>
                    {r.employee_id} - {r.employee_name}
                  </td>
                  <td>
                    {r.type}
                    <br />
                    <small className="text-muted">
                      {new Date(r.created_at).toLocaleString()}
                    </small>
                  </td>
                  <td>{r.message}</td>
                  <td>{r.status}</td>
                  <td>{r.admin_comment || "-"}</td>
                  <td>
                    {r.status === "pending" ? (
                      <>
                        <input
                          type="text"
                          className="form-control mb-2"
                          placeholder="Write comment"
                          value={comment[r.id] || ""}
                          onChange={(e) =>
                            setComment((prev) => ({
                              ...prev,
                              [r.id]: e.target.value,
                            }))
                          }
                        />
                        <button
                          className="btn btn-success btn-sm me-2"
                          onClick={() => handleUpdate(r.id, "accepted")}
                        >
                          Accept
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleUpdate(r.id, "rejected")}
                        >
                          Reject
                        </button>
                      </>
                    ) : (
                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleDelete(r.id)}
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No requests found.</p>
        )}
      </div>
    </div>
  );
};

export default Home;
