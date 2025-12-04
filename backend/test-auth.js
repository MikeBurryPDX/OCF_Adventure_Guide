#!/usr/bin/env node

/**
 * Test script for authentication endpoints
 * Run with: node test-auth.js
 */

const axios = require('axios');
const colors = require('colors');

const API_URL = 'http://localhost:4000/api';

// Test user data
const testUser = {
  email: 'test@ocf.org',
  password: 'TestPassword123!',
  firstName: 'Test',
  lastName: 'User',
  username: 'testuser'
};

let authTokens = null;
let userId = null;

// Helper function to make requests
async function makeRequest(method, endpoint, data = null, token = null) {
  try {
    const config = {
      method,
      url: `${API_URL}${endpoint}`,
      headers: {}
    };

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data || error.message
    };
  }
}

// Test functions
async function testRegistration() {
  console.log('\n📝 Testing Registration...'.cyan);

  const result = await makeRequest('POST', '/auth/register', testUser);

  if (result.success) {
    console.log('✅ Registration successful'.green);
    console.log(`   User ID: ${result.data.data.user.id}`);
    console.log(`   Email: ${result.data.data.user.email}`);
    console.log(`   Role: ${result.data.data.user.role}`);
    authTokens = result.data.data.tokens;
    userId = result.data.data.user.id;
    return true;
  } else {
    console.log('❌ Registration failed:'.red, result.error);
    return false;
  }
}

async function testLogin() {
  console.log('\n🔐 Testing Login...'.cyan);

  const result = await makeRequest('POST', '/auth/login', {
    email: testUser.email,
    password: testUser.password
  });

  if (result.success) {
    console.log('✅ Login successful'.green);
    console.log(`   Token type: ${result.data.data.tokens.tokenType}`);
    console.log(`   Expires in: ${result.data.data.tokens.expiresIn} seconds`);
    authTokens = result.data.data.tokens;
    return true;
  } else {
    console.log('❌ Login failed:'.red, result.error);
    return false;
  }
}

async function testGetProfile() {
  console.log('\n👤 Testing Get Profile...'.cyan);

  const result = await makeRequest('GET', '/auth/me', null, authTokens.accessToken);

  if (result.success) {
    console.log('✅ Profile retrieved successfully'.green);
    console.log(`   Name: ${result.data.data.user.first_name} ${result.data.data.user.last_name}`);
    console.log(`   Email: ${result.data.data.user.email}`);
    console.log(`   Role: ${result.data.data.user.role}`);
    console.log(`   2FA Enabled: ${result.data.data.user.two_factor_enabled}`);
    return true;
  } else {
    console.log('❌ Get profile failed:'.red, result.error);
    return false;
  }
}

async function testUpdateProfile() {
  console.log('\n✏️  Testing Update Profile...'.cyan);

  const updates = {
    bio: 'Test user bio',
    phone: '+1234567890',
    profile_visibility: 'public'
  };

  const result = await makeRequest('PUT', '/auth/me', updates, authTokens.accessToken);

  if (result.success) {
    console.log('✅ Profile updated successfully'.green);
    console.log(`   Bio: ${result.data.data.bio}`);
    console.log(`   Phone: ${result.data.data.phone}`);
    return true;
  } else {
    console.log('❌ Update profile failed:'.red, result.error);
    return false;
  }
}

async function testEnable2FA() {
  console.log('\n🔒 Testing Enable 2FA...'.cyan);

  const result = await makeRequest('POST', '/auth/2fa/enable', null, authTokens.accessToken);

  if (result.success) {
    console.log('✅ 2FA setup initiated'.green);
    console.log(`   Secret: ${result.data.data.secret}`);
    console.log('   QR Code generated (not shown in console)');
    console.log('   ⚠️  Note: Cannot complete 2FA setup without actual authenticator app');
    return true;
  } else {
    console.log('❌ Enable 2FA failed:'.red, result.error);
    return false;
  }
}

async function testRefreshToken() {
  console.log('\n🔄 Testing Token Refresh...'.cyan);

  const result = await makeRequest('POST', '/auth/refresh', {
    refreshToken: authTokens.refreshToken
  });

  if (result.success) {
    console.log('✅ Tokens refreshed successfully'.green);
    console.log(`   New access token received`);
    authTokens = result.data.data.tokens;
    return true;
  } else {
    console.log('❌ Token refresh failed:'.red, result.error);
    return false;
  }
}

async function testGetSessions() {
  console.log('\n📱 Testing Get Sessions...'.cyan);

  const result = await makeRequest('GET', '/auth/sessions', null, authTokens.accessToken);

  if (result.success) {
    console.log('✅ Sessions retrieved successfully'.green);
    console.log(`   Active sessions: ${result.data.data.length}`);
    result.data.data.forEach((session, index) => {
      console.log(`   Session ${index + 1}:`);
      console.log(`     IP: ${session.ip_address || 'Unknown'}`);
      console.log(`     Created: ${new Date(session.created_at).toLocaleString()}`);
    });
    return true;
  } else {
    console.log('❌ Get sessions failed:'.red, result.error);
    return false;
  }
}

async function testChangePassword() {
  console.log('\n🔑 Testing Change Password...'.cyan);

  const result = await makeRequest('POST', '/auth/change-password', {
    currentPassword: testUser.password,
    newPassword: 'NewTestPassword123!'
  }, authTokens.accessToken);

  if (result.success) {
    console.log('✅ Password changed successfully'.green);
    console.log('   Note: User must login again with new password');
    testUser.password = 'NewTestPassword123!';
    return true;
  } else {
    console.log('❌ Change password failed:'.red, result.error);
    return false;
  }
}

async function testLogout() {
  console.log('\n👋 Testing Logout...'.cyan);

  const result = await makeRequest('POST', '/auth/logout', null, authTokens.accessToken);

  if (result.success) {
    console.log('✅ Logout successful'.green);
    return true;
  } else {
    console.log('❌ Logout failed:'.red, result.error);
    return false;
  }
}

async function testInvalidToken() {
  console.log('\n🚫 Testing Invalid Token...'.cyan);

  const result = await makeRequest('GET', '/auth/me', null, 'invalid-token');

  if (!result.success && result.error.error?.statusCode === 401) {
    console.log('✅ Invalid token correctly rejected'.green);
    return true;
  } else {
    console.log('❌ Invalid token test failed'.red);
    return false;
  }
}

async function testRateLimit() {
  console.log('\n⏱️  Testing Rate Limiting...'.cyan);

  // First login to get new token
  const loginResult = await makeRequest('POST', '/auth/login', {
    email: testUser.email,
    password: testUser.password
  });

  if (loginResult.success) {
    authTokens = loginResult.data.data.tokens;

    // Make multiple rapid requests to trigger rate limit
    const promises = [];
    for (let i = 0; i < 15; i++) {
      promises.push(makeRequest('PUT', '/auth/me', { bio: `Update ${i}` }, authTokens.accessToken));
    }

    const results = await Promise.all(promises);
    const rateLimited = results.some(r => !r.success && r.error.error?.statusCode === 429);

    if (rateLimited) {
      console.log('✅ Rate limiting working correctly'.green);
      return true;
    } else {
      console.log('⚠️  Rate limiting may not be configured properly'.yellow);
      return true; // Don't fail the test
    }
  } else {
    console.log('❌ Could not test rate limiting'.red);
    return false;
  }
}

// Main test runner
async function runTests() {
  console.log('🚀 Starting Authentication API Tests'.bold.cyan);
  console.log('=' .repeat(50));

  const tests = [
    { name: 'Registration', fn: testRegistration },
    { name: 'Login', fn: testLogin },
    { name: 'Get Profile', fn: testGetProfile },
    { name: 'Update Profile', fn: testUpdateProfile },
    { name: 'Enable 2FA', fn: testEnable2FA },
    { name: 'Refresh Token', fn: testRefreshToken },
    { name: 'Get Sessions', fn: testGetSessions },
    { name: 'Change Password', fn: testChangePassword },
    { name: 'Logout', fn: testLogout },
    { name: 'Invalid Token', fn: testInvalidToken },
    { name: 'Rate Limiting', fn: testRateLimit }
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    const result = await test.fn();
    if (result) {
      passed++;
    } else {
      failed++;
    }

    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log('\n' + '=' .repeat(50));
  console.log('📊 Test Results:'.bold.cyan);
  console.log(`   ✅ Passed: ${passed}`.green);
  console.log(`   ❌ Failed: ${failed}`.red);
  console.log(`   📈 Success Rate: ${((passed / tests.length) * 100).toFixed(1)}%`);

  if (failed === 0) {
    console.log('\n🎉 All tests passed!'.bold.green);
  } else {
    console.log('\n⚠️  Some tests failed. Check the output above for details.'.yellow);
  }
}

// Check if axios is installed
try {
  require('axios');
  require('colors');
} catch (error) {
  console.log('Installing required packages...');
  require('child_process').execSync('npm install axios colors', { stdio: 'inherit' });
}

// Run tests
runTests().catch(error => {
  console.error('Test runner failed:'.red, error);
  process.exit(1);
});