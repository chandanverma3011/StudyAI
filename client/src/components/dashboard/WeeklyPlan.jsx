import React, { useState, useEffect } from 'react';
import { getWeeklyActivity } from '../../services/plannerService';
import { Loader2 } from 'lucide-react';

const WeeklyPlan = () => {
    const [days, setDays] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchWeekly = async () => {
            try {
                const data = await getWeeklyActivity();
                setDays(data);
            } catch (error) {
                console.error('Failed to fetch weekly activity:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchWeekly();
    }, []);

    if (loading) {
        return (
            <div className="glass-panel p-8 rounded-2xl h-full flex items-center justify-center min-h-[300px]">
                <Loader2 className="animate-spin text-cyan-500" size={40} />
            </div>
        );
    }

    return (
        <div className="glass-panel p-8 rounded-2xl h-full">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-bold text-slate-800 mb-0.5">Focus Distribution</h3>
                    <p className="text-xs text-slate-500 font-medium">Weekly study hours per subject</p>
                </div>
                <select className="bg-white border border-slate-200 text-sm font-semibold text-slate-700 rounded-lg px-3 py-1 outline-none focus:ring-2 focus:ring-cyan-500/50">
                    <option>This Week</option>
                    <option>Last Week</option>
                </select>
            </div>

            <div className="h-48 flex items-end gap-2 sm:gap-4">
                {days.map((item, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center group relative">
                        <div className="relative w-full flex items-end justify-center h-40 bg-slate-100 rounded-2xl overflow-hidden border border-slate-200">
                            <div
                                className="w-full absolute bottom-0 bg-gradient-to-t from-cyan-400/80 to-blue-500/80 group-hover:from-purple-500 group-hover:to-pink-500 transition-all duration-500 rounded-t-sm"
                                style={{ height: `${(item.actual / 10) * 100}%` }}
                            >
                                <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            </div>

                            {/* Value Tooltip */}
                            <div className="absolute -top-8 bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-all -translate-y-2 group-hover:translate-y-0 shadow-lg border border-white/10 z-10 whitespace-nowrap">
                                {item.actual} hrs
                            </div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 mt-3 truncate w-full text-center group-hover:text-slate-800 transition-colors">
                            {item.name}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default WeeklyPlan;
