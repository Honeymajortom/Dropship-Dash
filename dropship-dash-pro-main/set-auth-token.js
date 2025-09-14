// Run this in your browser console to set the authentication token
// Copy and paste this entire script into your browser's developer console

const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoiYW1pdEBleGFtcGxlLmNvbSIsInJvbGUiOiJBRE1JTiIsImlhdCI6MTc1NzM1NTY1OSwiZXhwIjoxNzU3NDQyMDU5fQ.bN5Ui4rGuq_xGJ94WMD7EecJdmauSG56d7hMoZ8Z__A';

const userData = {
  id: 1,
  email: 'amit@example.com',
  name: 'Amit',
  role: 'ADMIN',
  createdAt: '2025-08-31T09:31:45.000Z'
};

// Set the token and user data
localStorage.setItem('authToken', token);
localStorage.setItem('user', JSON.stringify(userData));

console.log('✅ Authentication token set successfully!');
console.log('🔑 Token:', token);
console.log('👤 User:', userData);

// Test the API endpoint
fetch('http://localhost:5000/api/inventory-sync/dashboard', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(response => {
  console.log('📡 API Test Response Status:', response.status);
  return response.json();
})
.then(data => {
  console.log('📦 API Test Response Data:', data);
  if (data.success) {
    console.log('🎉 API is working correctly!');
  } else {
    console.log('❌ API returned an error:', data.error);
  }
})
.catch(error => {
  console.error('💥 API Test Failed:', error);
});

console.log('🔄 Now refresh your dashboard page to see the inventory sync data!');
