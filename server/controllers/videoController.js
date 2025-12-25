const Video = require('../models/Video');
const { processVideo } = require('../services/processingService');
const fs = require('fs');
const path = require('path');

const uploadVideo = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }

    try {
        const video = await Video.create({
            user: req.user._id,
            title: req.body.title || req.file.originalname,
            filename: req.file.filename,
            path: req.file.path,
            size: req.file.size,
            mimetype: req.file.mimetype
        });

        const io = req.app.get('io');
        // Start processing asynchronously
        processVideo(video._id, io);

        res.status(201).json(video);
    } catch (error) {
        res.status(500).json({ message: 'Server error during upload' });
    }
};

const getVideos = async (req, res) => {
    try {
        // If admin, see all. If standard user, see own (or all public if requirement was social). 
        // Spec says: "User Isolation: Each user accesses only their own video content"
        // But also "Viewer Role: Read-only access to assigned videos"
        // For simplicity, implement User Isolation strictly + Admin sees all.

        let query = { user: req.user._id };
        if (req.user.role === 'admin') {
            query = {};
        }

        const videos = await Video.find(query).sort({ createdAt: -1 });
        res.json(videos);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching videos' });
    }
};

const streamVideo = async (req, res) => {
    try {
        const video = await Video.findById(req.params.id);

        // Basic Access Control
        if (!video) return res.status(404).json({ message: 'Video not found' });

        // Ensure user owns video or is admin (Strict isolation)
        // Note: For a real shared platform, we'd check if video Is Public. 
        // Here we stick to "Each user accesses only their own" but Admin can access all.
        if (video.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to view this video' });
        }

        const videoPath = video.path;
        const stat = fs.statSync(videoPath);
        const fileSize = stat.size;
        const range = req.headers.range;

        if (range) {
            const parts = range.replace(/bytes=/, "").split("-");
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

            if (start >= fileSize) {
                res.status(416).send('Requested range not satisfiable\n' + start + ' >= ' + fileSize);
                return;
            }

            const chunksize = (end - start) + 1;
            const file = fs.createReadStream(videoPath, { start, end });
            const head = {
                'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunksize,
                'Content-Type': 'video/mp4',
            };

            res.writeHead(206, head);
            file.pipe(res);
        } else {
            const head = {
                'Content-Length': fileSize,
                'Content-Type': 'video/mp4',
            };
            res.writeHead(200, head);
            fs.createReadStream(videoPath).pipe(res);
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error streaming video' });
    }
};

module.exports = { uploadVideo, getVideos, streamVideo };
