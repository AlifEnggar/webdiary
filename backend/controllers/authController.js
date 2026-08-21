const db = require('../config/db');
const bcrypt = require('bcryptjs');
const validator = require('validator');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, '../uploads');
        if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath);
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});
exports.upload = multer({ storage });

exports.register = async (req, res) => {
    try {
        console.log('Register request received:', req.body);
        const { nama, email, password, confirmPassword } = req.body;

        // Validasi input
        if (!nama || !email || !password || !confirmPassword) {
            return res.status(400).json({ message: 'Semua field harus diisi' });
        }

        if (!validator.isEmail(email)) {
            return res.status(400).json({ message: 'Format email tidak valid' });
        }

        if (password.length < 8) {
            return res.status(400).json({ message: 'Password minimal 8 karakter' });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ message: 'Konfirmasi password tidak cocok' });
        }

        // Cek apakah email sudah terdaftar
        const [existingUser] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existingUser.length > 0) {
            return res.status(400).json({ message: 'Email sudah terdaftar' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Simpan user baru
        await db.query('INSERT INTO users (nama, email, password) VALUES (?, ?, ?)', [nama, email, hashedPassword]);

        res.status(201).json({ message: 'Registrasi berhasil, silakan login' });
    } catch (err) {
        console.error('Register error details:', err);
        res.status(500).json({ message: 'Terjadi kesalahan pada server', error: err.message });
    }
};

exports.login = async (req, res) => {
    try {
        console.log('Login attempt for:', req.body.email);
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email dan password harus diisi' });
        }

        console.log('Querying DB...');
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        console.log('DB result:', users.length);

        if (users.length === 0) {
            return res.status(401).json({ message: 'Email atau password salah' });
        }

        const user = users[0];
        console.log('Verifying password...');
        const isMatch = await bcrypt.compare(password, user.password);
        console.log('Password match:', isMatch);

        if (!isMatch) {
            return res.status(401).json({ message: 'Email atau password salah' });
        }

        console.log('Setting session...');
        req.session.userId = user.id;
        req.session.userNama = user.nama;
        console.log('Session set:', req.session);

        res.json({
            message: 'Login berhasil',
            user: { id: user.id, nama: user.nama, email: user.email }
        });
    } catch (err) {
        console.error('CRITICAL LOGIN ERROR:', err);
        res.status(500).json({ message: 'Terjadi kesalahan pada server', error: err.message });
    }
};

exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ message: 'Gagal logout' });
        }
        res.clearCookie('connect.sid');
        res.json({ message: 'Logout berhasil' });
    });
};

exports.checkSession = (req, res) => {
    if (req.session.userId) {
        res.json({ loggedIn: true, user: { id: req.session.userId, nama: req.session.userNama } });
    } else {
        res.json({ loggedIn: false });
    }
};

exports.getProfile = async (req, res) => {
    try {
        if (!req.session.userId) return res.status(401).json({ message: 'Unauthorized' });
        const [users] = await db.query('SELECT id, nama, email FROM users WHERE id = ?', [req.session.userId]);
        if (users.length === 0) return res.status(404).json({ message: 'User tidak ditemukan' });
        res.json(users[0]);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.changePassword = async (req, res) => {
    try {
        if (!req.session.userId) return res.status(401).json({ message: 'Unauthorized' });
        const { oldPassword, newPassword } = req.body;

        const [users] = await db.query('SELECT * FROM users WHERE id = ?', [req.session.userId]);
        const user = users[0];

        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Password lama salah' });

        if (newPassword.length < 8) return res.status(400).json({ message: 'Password baru minimal 8 karakter' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await db.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.session.userId]);
        res.json({ message: 'Password berhasil diubah' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateProfilePicture = async (req, res) => {
    try {
        if (!req.session.userId) return res.status(401).json({ message: 'Unauthorized' });
        if (!req.file) return res.status(400).json({ message: 'Tidak ada file diunggah' });

        const filePath = `/uploads/${req.file.filename}`;
        await db.query('UPDATE users SET profile_picture = ? WHERE id = ?', [filePath, req.session.userId]);
        
        res.json({ message: 'Foto profil berhasil diperbarui', profile_picture: filePath });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
