Server setup

1. Install node modules

```powershell
cd Server
npm install
```

2. Create the database and seed admin password (MySQL must be running locally)

```powershell
cd Server
# optional: set credentials and admin password
$env:DB_USER = 'root'; $env:DB_PASS = ''; $env:ADMIN_PASS = 'admin123';
node seed.js
```

3. Start the server

```powershell
npm run start
```

Notes:
- Server listens on port 3000 by default.
- Frontend dev server runs separately (Vite). To serve built frontend, copy build output into `Server/Public` or configure static serve in `index.js`.
