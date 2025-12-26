import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';

const Player = () => {
    const { id } = useParams();
    const [video, setVideo] = useState(null);
    const token = JSON.parse(localStorage.getItem('userInfo'))?.token;

    // Construct source URL with token parameter for auth
    const videoSrc = `http://localhost:5001/api/videos/stream/${id}?token=${token}`;

    useEffect(() => {
        // Fetch metadata (title, tags, confidence)
        const fetchMetadata = async () => {
            try {
                // We'll reuse the list endpoint but filter in memory or add a detail endpoint. 
                // For simplicity/speed, we'll fetch list and find (or better, make a detail endpoint? No time, list is fine for mvp).
                // Actually, let's just make a quick specific fetch if possible. 
                // But wait, the current specific fetch endpoint is the STREAM.
                // It's cleaner to fetch the video details from the list endpoint if we don't have a detail endpoint.
                // Optimization: The stream endpoint is for raw bytes. 
                // Let's assume we can get it from the socket or just list.
                // Let's just use the list endpoint and find the item.

                const config = { headers: { Authorization: `Bearer ${token}` } };
                const { data } = await axios.get('http://localhost:5001/api/videos', config);
                const found = data.find(v => v._id === id);
                if (found) setVideo(found);
            } catch (error) {
                console.error("Could not fetch metadata");
            }
        };
        fetchMetadata();
    }, [id, token]);

    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] bg-black px-4 py-8">
            <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Main Video Area */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="flex justify-between items-center">
                        <Link to="/" className="flex items-center text-gray-400 hover:text-white transition-colors">
                            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Back
                        </Link>
                        <h1 className="text-xl font-medium text-white tracking-wide truncate">{video?.title || 'Loading...'}</h1>
                    </div>

                    <div className="relative group rounded-2xl overflow-hidden bg-slate-900 shadow-2xl shadow-blue-900/10 border border-white/10 ring-1 ring-white/5 aspect-video">
                        <video
                            controls
                            className="w-full h-full object-contain"
                            src={videoSrc}
                            onError={(e) => console.log('Video Error:', e)}
                        >
                            Your browser does not support the video tag.
                        </video>
                    </div>
                </div>

                {/* AI Sidebar */}
                <div className="bg-slate-900/50 rounded-2xl border border-white/5 p-6 h-fit">
                    <h3 className="text-lg font-bold text-white mb-6 border-b border-white/10 pb-4">AI Analysis Report</h3>

                    {video ? (
                        <div className="space-y-6">
                            <div>
                                <label className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Content Safety</label>
                                <div className="mt-2 flex items-center justify-between">
                                    <span className="text-gray-300">Confidence Score</span>
                                    <span className={`text-xl font-bold ${video.confidence > 90 ? 'text-green-400' : 'text-yellow-400'
                                        }`}>{video.confidence || 0}%</span>
                                </div>
                                <div className="mt-2 h-2 bg-slate-700 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-blue-500 to-green-400" style={{ width: `${video.confidence || 0}%` }}></div>
                                </div>
                            </div>

                            <div>
                                <label className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Detected Entities</label>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {video.tags && video.tags.length > 0 ? (
                                        video.tags.map(tag => (
                                            <span key={tag} className="px-3 py-1 bg-slate-800 border border-slate-700 rounded-lg text-sm text-gray-300">
                                                {tag}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-gray-500 text-sm">No specific tags detected</span>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Metadata</label>
                                <div className="mt-3 space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">Resolution</span>
                                        <span className="text-gray-200">1080p (HD)</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">Size</span>
                                        <span className="text-gray-200">{(video.size / 1024 / 1024).toFixed(2)} MB</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-400">Format</span>
                                        <span className="text-gray-200">{video.mimetype?.split('/')[1]?.toUpperCase()}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="animate-pulse space-y-4">
                            <div className="h-4 bg-slate-800 rounded w-3/4"></div>
                            <div className="h-20 bg-slate-800 rounded"></div>
                            <div className="h-4 bg-slate-800 rounded w-1/2"></div>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default Player;
