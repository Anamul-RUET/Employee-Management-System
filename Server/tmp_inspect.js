import con from './utils/db.js';
con.query("SHOW COLUMNS FROM admin", (err, cols) => {
  if (err) { console.error('err', err); process.exit(1); }
  console.log('admin columns:');
  cols.forEach(c => console.log(c.Field, c.Type));
  process.exit(0);
});
