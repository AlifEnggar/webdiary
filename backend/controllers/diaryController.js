const db = require('../config/db');

exports.getAllEntries = async (req, res) => {
    try {
        const [entries] = await db.query(
            'SELECT * FROM entries WHERE user_id = ? ORDER BY tanggal DESC',
            [req.session.userId]
        );
        res.json(entries);
    } catch (err) {
        res.status(500).json({ message: 'Gagal mengambil catatan' });
    }
};

exports.createEntry = async (req, res) => {
    try {
        console.log('--- Debugging Upload ---');
        console.log('Body:', req.body);
        console.log('File:', req.file);
        
        const { judul, isi, mood, tanggal } = req.body;
        const filePath = req.file ? `/uploads/${req.file.filename}` : null;
        
        await db.query(
            'INSERT INTO entries (user_id, judul, isi, mood, tanggal, file_path) VALUES (?, ?, ?, ?, ?, ?)',
            [req.session.userId, judul, isi, mood, tanggal, filePath]
        );
        res.status(201).json({ message: 'Catatan berhasil dibuat' });
    } catch (err) {
        console.error('Error in createEntry:', err);
        res.status(500).json({ message: 'Gagal membuat catatan: ' + err.message });
    }
};

exports.updateEntry = async (req, res) => {
    try {
        const { judul, isi, mood, tanggal } = req.body;
        const [result] = await db.query(
            'UPDATE entries SET judul = ?, isi = ?, mood = ?, tanggal = ? WHERE id = ? AND user_id = ?',
            [judul, isi, mood, tanggal, req.params.id, req.session.userId]
        );
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Catatan tidak ditemukan' });
        res.json({ message: 'Catatan berhasil diperbarui' });
    } catch (err) {
        res.status(500).json({ message: 'Gagal memperbarui catatan' });
    }
};

exports.deleteEntry = async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM entries WHERE id = ? AND user_id = ?',
            [req.params.id, req.session.userId]
        );
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Catatan tidak ditemukan' });
        res.json({ message: 'Catatan berhasil dihapus' });
    } catch (err) {
        res.status(500).json({ message: 'Gagal menghapus catatan' });
    }
};
