const Video = require('../models/Video');

const processVideo = async (videoId, io) => {
    try {
        const video = await Video.findById(videoId);
        if (!video) return;

        console.log(`Starting processing for video ${videoId}`);

        // Simulate processing steps
        const steps = [
            { message: 'Analyzing metadata...', progress: 10 },
            { message: 'Checking frame content...', progress: 30 },
            { message: 'Scanning for restricted symbols...', progress: 50 },
            { message: 'Audio analysis in progress...', progress: 75 },
            { message: 'Finalizing report...', progress: 90 }
        ];

        for (const step of steps) {
            await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second delay per step
            io.emit(`video-progress-${videoId}`, {
                status: 'processing',
                progress: step.progress,
                message: step.message
            });
        }

        // Randomly assign safe or flagged status for demonstration
        const isSafe = Math.random() > 0.2; // 80% chance of being safe
        const finalStatus = isSafe ? 'safe' : 'flagged';

        video.status = finalStatus;
        await video.save();

        io.emit(`video-progress-${videoId}`, {
            status: finalStatus,
            progress: 100,
            message: `Processing complete. Video is ${finalStatus}.`
        });

        console.log(`Processing complete for video ${videoId}: ${finalStatus}`);

    } catch (error) {
        console.error(`Error processing video ${videoId}:`, error);
        io.emit(`video-progress-${videoId}`, {
            status: 'error',
            progress: 0,
            message: 'Processing failed'
        });
    }
};

module.exports = { processVideo };
