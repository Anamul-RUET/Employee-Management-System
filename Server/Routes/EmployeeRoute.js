import express from 'express'
import con from "../utils/db.js";
import jwt from "../utils/jwt.js";
import bcrypt from 'bcrypt'
import nodemailer from 'nodemailer'

const router = express.Router()

router.post("/employee_login", (req, res) => {
    const sql = "SELECT * from employee Where email = ?";
    con.query(sql, [req.body.email], (err, result) => {
      if (err) return res.json({ loginStatus: false, Error: "Query error" });
      if (result.length > 0) {
        bcrypt.compare(req.body.password, result[0].password, (err, response) => {
            if (err) return res.json({ loginStatus: false, Error: "Wrong Password" });
            if(response) {
                const email = result[0].email;
                const token = jwt.sign(
                    { role: "employee", email: email, id: result[0].id },
                    "jwt_secret_key",
                    { expiresIn: "1d" }
                );
                res.cookie('token', token)
                return res.json({ loginStatus: true, id: result[0].id });
            }
        })
        
      } else {
          return res.json({ loginStatus: false, Error:"wrong email or password" });
      }
    });
  });

  router.get('/detail/:id', (req, res) => {
    const id = req.params.id;
    const sql = "SELECT e.id,e.name,e.email,e.salary,e.address,e.image,category.name as cat_name FROM employee e  join category on e.category_id=category.id  where e.id = ?"
    con.query(sql, [id], (err, result) => {
        if(err) return res.json({Status: false});
        return res.json(result)
    })
  })

  router.get('/logout', (req, res) => {
    res.clearCookie('token')
    return res.json({Status: true})
  })

// change password: { email, oldPassword, newPassword }
router.post('/change_password', (req, res) => {
  const { email, oldPassword, newPassword } = req.body;
  if (!email || !oldPassword || !newPassword) return res.status(400).json({ Status: false, Error: 'Missing fields' });
  con.query('SELECT * FROM employee WHERE email = ?', [email], (err, result) => {
    if (err || result.length === 0) return res.status(400).json({ Status: false, Error: 'User not found' });
    const emp = result[0];
    bcrypt.compare(oldPassword, emp.password, (bErr, match) => {
      if (bErr) return res.status(500).json({ Status: false, Error: 'Auth error' });
      const accept = match || emp.password === oldPassword;
      if (!accept) return res.status(400).json({ Status: false, Error: 'Wrong current password' });
      bcrypt.hash(newPassword, 10, (hErr, hashed) => {
        if (hErr) return res.status(500).json({ Status: false, Error: 'Hashing error' });
        con.query('UPDATE employee SET password = ? WHERE id = ?', [hashed, emp.id], (uErr) => {
          if (uErr) return res.status(500).json({ Status: false, Error: 'Update failed' });
          return res.json({ Status: true });
        })
      })
    })
  })
})

// forgot/reset password (returns token for now)
router.post('/forgot_password', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ Status: false, Error: 'Missing email' });
  con.query('SELECT id FROM employee WHERE email = ?', [email], (err, result) => {
    if (err || result.length === 0) return res.status(400).json({ Status: false, Error: 'User not found' });
    const empId = result[0].id;
    const createSql = `CREATE TABLE IF NOT EXISTS password_resets (id INT AUTO_INCREMENT PRIMARY KEY, user_type VARCHAR(16), user_id INT, token VARCHAR(255), expires_at DATETIME)`;
    con.query(createSql, (cErr) => {
      if (cErr) return res.status(500).json({ Status: false, Error: 'Server error' });
      const token = Math.random().toString(36).slice(2, 12) + Date.now();
      const expires = new Date(Date.now() + 1000 * 60 * 60);
      con.query('INSERT INTO password_resets (user_type,user_id,token,expires_at) VALUES (?,?,?,?)', ['employee', empId, token, expires], (iErr) => {
        if (iErr) return res.status(500).json({ Status: false, Error: 'Server error' });
        const smtpHost = process.env.SMTP_HOST;
        const smtpPort = process.env.SMTP_PORT;
        const smtpUser = process.env.SMTP_USER;
        const smtpPass = process.env.SMTP_PASS;
        const fromEmail = process.env.FROM_EMAIL || 'no-reply@example.com';
        if (smtpHost && smtpPort && smtpUser && smtpPass) {
          const transporter = nodemailer.createTransport({
            host: smtpHost,
            port: Number(smtpPort),
            secure: Number(smtpPort) === 465,
            auth: { user: smtpUser, pass: smtpPass }
          });
          const mailOptions = {
            from: fromEmail,
            to: email,
            subject: 'Password reset token',
            text: `Use this token to reset your password: ${token}`,
            html: `<p>Use this token to reset your password:</p><pre>${token}</pre>`
          };
          transporter.sendMail(mailOptions, (mailErr) => {
            if (mailErr) {
              console.error('Reset email send error:', mailErr);
              if (process.env.DEV_RETURN_TOKEN === 'true') {
                return res.json({ Status: true, token, Warning: 'Email send failed' });
              }
              return res.json({ Status: true, Sent: false, Warning: 'Email send failed' });
            }
            return res.json({ Status: true, Sent: true });
          });
        } else {
          if (process.env.DEV_RETURN_TOKEN === 'true') {
            return res.json({ Status: true, token, Warning: 'SMTP not configured' });
          }
          return res.json({ Status: true, Sent: false, Warning: 'SMTP not configured' });
        }
      })
    })
  })
})

router.post('/reset_password', (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) return res.status(400).json({ Status: false, Error: 'Missing fields' });
  con.query('SELECT * FROM password_resets WHERE token = ? AND user_type = ?', [token, 'employee'], (err, result) => {
    if (err || result.length === 0) return res.status(400).json({ Status: false, Error: 'Invalid token' });
    const row = result[0];
    if (new Date(row.expires_at) < new Date()) return res.status(400).json({ Status: false, Error: 'Token expired' });
    bcrypt.hash(newPassword, 10, (hErr, hashed) => {
      if (hErr) return res.status(500).json({ Status: false, Error: 'Hash error' });
      con.query('UPDATE employee SET password = ? WHERE id = ?', [hashed, row.user_id], (uErr) => {
        if (uErr) return res.status(500).json({ Status: false, Error: 'Update failed' });
        con.query('DELETE FROM password_resets WHERE id = ?', [row.id], () => {});
        return res.json({ Status: true });
      })
    })
  })
})

// Assuming you have Express and MySQL connection 'con' set up
router.get('/admin/profile', (req, res) => {
    // You might want to get the logged-in admin ID from session or token
    const adminId = req.session?.adminId; // or from JWT if you use tokens

    if (!adminId) {
        return res.status(401).json({ Status: false, message: 'Not logged in' });
    }

    const sql = 'SELECT * FROM admin WHERE id = ?';
    con.query(sql, [adminId], (err, result) => {
        if (err) return res.status(500).json({ Status: false, message: 'Database error' });
        if (result.length === 0) return res.status(404).json({ Status: false, message: 'Admin not found' });

        return res.json(result[0]); // send the admin object
    });
});


  export {router as EmployeeRouter}