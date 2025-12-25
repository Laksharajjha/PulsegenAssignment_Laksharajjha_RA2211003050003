import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Player = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const token = JSON.parse(localStorage.getItem('userInfo'))?.token;

    // Note: Standard HTML5 video tag doesn't support setting Headers (Authorization) easily for src.
    // For a real secured app, we might use a token in the URL or cookies. 
    // Since we used Bearer token in middleware, we might need a workaround for the <video src>.
    // Workaround: Pass token as query param ?token=... and handle in backend, OR assume cookies.
    // Given the constraints and typical simplifications:
    // I will pass token as query param for the stream endpoint in this demo.
    // BUT I need to update the backend to accept token in query as fallback or just use cookies.
    // Let's rely on the browser sending cookies if we had them, but we don't.
    // EASIEST FIX: Add query param support to Auth Middleware or specifically for stream route.

    // Changing approach: I will rely on the token being passed in the URL for the stream source.
    // I need to update `authMiddleware` to check `req.query.token` as well.

    const videoSrc = `http://localhost:5000/api/videos/stream/${id}?token=${token}`;

    return (
        <div style={{ maxWidth: '800px', margin: '2rem auto', textAlign: 'center' }}>
            <h2>Now Playing</h2>
            <div style={{ border: '1px solid #ddd', padding: '10px', boxShadow: '0 0 10px rgba(0,0,0,0.1)' }}>
                <video
                    controls
                    width="100%"
                    height="auto"
                    src={videoSrc}
                    onError={(e) => console.log('Video Error:', e)}
                >
                    Your browser does not support the video tag.
                </video>
            </div>
        </div>
    );
};

export default Player;
