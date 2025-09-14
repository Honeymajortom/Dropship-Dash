// Simple test script to verify backend connectivity
const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:5000/api';

async function testBackend() {
  console.log('🧪 Testing backend connectivity...\n');

  try {
    // Test health endpoint
    console.log('1. Testing health endpoint...');
    const healthResponse = await fetch(`${API_BASE_URL}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health check:', healthData);

    // Test products endpoint
    console.log('\n2. Testing products endpoint...');
    const productsResponse = await fetch(`${API_BASE_URL}/products`);
    const productsData = await productsResponse.json();
    console.log('✅ Products response status:', productsResponse.status);
    console.log('📦 Products data:', productsData);

    // Test auth endpoint (should fail without credentials)
    console.log('\n3. Testing auth endpoint...');
    const authResponse = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@test.com', password: 'test' })
    });
    const authData = await authResponse.json();
    console.log('✅ Auth response status:', authResponse.status);
    console.log('🔐 Auth data:', authData);

  } catch (error) {
    console.error('❌ Error testing backend:', error.message);
  }
}

testBackend();
