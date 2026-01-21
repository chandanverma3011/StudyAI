import React, { useState, useEffect } from 'react';
import { TrendingUp, Target, Award, Loader2 } from 'lucide-react';
import { getStats } from '../../services/plannerService';

const ProgressCharts = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await getStats();
                setStats(data);
            } catch (error) {
                console.error('Failed to fetch stats:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div className="h-32 flex items-center justify-center"><Loader2 className="animate-spin text-primary-500" /></div>;

    const cards = [
        { label: 'Completion Rate', value: `${Math.round(stats?.completionRate || 0)}%`, icon: Target, color: 'blue', subtext: `${stats?.completedPlans || 0} tasks finished` },
        { label: 'Consistency', value: `${stats?.consistencyScore || 0}%`, icon: Award, color: 'purple', subtext: 'Last 30 days' },
        { label: 'Total Study', value: `${stats?.totalHours || 0}h`, icon: TrendingUp, color: 'green', subtext: 'Total hours' },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {cards.map((stat, index) => (
                <div key={index} className="glass-panel p-6 rounded-2xl flex items-center gap-5 hover:transform hover:scale-[1.02] transition-transform duration-300">
                    <div className={`
                        w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg
                        ${stat.color === 'blue' ? 'bg-gradient-to-br from-blue-400 to-blue-600 shadow-blue-500/30' : ''}
                        ${stat.color === 'green' ? 'bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-emerald-500/30' : ''}
                        ${stat.color === 'purple' ? 'bg-gradient-to-br from-violet-400 to-violet-600 shadow-violet-500/30' : ''}
                    `}>
                        <stat.icon size={28} className="text-white" />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-500 mb-0.5 uppercase tracking-wider">{stat.label}</p>
                        <h4 className="text-3xl font-black text-slate-800">{stat.value}</h4>
                        <span className="text-xs font-bold text-neon-cyan bg-neon-cyan/10 px-2 py-0.5 rounded-md mt-1 inline-block border border-neon-cyan/20">
                            {stat.subtext}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ProgressCharts;
