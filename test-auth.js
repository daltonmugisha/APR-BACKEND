// Test the authentication API
const API_BASE_URL = 'http://localhost:5000/api';

// Test login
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

// Test register
fetch(`${API_BASE_URL}/auth/register`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    firstName: 'Test',
    lastName: 'User',
    email: 'test@apr.rw',
    phone: '+250788999999',
    password: 'test123',
    location: {
      province: 'Kigali',
      district: 'Kigali',
      fullAddress: 'Test Address'
    }
  })
})
.then(response => response.json())
.then(data => {
  console.log('Register Response:', data);
})
.catch(error => {
  console.error('Register Error:', error);
});
