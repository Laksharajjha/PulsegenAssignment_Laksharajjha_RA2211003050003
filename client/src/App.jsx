import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Login from './pages/Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import Player from './pages/Player';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import './App.css';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <SocketProvider>
          <div className="App">
            <Routes>
              {/* Public Routes - No Layout/Sidebar */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Login />} />

              {/* Private Routes - Wrapped in Layout */}
              <Route path="/" element={
                <PrivateRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </PrivateRoute>
              } />
              <Route path="/upload" element={
                <PrivateRoute>
                  <Layout>
                    <Upload />
                  </Layout>
                </PrivateRoute>
              } />
              <Route path="/player/:id" element={
                <PrivateRoute>
                  {/* Player uses its own immersive layout, maybe no sidebar? Or keep sidebar? Used to have Back button. */}
                  {/* Providing consistency: Let's keep Sidebar for now, or maybe Player should be full screen. */}
                  {/* User asked for "Sidebar + Topbar" layout upgrade. Let's wrap Player too for consistency. */}
                  <Layout>
                    <Player />
                  </Layout>
                </PrivateRoute>
              } />
            </Routes>
            <ToastContainer position="bottom-right" theme="dark" />
          </div>
        </SocketProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
