import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext'; // removed useSocket if not currently using in this simplistic view, 
// but wait, we need socket for realtime updates of status in the list!
import { useSocket } from '../context/SocketContext';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const [videos, setVideos] = useState([]);
    const { user } = useAuth();
    const socket = useSocket();

    const fetchVideos = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            };
            const { data } = await axios.get('http://localhost:5000/api/videos', config);
            setVideos(data);
        } catch (error) {
            console.error('Error fetching videos', error);
        }
    };

    useEffect(() => {
        fetchVideos();
    }, []);

    useEffect(() => {
        if (!socket) return;

        // Listen for updates for *any* video that we successfully engaged with or just general updates?
        // The backend emits `video-progress-${videoId}`.
        // We need to listen to all videos currently in our list.

        const handleProgress = (data) => {
            // This is tricky because the event name is dynamic. 
            // In a real app we might have a room or a single 'video-update' event.
            // For this specific 'video-progress-ID' design, we need to add listeners for each video.
        };

        // Better approach for now: Listen to a generic event? No, backend sends specific.
        // We'll iterate videos and attach listeners? That's heavy.
        // Let's modify backend to ALSO emit a generic 'video-update' if we could, but let's stick to plan.
        // Actually, we can just re-fetch periodically or listen if we just uploaded.
        // BUT the requirement is "Real-Time Dashboard: Dynamic display of processing status".

        // Let's attach listeners for all current videos in the list that are 'processing'.

        videos.forEach(video => {
            if (video.status === 'processing') {
                socket.on(`video-progress-${video._id}`, (data) => {
                    setVideos(prev => prev.map(v => v._id === video._id ? { ...v, status: data.status, progress: data.progress } : v));
                });
            }
        });

        return () => {
            // Cleanup listeners
            videos.forEach(video => {
                socket.off(`video-progress-${video._id}`);
            });
        };

    }, [socket, videos]);

    return (
        <div style={{ padding: '2rem' }}>
            <h2>Video Dashboard</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
                {videos.map(video => (
                    <div key={video._id} style={{ border: '1px solid #ccc', padding: '1rem', borderRadius: '8px' }}>
                        <h3>{video.title}</h3>
                        <p>Status: <span style={{ color: video.status === 'safe' ? 'green' : video.status === 'flagged' ? 'red' : 'orange' }}>{video.status}</span></p>
                        {video.status === 'processing' && (
                            <div>Processing: {video.progress || 0}%</div>
                        )}
                        {video.status === 'safe' && (
                            <Link to={`/player/${video._id}`}>Watch Video</Link>
                        )}
                        {video.status === 'flagged' && (
                            <p>Content flagged as unsafe.</p>
                        )}
                    </div>
                ))}
            </div>
            {videos.length === 0 && <p>No videos found.</p>}
        </div>
    );
};

export default Dashboard;
