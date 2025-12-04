const express = require('express');
const app = express();
app.use(express.json());

// Simple mock of the Apple auth endpoint
app.post('/api/auth/apple', (req, res) => {
  const { idToken, nonce, user } = req.body;
  const mode = req.query.mode;

  console.log('Apple Auth Endpoint Hit!');
  console.log('Mode:', mode);
  console.log('Body:', req.body);

  // Validate required fields
  if (!idToken) {
    return res.status(400).json({
      success: false,
      error: { message: 'Apple ID token is required' }
    });
  }

  // Mock successful response
  res.json({
    success: true,
    message: mode === 'register' ? 'Registration successful' : 'Login successful',
    data: {
      user: {
        id: 'mock-user-id',
        email: user?.email || 'test@example.com',
        role: 'visitor'
      },
      tokens: {
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token'
      },
      isNewUser: mode === 'register'
    }
  });
});

// Apple callback endpoint
app.post('/api/auth/apple/callback', (req, res) => {
  console.log('Apple Callback Endpoint Hit!');
  console.log('Body:', req.body);

  const { id_token } = req.body;

  if (!id_token) {
    return res.status(400).json({
      success: false,
      error: { message: 'Apple ID token is required' }
    });
  }

  // Mock redirect response
  res.redirect('http://localhost:3000/auth/callback?token=mock-token&provider=apple');
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: 'Route not found',
      path: req.path
    }
  });
});

const PORT = 4001;
app.listen(PORT, () => {
  console.log(`Test server running on http://localhost:${PORT}`);
  console.log(`Apple auth endpoints:`);
  console.log(`  - POST http://localhost:${PORT}/api/auth/apple`);
  console.log(`  - POST http://localhost:${PORT}/api/auth/apple/callback`);
});