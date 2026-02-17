const bcrypt = require('bcryptjs');

// Test password comparison
const hashedPassword = '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6UKVvQJ8Oq';
const plainPassword = 'customer123';

bcrypt.compare(plainPassword, hashedPassword)
  .then(isMatch => {
    console.log('Password comparison result:', isMatch);
  })
  .catch(error => {
    console.error('Password comparison error:', error);
  });
