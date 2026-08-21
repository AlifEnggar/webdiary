const express = require('express');
const session = require('express-session');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const authRoutes = require('./routes/authRoutes');
const diaryRoutes = require('./routes/diaryRoutes');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../frontend')));
app.use('/uploads', express.static(path.join(__dirname, 'backend/uploads')));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'lumina_secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Set to true if using HTTPS
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/diary', diaryRoutes);

// Basic route
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Lumina API is running' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Lumina Diary server is running on http://localhost:${PORT}`);
});
