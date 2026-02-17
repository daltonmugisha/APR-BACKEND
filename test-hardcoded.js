// Test with hardcoded user
const API_BASE_URL = 'http://localhost:5000/api';

// Test login with hardcoded user
fetch(`${API_BASE_URL}/auth/login`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'customer@apr.rw',
    password: 'customer123'
  })
})
.then(response => response.json())
.then(data => {
  console.log('Login Response:', data);
})
.catch(error => {
  console.error('Login Error:', error);
});
