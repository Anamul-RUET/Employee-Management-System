import express from "express";
import con from "../utils/db.js";
import jwt from "../utils/jwt.js";
import bcrypt from 'bcrypt'
import nodemailer from 'nodemailer'
import multer from "multer";
import path from "path";

const router = express.Router();

router.post("/adminlogin", (req, res) => {
    const sql = "SELECT * from admin Where email = ?";
    con.query(sql, [req.body.email], (err, result) => {
        if (err) return res.json({ loginStatus: false, Error: "Query error" });
        if (result.length > 0) {
            const admin = result[0];
            // support both hashed and plain passwords during transition
            bcrypt.compare(req.body.password, admin.password, (bcryptErr, match) => {
                if (bcryptErr) return res.json({ loginStatus: false, Error: "Auth error" });
                if (match) {
                    const token = jwt.sign({ role: "admin", email: admin.email, id: admin.id }, "jwt_secret_key", { expiresIn: "1d" });
                    res.cookie('token', token, { httpOnly: true });
                    return res.json({ loginStatus: true, token });
                }
                // fallback: if stored password is plain text and matches, accept and migrate to hashed
                if (admin.password === req.body.password) {
                    // hash and update stored password
                    bcrypt.hash(req.body.password, 10, (hErr, hashed) => {
                        if (!hErr) {
                            con.query('UPDATE admin SET password = ? WHERE id = ?', [hashed, admin.id], () => {});
                        }
                        const token = jwt.sign({ role: "admin", email: admin.email, id: admin.id }, "jwt_secret_key", { expiresIn: "1d" });
                        res.cookie('token', token, { httpOnly: true });
                        return res.json({ loginStatus: true, token });
                    })
                } else {
                    return res.json({ loginStatus: false, Error:"wrong email or password" });
                }
            })
        } else {
                return res.json({ loginStatus: false, Error:"wrong email or password" });
        }
    });
});

// admin change password: accepts { email, oldPassword, newPassword }
router.post('/admin/change_password', (req, res) => {
    const { email, oldPassword, newPassword } = req.body;
    if (!email || !oldPassword || !newPassword) return res.status(400).json({ Status: false, Error: 'Missing fields' });
    con.query('SELECT * FROM admin WHERE email = ?', [email], (err, result) => {
        if (err || result.length === 0) return res.status(400).json({ Status: false, Error: 'User not found' });
        const admin = result[0];
        bcrypt.compare(oldPassword, admin.password, (bErr, match) => {
            if (bErr) return res.status(500).json({ Status: false, Error: 'Auth error' });
            const accept = match || admin.password === oldPassword;
            if (!accept) return res.status(400).json({ Status: false, Error: 'Wrong current password' });
            bcrypt.hash(newPassword, 10, (hErr, hashed) => {
                if (hErr) return res.status(500).json({ Status: false, Error: 'Hashing error' });
                con.query('UPDATE admin SET password = ? WHERE id = ?', [hashed, admin.id], (uErr) => {
                    if (uErr) return res.status(500).json({ Status: false, Error: 'Update failed' });
                    return res.json({ Status: true });
                })
            })
        })
    })
})

// Admin forgot/reset password flow (returns token — replace with email in production)
router.post('/admin/forgot_password', (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ Status: false, Error: 'Missing email' });
    con.query('SELECT id FROM admin WHERE email = ?', [email], (err, result) => {
        if (err || result.length === 0) return res.status(400).json({ Status: false, Error: 'User not found' });
        const adminId = result[0].id;
        // ensure password_resets table exists
        const createSql = `CREATE TABLE IF NOT EXISTS password_resets (id INT AUTO_INCREMENT PRIMARY KEY, user_type VARCHAR(16), user_id INT, token VARCHAR(255), expires_at DATETIME)`;
        con.query(createSql, (cErr) => {
            if (cErr) return res.status(500).json({ Status: false, Error: 'Server error' });
            const token = Math.random().toString(36).slice(2, 12) + Date.now();
            const expires = new Date(Date.now() + 1000 * 60 * 60); // 1 hour
            con.query('INSERT INTO password_resets (user_type,user_id,token,expires_at) VALUES (?,?,?,?)', ['admin', adminId, token, expires], (iErr) => {
                if (iErr) return res.status(500).json({ Status: false, Error: 'Server error' });
                // attempt to send token by email if SMTP is configured via env vars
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
                            // Do NOT return tokens in responses by default. Allow returning token only when
                            // DEV_RETURN_TOKEN=true (explicit dev/testing mode).
                            if (process.env.DEV_RETURN_TOKEN === 'true') {
                                return res.json({ Status: true, token, Warning: 'Email send failed' });
                            }
                            return res.json({ Status: true, Sent: false, Warning: 'Email send failed' });
                        }
                        return res.json({ Status: true, Sent: true });
                    });
                } else {
                    // SMTP not configured  do not return the token by default. If developer explicitly
                    // sets DEV_RETURN_TOKEN=true we will return the token to help with local testing.
                        if (process.env.DEV_RETURN_TOKEN === 'true') {
                            return res.json({ Status: true, token, Warning: 'SMTP not configured' });
                        }
                        return res.json({ Status: true, Sent: false, Warning: 'SMTP not configured' });
                }
            })
        })
    })
})

router.post('/admin/reset_password', (req, res) => {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) return res.status(400).json({ Status: false, Error: 'Missing fields' });
    con.query('SELECT * FROM password_resets WHERE token = ? AND user_type = ?', [token, 'admin'], (err, result) => {
        if (err || result.length === 0) return res.status(400).json({ Status: false, Error: 'Invalid token' });
        const row = result[0];
        if (new Date(row.expires_at) < new Date()) return res.status(400).json({ Status: false, Error: 'Token expired' });
        bcrypt.hash(newPassword, 10, (hErr, hashed) => {
            if (hErr) return res.status(500).json({ Status: false, Error: 'Hash error' });
            con.query('UPDATE admin SET password = ? WHERE id = ?', [hashed, row.user_id], (uErr) => {
                if (uErr) return res.status(500).json({ Status: false, Error: 'Update failed' });
                con.query('DELETE FROM password_resets WHERE id = ?', [row.id], () => {});
                return res.json({ Status: true });
            })
        })
    })
})

router.get('/category', (req, res) => {
    const sql = "SELECT * FROM category";
    con.query(sql, (err, result) => {
        if(err) return res.json({Status: false, Error: "Query Error"})
        return res.json({Status: true, Result: result})
    })
})

router.post('/add_category', (req, res) => {
    const sql = "INSERT INTO category (`name`) VALUES (?)";
    con.query(sql, [req.body.category], (err, result) => {
        if(err) return res.json({Status: false, Error: "Query Error"})
        return res.json({Status: true})
    })
})

// image upload 
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'Public/Images')
    },
    filename: (req, file, cb) => {
        cb(null, file.fieldname + "_" + Date.now() + path.extname(file.originalname))
    }
})
const upload = multer({
    storage: storage
})
// end imag eupload 

router.post('/add_employee',upload.single('image'), (req, res) => {
    const sql = `INSERT INTO employee 
    (name,email,password, address, salary,image, category_id) 
    VALUES (?)`;

    // allow missing image (optional)
    const imageFilename = req.file ? req.file.filename : '';

    bcrypt.hash(req.body.password, 10, (err, hash) => {
        if (err) return res.status(500).json({ Status: false, Error: "Hashing Error" });
        const values = [
            req.body.name,
            req.body.email,
            hash,
            req.body.address,
            req.body.salary,
            imageFilename,
            req.body.category_id,
        ];
        con.query(sql, [values], (err, result) => {
            if (err) return res.status(500).json({ Status: false, Error: err });
            return res.json({ Status: true });
        });
    });
})

// JSON-only endpoint (no file) for testing and API simplicity
router.post('/add_employee_json', (req, res) => {
    const sql = `INSERT INTO employee 
    (name,email,password, address, salary,image, category_id) 
    VALUES (?)`;
    if (!req.body.password) return res.status(400).json({ Status: false, Error: 'Password required' });
    bcrypt.hash(req.body.password, 10, (err, hash) => {
        if (err) return res.status(500).json({ Status: false, Error: 'Hash error' });
        const values = [
            req.body.name || '',
            req.body.email || '',
            hash,
            req.body.address || '',
            req.body.salary || 0,
            req.body.image || '',
            req.body.category_id || null,
        ];
        con.query(sql, [values], (err, result) => {
            if (err) return res.status(500).json({ Status: false, Error: err });
            return res.json({ Status: true, id: result.insertId });
        });
    })
})

router.get('/employee', (req, res) => {
    const sql = "SELECT * FROM employee";
    con.query(sql, (err, result) => {
        if(err) return res.json({Status: false, Error: "Query Error"})
        return res.json({Status: true, Result: result})
    })
})

router.get('/employee/:id', (req, res) => {
    const id = req.params.id;
    const sql = "SELECT * FROM employee WHERE id = ?";
    con.query(sql,[id], (err, result) => {
        if(err) return res.json({Status: false, Error: "Query Error"})
        return res.json({Status: true, Result: result})
    })
})

router.put('/edit_employee/:id', (req, res) => {
    const id = req.params.id;
    const sql = `UPDATE employee 
        set name = ?, email = ?, salary = ?, address = ?, category_id = ? 
        Where id = ?`
    const values = [
        req.body.name,
        req.body.email,
        req.body.salary,
        req.body.address,
        req.body.category_id
    ]
    con.query(sql,[...values, id], (err, result) => {
        if(err) return res.json({Status: false, Error: "Query Error"+err})
        return res.json({Status: true, Result: result})
    })
})

router.delete('/delete_employee/:id', (req, res) => {
    const id = req.params.id;
    const sql = "delete from employee where id = ?"
    con.query(sql,[id], (err, result) => {
        if(err) return res.json({Status: false, Error: "Query Error"+err})
        return res.json({Status: true, Result: result})
    })
})

router.get('/admin_count', (req, res) => {
    const sql = "select count(id) as admin from admin";
    con.query(sql, (err, result) => {
        if(err) return res.json({Status: false, Error: "Query Error"+err})
        return res.json({Status: true, Result: result})
    })
})

router.get('/employee_count', (req, res) => {
    const sql = "select count(id) as employee from employee";
    con.query(sql, (err, result) => {
        if(err) return res.json({Status: false, Error: "Query Error"+err})
        return res.json({Status: true, Result: result})
    })
})

router.get('/salary_count', (req, res) => {
    const sql = "select sum(salary) as salaryOFEmp from employee";
    con.query(sql, (err, result) => {
        if(err) return res.json({Status: false, Error: "Query Error"+err})
        return res.json({Status: true, Result: result})
    })
})

router.get('/admin_records', (req, res) => {
    const sql = "select * from admin"
    con.query(sql, (err, result) => {
        if(err) return res.json({Status: false, Error: "Query Error"+err})
        return res.json({Status: true, Result: result})
    })
})

router.get('/logout', (req, res) => {
    res.clearCookie('token')
    return res.json({Status: true})
})

// update profile for authenticated admin (only name and phone)
router.get('/get_profile', (req, res) => {
    const token = req.cookies && req.cookies.token;
    if (!token) return res.status(401).json({ Status: false, Error: 'Not authenticated' });

    jwt.verify(token, 'jwt_secret_key', (err, decoded) => {
        if (err) return res.status(401).json({ Status: false, Error: 'Wrong Token' });
        const adminId = decoded.id;

        con.query("SELECT id, name, phone, email FROM admin WHERE id = ?", [adminId], (err, result) => {
            if (err) {
                console.error('DB error in get_profile:', err);
                return res.status(500).json({ Status: false, Error: 'Server error' });
            }
            if (result.length === 0) {
                return res.status(404).json({ Status: false, Error: 'Admin not found' });
            }
            return res.json({ Status: true, Data: result[0] });
        });
    });
});

// Get all admins/managers
// Get admin info by id (or just get first admin)




export { router as adminRouter };