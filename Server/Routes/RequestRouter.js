import express from "express";
import con from "../utils/db.js";

const router = express.Router();

// Employee sends request
router.post("/", (req, res) => {
  const { employee_id, type, message } = req.body;
  if (!employee_id || !type || !message) {
    return res.status(400).json({ Status: false, Error: "Missing fields" });
  }
  const sql = "INSERT INTO requests (employee_id, type, message) VALUES (?,?,?)";
  con.query(sql, [employee_id, type, message], (err, result) => {
    if (err) return res.status(500).json({ Status: false, Error: "DB error" });
    return res.json({ Status: true, RequestId: result.insertId });
  });
});

// Admin views all requests
// Get all requests with employee name
router.get("/", (req, res) => {
  const sql = `
    SELECT r.id, r.employee_id, e.name AS employee_name, r.type, r.message, 
           r.status, r.admin_comment, r.created_at
    FROM requests r
    JOIN employee e ON r.employee_id = e.id
    ORDER BY r.created_at DESC
  `;
  con.query(sql, (err, result) => {
    if (err) return res.json({ Status: false, Error: err });
    return res.json({ Status: true, Data: result });
  });
});


// Admin updates request (accept/reject with comment)
router.put("/:id", (req, res) => {
  const { status, admin_comment } = req.body;
  if (!status) return res.status(400).json({ Status: false, Error: "Missing status" });

  const sql = "UPDATE requests SET status=?, admin_comment=? WHERE id=?";
  con.query(sql, [status, admin_comment || null, req.params.id], (err) => {
    if (err) return res.status(500).json({ Status: false, Error: "DB error" });
    return res.json({ Status: true });
  });
});

// Employee views their own requests
router.get("/employee/:id", (req, res) => {
  const sql = "SELECT * FROM requests WHERE employee_id=? ORDER BY created_at DESC";
  con.query(sql, [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ Status: false, Error: "DB error" });
    return res.json({ Status: true, Data: result });
  });
});

router.delete("/:id", (req, res) => {
  const sql = "DELETE FROM requests WHERE id=?";
  con.query(sql, [req.params.id], (err, result) => {
    if (err) return res.json({ Status: false, Error: err });
    return res.json({ Status: true, Message: "Request deleted" });
  });
});
export { router as RequestRouter };
