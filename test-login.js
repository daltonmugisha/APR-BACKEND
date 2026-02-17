// Test the authentication API with the newly created user
const API_BASE_URL = 'http://localhost:5000/api';

// Test login with newly created user
fetch(`${API_BASE_URL}/auth/login`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'test@apr.rw',
    password: 'test123'
  })
})
.then(response => response.json())
.then(data => {
  console.log('Login Response:', data);
})
.catch(error => {
  console.error('Login Error:', error);
});
