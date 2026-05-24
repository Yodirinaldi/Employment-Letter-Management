require('http').request({
  hostname: 'localhost',
  port: 3000,
  path: '/api/auth/mfa/reset',
  method: 'POST',
  headers: { 'Content-Type': 'application/json' }
}, (res) => {
  res.on('data', console.log);
}).end(JSON.stringify({ email: 'admin@alamtri.co.id' }));
require('http').request({
  hostname: 'localhost',
  port: 3000,
  path: '/api/auth/mfa/reset',
  method: 'POST',
  headers: { 'Content-Type': 'application/json' }
}, (res) => {
  res.on('data', console.log);
}).end(JSON.stringify({ email: 'manager@alamtri.co.id' }));
