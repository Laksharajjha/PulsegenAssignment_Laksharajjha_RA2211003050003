import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const StorageWidget = () => {
    const [stats, setStats] = useState({ used: 0, total: 0, percentage: 0, formattedUsed: '0 MB', formattedTotal: '500 MB' });
    const { user } = useAuth();

    useEffect(() => {
        const fetchStats = async () => {
            try {
                if (!user) return;
                const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
                const config = { headers: { Authorization: `Bearer ${token}` } };
                const { data } = await axios.get('http://localhost:5001/api/system/storage', config);
                setStats(data);
            } catch (error) {
                console.error("Failed to fetch storage stats", error);
            }
        };

        fetchStats();
        // Poll every 30 seconds
        const interval = setInterval(fetchStats, 30000);
        return () => clearInterval(interval);
    }, [user]);

    const getColors = (pct) => {
        if (pct > 90) return 'bg-red-500 text-red-400';
        if (pct > 75) return 'bg-yellow-500 text-yellow-400';
        return 'bg-blue-500 text-blue-400'; // Primary for normal
    };

    return (
        <div className="bg-slate-900/50 rounded-xl p-4 border border-white/5">
            <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Storage</span>
                <span className="text-xs text-gray-400">{stats.formattedUsed} / {stats.formattedTotal}</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden mb-2">
                <div
                    className={`h-full rounded-full transition-all duration-500 ${getColors(stats.percentage).split(' ')[0]}`}
                    style={{ width: `${Math.min(stats.percentage, 100)}%` }}
                ></div>
            </div>
            <p className="text-xs text-gray-500 text-right">{stats.percentage}% Used</p>
        </div>
    );
};

export default StorageWidget;
