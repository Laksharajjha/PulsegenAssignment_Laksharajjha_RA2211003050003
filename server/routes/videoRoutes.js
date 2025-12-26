const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/authMiddleware');
const { uploadVideo, getVideos, streamVideo, toggleVideoVisibility, deleteVideo } = require('../controllers/videoController');

const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, 'uploads/');
        // Ensure this directory exists! We created it in previous step.
    },
    filename(req, file, cb) {
        cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 100000000 }, // 100MB limit for demo
    fileFilter: function (req, file, cb) {
        const filetypes = /mp4|mov|avi|mkv/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);

        if (extname && mimetype) {
            return cb(null, true);
        } else {
            cb(new Error('Videos only!'));
        }
    }
});

router.post('/upload', protect, upload.single('video'), uploadVideo);
router.get('/', protect, getVideos);
router.get('/stream/:id', protect, streamVideo);
router.put('/:id/visibility', protect, toggleVideoVisibility);
router.delete('/:id', protect, deleteVideo);

module.exports = router;
