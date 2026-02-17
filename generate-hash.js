const bcrypt = require('bcryptjs');

// Generate correct password hash
const plainPassword = 'customer123';

bcrypt.genSalt(12)
  .then(salt => {
    return bcrypt.hash(plainPassword, salt);
  })
  .then(hash => {
    console.log('Correct hash for "customer123":', hash);
    
    // Test the hash
    return bcrypt.compare(plainPassword, hash);
  })
  .then(isMatch => {
    console.log('Password comparison result:', isMatch);
  })
  .catch(error => {
    console.error('Error:', error);
  });
