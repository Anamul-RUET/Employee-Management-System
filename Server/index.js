import express from "express";
import cors from 'cors'
import { adminRouter } from "./Routes/AdminRoute.js";
import { EmployeeRouter } from "./Routes/EmployeeRoute.js";
import { RequestRouter } from "./Routes/RequestRouter.js";
import Jwt from "./utils/jwt.js";
import cookieParser from "cookie-parser";
import con from "./utils/db.js";

const app = express() 
// allow dev frontend running on any localhost port and handle credentials
app.use(cors({
    origin: function(origin, callback) {
        // allow requests with no origin (like curl or server-to-server)
        if (!origin) return callback(null, true);
        // allow any localhost origin used by Vite/dev servers (5173, 5174, 5175, etc.)
        try {
            if (origin.startsWith('http://localhost')) return callback(null, true);
        } catch (e) {
            // fallthrough to deny
        }
        return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use(express.json())
app.use(cookieParser())
app.use('/auth', adminRouter)
app.use('/employee', EmployeeRouter)
app.use('/request', RequestRouter);
app.use(express.static('Public'))

const verifyUser = (req, res, next) => {
    const token = req.cookies.token;
    if(token) {
            Jwt.verify(token, "jwt_secret_key", (err ,decoded) => {
                if(err) return res.json({Status: false, Error: "Wrong Token"})
                req.id = decoded.id;
                req.role = decoded.role;
                next()
            })
    } else {
        return res.json({Status: false, Error: "Not autheticated"})
    }
}
app.get('/verify',verifyUser, (req, res)=> {
    // return profile information for the authenticated user
    const role = req.role;
    const id = req.id;
    if (!role || !id) return res.status(400).json({ Status: false, Error: 'Invalid token' });
    if (role === 'admin') {
        con.query('SELECT id, name, email, phone, created_at FROM admin WHERE id = ?', [id], (err, result) => {
            if (err) return res.status(500).json({ Status: false, Error: 'DB error' });
            if (!result || result.length === 0) return res.status(404).json({ Status: false, Error: 'User not found' });
            const r = result[0];
            return res.json({ Status: true, role: 'admin', id: r.id, name: r.name, email: r.email, phone: r.phone, created_at: r.created_at });
        })
    } else if (role === 'employee') {
        con.query('SELECT id, name, email, phone, created_at FROM employee WHERE id = ?', [id], (err, result) => {
            if (err) return res.status(500).json({ Status: false, Error: 'DB error' });
            if (!result || result.length === 0) return res.status(404).json({ Status: false, Error: 'User not found' });
            const r = result[0];
            return res.json({ Status: true, role: 'employee', id: r.id, name: r.name, email: r.email, phone: r.phone, created_at: r.created_at });
        })
    } else {
        return res.json({ Status: true, role: role, id: id });
    }
} )

app.listen(3000, () => {
    console.log("Server is running")
})

// run small migrations to ensure password columns are VARCHAR
/*con.query("ALTER TABLE employee MODIFY COLUMN password VARCHAR(255) DEFAULT ''", (err) => {
    if (err) console.log('employee password column alter skipped or error:', err.message)
    else console.log('Ensured employee.password is VARCHAR(255)')
})
con.query("ALTER TABLE admin MODIFY COLUMN password VARCHAR(255) DEFAULT ''", (err) => {
    if (err) console.log('admin password column alter skipped or error:', err.message)
    else console.log('Ensured admin.password is VARCHAR(255)')
})
const createReset = `CREATE TABLE IF NOT EXISTS password_resets (id INT AUTO_INCREMENT PRIMARY KEY, user_type VARCHAR(16), user_id INT, token VARCHAR(255), expires_at DATETIME)`;
con.query(createReset, (err) => {
    if (err) console.log('password_resets table create error:', err.message)
    else console.log('password_resets table ready')
})*/