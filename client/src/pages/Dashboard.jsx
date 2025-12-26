import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import VideoCardSkeleton from '../components/skeletons/VideoCardSkeleton';

const Dashboard = () => {
    const [videos, setVideos] = useState([]);
    const [filteredVideos, setFilteredVideos] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [isLoading, setIsLoading] = useState(true);

    const { user } = useAuth();
    const socket = useSocket();

    const fetchVideos = async () => {
        try {
            setIsLoading(true);
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            };
            // Simulate a small delay to show off the skeleton (remove in real prod if needed, but good for demo)
            await new Promise(resolve => setTimeout(resolve, 800));
            const { data } = await axios.get('http://localhost:5001/api/videos', config);
            setVideos(data);
        } catch (error) {
            console.error('Error fetching videos', error);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleVisibility = async (videoId) => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const config = {
                headers: { Authorization: `Bearer ${token}` }
            };
            const { data } = await axios.put(`http://localhost:5001/api/videos/${videoId}/visibility`, {}, config);

            setVideos(prev => prev.map(v => v._id === videoId ? { ...v, isPublic: data.isPublic } : v));
            toast.success(data.isPublic ? 'Video is now Public' : 'Video is now Private');
        } catch (error) {
            toast.error('Failed to update visibility');
        }
    };

    const copyShareLink = (videoId) => {
        const link = `${window.location.origin}/player/${videoId}`;
        navigator.clipboard.writeText(link);
        toast.info('Link copied to clipboard!');
    };

    const handleDelete = async (videoId) => {
        if (!window.confirm('Are you sure you want to delete this video? This action cannot be undone.')) return;

        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.delete(`http://localhost:5001/api/videos/${videoId}`, config);

            setVideos(prev => prev.filter(v => v._id !== videoId));
            toast.success('Video deleted successfully');
        } catch (error) {
            toast.error('Failed to delete video');
            console.error(error);
        }
    };

    useEffect(() => {
        fetchVideos();
    }, []);

    useEffect(() => {
        if (!socket) return;

        videos.forEach(video => {
            if (video.status === 'processing') {
                socket.on(`video-progress-${video._id}`, (data) => {
                    setVideos(prev => prev.map(v => v._id === video._id ? {
                        ...v,
                        status: data.status,
                        progress: data.progress,
                        confidence: data.confidence, // Update AI data
                        tags: data.tags
                    } : v));
                });
            }
        });

        return () => {
            videos.forEach(video => {
                socket.off(`video-progress-${video._id}`);
            });
        };

    }, [socket, videos]);

    // Search and Filter Logic
    useEffect(() => {
        let result = videos;

        if (searchTerm) {
            result = result.filter(v => v.title.toLowerCase().includes(searchTerm.toLowerCase()));
        }

        if (filterStatus !== 'all') {
            result = result.filter(v => v.status === filterStatus);
        }

        setFilteredVideos(result);
    }, [videos, searchTerm, filterStatus]);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-white">Smart Dashboard</h2>
                    <p className="text-gray-400 text-sm mt-1">AI-Powered Video Manager</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search videos..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-slate-800 text-white rounded-lg pl-4 pr-10 py-2 border border-slate-700 focus:ring-2 focus:ring-primary focus:outline-none w-full sm:w-64"
                        />
                        <svg className="w-5 h-5 text-gray-400 absolute right-3 top-2.5 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>

                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="bg-slate-800 text-white rounded-lg px-4 py-2 border border-slate-700 focus:ring-2 focus:ring-primary focus:outline-none cursor-pointer"
                    >
                        <option value="all">All Status</option>
                        <option value="processing">Processing</option>
                        <option value="safe">Safe</option>
                        <option value="flagged">Flagged</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {isLoading ? (
                    // Show 6 skeletons while loading
                    [...Array(6)].map((_, i) => <VideoCardSkeleton key={i} />)
                ) : filteredVideos.map(video => (
                    <div key={video._id} className="bg-surface rounded-xl overflow-hidden border border-white/5 shadow-lg hover:shadow-2xl hover:border-white/10 transition-all duration-300 group">
                        <div className="h-48 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center relative overflow-hidden group-hover:scale-[1.02] transition-transform duration-500">
                            {/* Dynamic Placeholder based on tags if available */}
                            <div className="text-center">
                                <svg className="w-12 h-12 text-slate-700 mx-auto mb-2 group-hover:text-primary transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {video.tags && video.tags.length > 0 && (
                                    <div className="flex gap-1 justify-center flex-wrap px-4">
                                        {video.tags.map(tag => (
                                            <span key={tag} className="text-[10px] bg-black/40 text-gray-300 px-2 py-1 rounded-full">{tag}</span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {video.status === 'processing' && (
                                <div className="absolute inset-x-0 bottom-0 h-1 bg-slate-700">
                                    <div className="h-full bg-primary transition-all duration-500" style={{ width: `${video.progress || 0}%` }}></div>
                                </div>
                            )}

                            {video.status === 'safe' && video.confidence && (
                                <div className="absolute top-2 right-2 bg-green-500/20 backdrop-blur-md border border-green-500/30 text-green-400 text-xs font-bold px-2 py-1 rounded-md">
                                    {video.confidence}% Safe
                                </div>
                            )}
                        </div>

                        <div className="p-5">
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-lg font-semibold text-white truncate pr-2 flex-1">{video.title}</h3>
                                <button
                                    onClick={() => toggleVisibility(video._id)}
                                    title={video.isPublic ? "Make Private" : "Make Public"}
                                    className={`p-1 rounded-md transition-colors ${video.isPublic ? 'text-blue-400 hover:bg-blue-400/10' : 'text-gray-600 hover:text-gray-400'}`}
                                >
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        {video.isPublic ? (
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11.055a9.003 9.003 0 0116.89 0M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /> /* Globe icon replacement for now */
                                        ) : (
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                        )}
                                    </svg>
                                </button>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between text-xs text-gray-400">
                                    <span className={`px-2.5 py-0.5 rounded-full font-medium border ${video.status === 'safe' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                        video.status === 'flagged' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                                            'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                                        }`}>
                                        {video.status.charAt(0).toUpperCase() + video.status.slice(1)}
                                    </span>
                                    <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                                </div>

                                <div className="pt-2 flex gap-2">
                                    {video.status === 'safe' ? (
                                        <>
                                            <Link to={`/player/${video._id}`} className="flex-1 text-center py-2 px-4 rounded-lg bg-primary/10 hover:bg-primary/20 text-blue-400 font-medium border border-primary/20 transition-colors">
                                                Watch
                                            </Link>
                                            {video.isPublic && (
                                                <button
                                                    onClick={() => copyShareLink(video._id)}
                                                    className="px-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-white transition-colors"
                                                    title="Copy Public Link"
                                                >
                                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                                    </svg>
                                                </button>
                                            )}

                                            <button
                                                onClick={() => handleDelete(video._id)}
                                                className="px-3 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 transition-colors"
                                                title="Delete Video"
                                            >
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </>
                                    ) : video.status === 'flagged' ? (
                                        <button disabled className="w-full py-2 px-4 rounded-lg bg-red-900/10 text-red-500 font-medium border border-red-900/10 cursor-not-allowed text-sm">
                                            Content Flagged by AI
                                        </button>
                                    ) : (
                                        <button disabled className="w-full py-2 px-4 rounded-lg bg-yellow-900/10 text-yellow-500 font-medium border border-yellow-900/10 cursor-wait text-sm">
                                            Analyzing Content...
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {filteredVideos.length === 0 && (
                <div className="text-center py-20 text-gray-500">
                    <p className="text-xl">No videos match your criteria</p>
                    <button onClick={() => { setSearchTerm(''); setFilterStatus('all'); }} className="mt-2 text-primary hover:underline">Clear Filters</button>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
