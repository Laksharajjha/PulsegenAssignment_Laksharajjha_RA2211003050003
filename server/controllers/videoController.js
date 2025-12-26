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

        // Ensure user owns video OR is admin OR video is public !
        const isOwner = video.user.toString() === req.user._id.toString();
        const isAdmin = req.user.role === 'admin';
        const isPublic = video.isPublic;

        if (!isOwner && !isAdmin && !isPublic) {
            return res.status(403).json({ message: 'Not authorized to view this video' });
        }
        console.log('Original Video Path from DB:', video.path);
        console.log('Current Working Directory:', process.cwd());

        let videoPath = video.path;
        // Fix for legacy paths stored incorrectly as 'server/uploads/'
        if (videoPath.startsWith('server/') && !fs.existsSync(videoPath)) {
            videoPath = videoPath.replace('server/', '');
        }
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

const toggleVideoVisibility = async (req, res) => {
    try {
        const video = await Video.findById(req.params.id);
        if (!video) return res.status(404).json({ message: 'Video not found' });

        if (video.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        video.isPublic = !video.isPublic;
        await video.save();
        res.json({ isPublic: video.isPublic });
    } catch (error) {
        res.status(500).json({ message: 'Error updating visibility' });
    }
};

const deleteVideo = async (req, res) => {
    try {
        const video = await Video.findById(req.params.id);
        if (!video) return res.status(404).json({ message: 'Video not found' });

        // Check ownership or admin
        if (video.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Delete file from filesystem
        let videoPath = video.path;
        if (videoPath.startsWith('server/') && !fs.existsSync(videoPath)) {
            videoPath = videoPath.replace('server/', '');
        }

        if (fs.existsSync(videoPath)) {
            fs.unlinkSync(videoPath);
        }

        // Delete from DB
        await video.deleteOne();
        res.json({ message: 'Video removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error deleting video' });
    }
};

module.exports = { uploadVideo, getVideos, streamVideo, toggleVideoVisibility, deleteVideo };
