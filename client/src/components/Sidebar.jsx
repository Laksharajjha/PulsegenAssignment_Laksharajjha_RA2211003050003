import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StorageWidget from './StorageWidget';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const isActive = (path) => location.pathname === path;

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="w-64 bg-surface border-r border-white/5 flex flex-col h-screen fixed left-0 top-0">
            {/* Logo Area */}
            <div className="p-6 border-b border-white/5">
                <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent hover:opacity-80 transition-opacity">
                    PulseGen
                </Link>
            </div>

            {/* Navigation Links */}
            <div className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
                <Link
                    to="/"
                    className={`flex items-center px-4 py-3 rounded-lg transition-all group ${isActive('/') ? 'bg-primary/10 text-blue-400' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                        }`}
                >
                    <svg className={`w-5 h-5 mr-3 ${isActive('/') ? 'text-blue-400' : 'text-gray-500 group-hover:text-white'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                    <span className="font-medium">Dashboard</span>
                </Link>

                <Link
                    to="/upload"
                    className={`flex items-center px-4 py-3 rounded-lg transition-all group ${isActive('/upload') ? 'bg-primary/10 text-blue-400' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                        }`}
                >
                    <svg className={`w-5 h-5 mr-3 ${isActive('/upload') ? 'text-blue-400' : 'text-gray-500 group-hover:text-white'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <span className="font-medium">Upload Video</span>
                </Link>
            </div>

            {/* Bottom Section */}
            <div className="p-4 border-t border-white/5 space-y-4">
                {/* Storage Widget */}
                {user && <StorageWidget />}

                {/* User Profile & Logout */}
                {user && (
                    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800/50 border border-white/5">
                        <div className="flex items-center">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-xs font-bold text-white uppercase">
                                {user.username.substring(0, 2)}
                            </div>
                            <div className="ml-3">
                                <p className="text-sm font-medium text-white max-w-[80px] truncate">{user.username}</p>
                                <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            title="Logout"
                            className="p-1.5 text-gray-400 hover:text-red-400 transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Sidebar;
