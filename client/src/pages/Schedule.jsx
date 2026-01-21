// client/src/pages/Schedule.jsx
import React, { useEffect, useState } from 'react';
import { getPlans } from '../services/plannerService';
import { Loader2, Calendar as CalendarIcon, Clock, BookOpen, ChevronRight, Sparkles } from 'lucide-react';
import TaskTimer from '../components/dashboard/TaskTimer';

const groupByDate = (plans) => {
    const groups = {};
    plans.forEach((p) => {
        const date = new Date(p.scheduledDate).toISOString().split('T')[0];
        if (!groups[date]) groups[date] = [];
        groups[date].push(p);
    });
    const sorted = Object.keys(groups).sort();
    return sorted.map((date) => ({
        date,
        tasks: groups[date].sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''))
    }));
};

const Schedule = () => {
    const [grouped, setGrouped] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPlans = async () => {
            try {
                const data = await getPlans();
                setGrouped(groupByDate(data));
            } catch (err) {
                console.error('Failed to load schedule:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchPlans();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <Loader2 className="animate-spin text-primary-600" size={48} />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto pb-10 animate-in fade-in duration-500">
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-primary-500/20 text-primary-400 rounded-2xl border border-primary-500/20">
                    <CalendarIcon size={28} />
                </div>
                <div>
                    <h1 className="text-3xl font-black text-slate-800">Weekly Schedule</h1>
                    <p className="text-slate-500 font-medium">Your AI-optimized learning roadmap</p>
                </div>
            </div>

            {grouped.length === 0 ? (
                <div className="glass-panel p-12 text-center">
                    <BookOpen size={48} className="mx-auto text-slate-400 mb-4 opacity-50" />
                    <p className="text-slate-600 font-bold mb-4 text-xl">No study plan generated yet.</p>
                    <p className="text-slate-500 mb-6">Head back to the dashboard to generate your first AI study plan.</p>
                </div>
            ) : (
                <div className="space-y-8">
                    {grouped.map((day) => (
                        <div key={day.date} className="relative">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="h-px flex-1 bg-slate-300"></div>
                                <h2 className="text-sm font-black text-slate-500 uppercase tracking-[0.2em]">
                                    {new Date(day.date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                                </h2>
                                <div className="h-px flex-1 bg-slate-300"></div>
                            </div>

                            <div className="grid gap-4">
                                {day.tasks.map((t) => (
                                    <div key={t._id} className="glass-panel p-6 flex flex-col justify-between group hover:border-neon-cyan/30 transition-all duration-300">
                                        <div>
                                            <div className="flex justify-between items-start mb-4">
                                                <h3 className="text-xl font-bold text-slate-800 group-hover:text-teal-600 transition-colors">{t.title}</h3>
                                                <div className={`w-2 h-2 rounded-full ${false ? 'bg-teal-400' : 'bg-slate-300'}`}></div>
                                            </div>

                                            <div className="space-y-3">
                                                <div className="bg-white/50 p-3 rounded-xl border border-slate-200 hover:border-slate-300 transition-all">
                                                    <p className="font-bold text-sm text-slate-700 mb-1">{t.description}</p>
                                                    {t.aiReasoning && (
                                                        <div className="mt-2 flex gap-2 items-start bg-purple-50 p-2 rounded-lg border border-purple-100">
                                                            <Sparkles size={12} className="text-purple-500 mt-1 shrink-0" />
                                                            <p className="text-[10px] text-purple-700 font-medium italic leading-tight">
                                                                <span className="font-black uppercase tracking-tighter mr-1 text-purple-900">AI Reasoning:</span>
                                                                {t.aiReasoning}
                                                            </p>
                                                        </div>
                                                    )}
                                                    <div className="flex justify-between items-center text-xs text-slate-500 mt-2">
                                                        <span className={`${false ? 'text-emerald-600' : 'text-blue-600'}`}>
                                                            {false ? 'Done' : 'Pending'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* This section also seems to be for a day's total, not a single task.
                                            Adapting to show task duration. */}
                                        <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between items-center">
                                            <div className="flex items-center gap-4">
                                                <TaskTimer
                                                    initialMinutes={t.duration}
                                                    onComplete={() => alert(`Session complete: ${t.title}`)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Schedule;
