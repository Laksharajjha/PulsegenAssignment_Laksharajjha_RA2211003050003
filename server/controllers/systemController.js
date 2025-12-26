const fs = require('fs');
const path = require('path');

const getStorageStats = (req, res) => {
    const uploadsDir = path.join(__dirname, '../uploads'); // Assuming server/controllers/../uploads -> server/uploads
    // Wait, the uploads folder is actually at root 'uploads/' relative to CWD 'server/' 
    // or relative to correct path?
    // In videoRoutes we used 'uploads/'.
    // If process CWD is 'pulsegen/server/', then 'uploads/' is 'pulsegen/server/uploads'.
    // Let's rely on process.cwd() + 'uploads' to be consistent with Multer.

    // Hardcoded Quota for Demo (e.g., 500 MB)
    const MAX_STORAGE_BYTES = 500 * 1024 * 1024;

    try {
        if (!fs.existsSync('uploads')) {
            return res.json({
                used: 0,
                total: MAX_STORAGE_BYTES,
                percentage: 0
            });
        }

        const files = fs.readdirSync('uploads');
        let totalSize = 0;

        files.forEach(file => {
            const filePath = path.join('uploads', file);
            const stats = fs.statSync(filePath);
            totalSize += stats.size;
        });

        const percentage = ((totalSize / MAX_STORAGE_BYTES) * 100).toFixed(1);

        res.json({
            used: totalSize,
            total: MAX_STORAGE_BYTES,
            percentage: parseFloat(percentage),
            formattedUsed: (totalSize / (1024 * 1024)).toFixed(2) + ' MB',
            formattedTotal: '500 MB'
        });

    } catch (error) {
        console.error('Error calculating storage:', error);
        res.status(500).json({ message: 'Error calculating storage usage' });
    }
};

module.exports = { getStorageStats };
