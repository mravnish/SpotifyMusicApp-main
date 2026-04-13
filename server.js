const express = require('express');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;

// Security headers
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com"],
            imgSrc: ["'self'", "data:"],
            mediaSrc: ["'self'"],
            connectSrc: ["'self'"],
        },
    },
}));

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20, // limit each IP to 20 requests per window
    message: { error: 'Too many attempts, please try again later.' },
});

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Routes to serve HTML files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'LogIn.html'));
});

// Validate email format
function isValidEmail(email) {
    return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Validate password (non-empty, reasonable length)
function isValidPassword(password) {
    return typeof password === 'string' && password.length >= 6 && password.length <= 128;
}

// Validate username (non-empty, reasonable length)
function isValidUsername(username) {
    return typeof username === 'string' && username.length >= 1 && username.length <= 50;
}

// API routes for form submissions
app.post('/login', authLimiter, (req, res) => {
    const { loginEmail, loginPassword } = req.body;

    if (!isValidEmail(loginEmail)) {
        return res.status(400).json({ error: 'Invalid email format.' });
    }
    if (!isValidPassword(loginPassword)) {
        return res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
    }

    res.json({ message: 'Login form submitted!' });
});

app.post('/signup', authLimiter, (req, res) => {
    const { signupUsername, signupEmail, signupPassword } = req.body;

    if (!isValidUsername(signupUsername)) {
        return res.status(400).json({ error: 'Username must be between 1 and 50 characters.' });
    }
    if (!isValidEmail(signupEmail)) {
        return res.status(400).json({ error: 'Invalid email format.' });
    }
    if (!isValidPassword(signupPassword)) {
        return res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
    }

    res.json({ message: 'Signup form submitted!' });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});


