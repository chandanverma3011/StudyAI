import React, { useState, useEffect } from 'react';
import { CheckCircle, Clock, BookOpen, MoreVertical, Loader2, Star, ThumbsDown, ThumbsUp, RefreshCw, Sparkles, Calendar } from 'lucide-react';
import { getPlans, completePlan } from '../../services/plannerService';
import { useNavigate } from 'react-router-dom';
import TaskTimer from './TaskTimer';

const TodayPlan = () => {
    const [groupedTasks, setGroupedTasks] = useState([]);
    const [hasMissed, setHasMissed] = useState(false);
    const [loading, setLoading] = useState(true);
    const [showFeedbackFor, setShowFeedbackFor] = useState(null); // Task ID
    const navigate = useNavigate();

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const data = await getPlans();
                const todayISO = new Date().toISOString().split('T')[0];

                // Missed sessions check (Pending and in the past)
                const missed = data.some(task => {
                    const taskDate = new Date(task.scheduledDate).toISOString().split('T')[0];
                    return task.status === 'pending' && taskDate < todayISO;
                });

                // Group tasks by date
                const groups = {};
                data.forEach(task => {
                    const dateKey = new Date(task.scheduledDate).toISOString().split('T')[0];
                    if (!groups[dateKey]) groups[dateKey] = [];
                    groups[dateKey].push(task);
                });

                // Sort groups chronologically and tasks within groups by startTime
                const sortedGrouped = Object.keys(groups).sort().map(date => {
                    return {
                        date,
                        tasks: groups[date].sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''))
                    };
                });

                setGroupedTasks(sortedGrouped);
                setHasMissed(missed);
            } catch (error) {
                console.error('Failed to fetch tasks:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchTasks();
    }, []);

    const handleComplete = async (id, level = 'understood') => {
        try {
            await completePlan(id, { understandingLevel: level });
            setGroupedTasks(groupedTasks.map(group => ({
                ...group,
                tasks: group.tasks.map(t => t._id === id ? { ...t, status: 'completed', understandingLevel: level } : t)
            })));
            setShowFeedbackFor(null);
        } catch (error) {
            console.error('Failed to complete task:', error);
        }
    };

    if (loading) {
        return (
            <div className="glass-panel p-8 rounded-2xl h-full flex items-center justify-center">
                <Loader2 className="animate-spin text-cyan-600" size={40} />
            </div>
        );
    }

    return (
        <div className="glass-panel p-8 rounded-2xl h-full relative overflow-hidden">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h3 className="text-xl font-bold text-slate-800">Learning Path</h3>
                    <div className="flex items-center gap-2 mt-1">
                        <Sparkles size={14} className="text-purple-500" />
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                            AI Personalized Feed
                        </span>
                    </div>
                </div>
                <div className="flex gap-2">
                    {hasMissed && (
                        <div className="flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-100 px-2 py-1 rounded-lg">
                            <Clock size={12} /> Missed Sessions Detected
                        </div>
                    )}
                </div>
            </div>

            <div className="space-y-10">
                {groupedTasks.map((group) => (
                    <div key={group.date} className="relative">
                        {/* Day Heading */}
                        <div className="flex items-center gap-4 mb-6">
                            <div className="h-px flex-1 bg-slate-200"></div>
                            <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-2xl border border-slate-200 shadow-sm">
                                <span className="text-xs font-black text-slate-800 uppercase tracking-[0.15em]">
                                    {new Date(group.date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                                </span>
                            </div>
                            <div className="h-px flex-1 bg-slate-200"></div>
                        </div>

                        <div className="space-y-4">
                            {group.tasks.map((task) => (
                                <div key={task._id} className="group flex flex-col p-5 bg-slate-50 hover:bg-white rounded-xl border border-slate-200 hover:border-cyan-300 shadow-sm hover:shadow-md transition-all duration-300">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${task.priority === 'high' ? 'bg-red-100 text-red-600' :
                                            task.priority === 'medium' ? 'bg-orange-100 text-orange-600' :
                                                'bg-blue-100 text-blue-600'
                                            }`}>
                                            {task.priority || 'medium'}
                                        </span>
                                        {task.status === 'completed' && (
                                            <span className="text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md bg-green-100 text-green-600">
                                                Completed
                                            </span>
                                        )}
                                    </div>

                                    <h4 className="font-bold text-slate-800 mb-1 group-hover:text-cyan-700 transition-colors">{task.title || task.task}</h4>
                                    <p className="text-sm text-slate-500 mb-3 line-clamp-2">{task.description || 'No description provided'}</p>

                                    {task.aiReasoning && (
                                        <div className="flex gap-2 items-start bg-purple-50/50 p-2 rounded-lg border border-purple-100/50 mb-4">
                                            <Sparkles size={12} className="text-purple-500 mt-1 shrink-0" />
                                            <p className="text-[11px] leading-tight text-purple-700 font-medium italic">
                                                <span className="font-black uppercase tracking-tighter mr-1">AI Logic:</span>
                                                {task.aiReasoning}
                                            </p>
                                        </div>
                                    )}

                                    <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-200">
                                        <div className="flex items-center gap-3">
                                            <TaskTimer
                                                initialMinutes={task.duration}
                                                onComplete={() => handleComplete(task._id, 'understood')}
                                            />
                                        </div>

                                        <div className="flex gap-2">
                                            {task.status === 'pending' && (
                                                <button
                                                    onClick={() => handleComplete(task._id, 'completed')}
                                                    className="p-2 hover:bg-cyan-100 rounded-lg text-cyan-600 transition-colors"
                                                    title="Mark as Complete"
                                                >
                                                    <CheckCircle size={18} />
                                                </button>
                                            )}
                                            <button
                                                onClick={() => setShowFeedbackFor(showFeedbackFor === task._id ? null : task._id)}
                                                className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition-colors"
                                            >
                                                <MoreVertical size={18} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Feedback Area */}
                                    {showFeedbackFor === task._id && (
                                        <div className="mt-4 pt-4 border-t border-slate-200 animate-in slide-in-from-top-2 duration-300">
                                            <p className="text-xs font-bold text-slate-400 mb-3 text-center uppercase tracking-widest">How did you find this session?</p>
                                            <div className="grid grid-cols-2 gap-3">
                                                <button
                                                    onClick={() => handleComplete(task._id, 'struggled')}
                                                    className="flex items-center justify-center gap-2 p-3 rounded-xl border border-red-200 bg-red-50 text-red-500 hover:bg-red-100 transition-all font-bold text-sm"
                                                >
                                                    <ThumbsDown size={16} /> I struggled
                                                </button>
                                                <button
                                                    onClick={() => handleComplete(task._id, 'understood')}
                                                    className="flex items-center justify-center gap-2 p-3 rounded-xl border border-green-200 bg-green-50 text-green-600 hover:bg-green-100 transition-all font-bold text-sm"
                                                >
                                                    <ThumbsUp size={16} /> Understood!
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                ))}

                {groupedTasks.length === 0 && (
                    <div className="text-center py-10">
                        <p className="text-slate-400 font-medium mb-4">Click "Generate Plan" to get started!</p>
                        <button
                            onClick={() => navigate('/subjects')}
                            className="text-cyan-600 font-bold hover:underline"
                        >
                            or add more subjects here →
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TodayPlan;
