const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const diaryController = require('../controllers/diaryController');
const authMiddleware = require('../middleware/authMiddleware');

// Configure multer for file storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'backend/uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});
const upload = multer({ 
    storage: storage,
    fileFilter: (req, file, cb) => {
        // Allow images and common document types
        const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        if (extname) {
            return cb(null, true);
        }
        cb(new Error('Jenis file tidak didukung!'));
    }
});

router.use(authMiddleware); // Protect all diary routes

router.get('/', diaryController.getAllEntries);
router.post('/', upload.single('file'), (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        return res.status(400).json({ message: 'Error multer: ' + err.message });
    } else if (err) {
        return res.status(400).json({ message: err.message });
    }
    next();
}, diaryController.createEntry);
router.put('/:id', diaryController.updateEntry);
router.delete('/:id', diaryController.deleteEntry);

module.exports = router;
