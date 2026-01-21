import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TodayPlan from '../components/dashboard/TodayPlan';
// import WeeklyPlan from '../components/dashboard/WeeklyPlan';

import ProgressCharts from '../components/dashboard/ProgressCharts';
import DebtWidget from '../components/dashboard/DebtWidget';
import FocusChart from '../components/dashboard/FocusChart';
import Button from '../components/common/Button';
import { Sparkles, Loader2, User as UserIcon, ArrowRight, Calendar, Target, Book, Beaker, Globe, X } from 'lucide-react';
import { generatePlan } from '../services/plannerService';
import { getProfile, updateProfile } from '../services/userService';

const Dashboard = () => {
    const [generating, setGenerating] = useState(false);
    const [user, setUser] = useState(null);
    const [insight, setInsight] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showExamModal, setShowExamModal] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await getProfile();
                setUser(data);

                // Fetch AI Insight
                const token = localStorage.getItem('token');
                if (token) {
                    const insightRes = await fetch('http://localhost:5000/api/analytics/insight', {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    if (insightRes.ok) {
                        const insightData = await insightRes.json();
                        setInsight(insightData);
                    }
                }
            } catch (error) {
                console.error('Failed to fetch profile or insight:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleGenerateClick = () => {
        setShowExamModal(true);
    };

    const confirmAndGenerate = async (examType) => {
        setShowExamModal(false);
        setGenerating(true);
        try {
            // Update the profile first to ensure the AI gets the latest mode
            await updateProfile({
                preferences: {
                    ...user.preferences,
                    activeExamProfile: examType
                }
            });

            // Refresh user state
            const updatedProfile = await getProfile();
            setUser(updatedProfile);

            await generatePlan();
            alert('AI Study Plan generated successfully! You are being redirected to your new schedule.');
            navigate('/schedule');
        } catch (error) {
            console.error('Generation failed:', error);
            const errorMsg = error.response?.data?.message || '';
            if (errorMsg.includes('subjects')) {
                if (window.confirm('Generation failed because you have no subjects. Would you like to add some now?')) {
                    navigate('/subjects');
                }
            } else {
                alert('Generation failed: ' + (error.response?.data?.message || 'Server error. Please check if your Gemini key is configured.'));
            }
        } finally {
            setGenerating(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center py-20 min-h-screen items-center">
                <div className="relative">
                    <div className="absolute inset-0 bg-neon-cyan/20 blur-xl rounded-full"></div>
                    <Loader2 className="animate-spin text-neon-cyan relative z-10" size={60} />
                </div>
            </div>
        );
    }

    const { preferences = {} } = user || {};

    return (
        <div className="max-w-7xl mx-auto pb-12 animate-in fade-in duration-700 px-4 md:px-0">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                <div>
                    <h1 className="text-5xl md:text-6xl font-black tracking-tight mb-2">
                        Hello, <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-purple drop-shadow-lg">{user?.name?.split(' ')[0] || 'Scholar'}</span>! 👋
                    </h1>
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-slate-500 font-bold uppercase tracking-widest text-xs">
                            {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                        </span>
                    </div>
                    <div className="flex items-center gap-3 mt-2">
                        <p className="text-slate-600 text-xl font-medium tracking-wide drop-shadow-sm">
                            {user?.preferences?.activeExamProfile === 'COMPETITIVE' ? 'Targeting Excellence & Speed.' :
                                user?.preferences?.activeExamProfile === 'BOARD' ? 'Building Clarity & Mastery.' :
                                    user?.preferences?.activeExamProfile === 'PRACTICAL' ? 'Rehearsing for Performance.' :
                                        'Your cosmic journey awaits.'}
                        </p>
                        {user?.preferences?.activeExamProfile && user.preferences.activeExamProfile !== 'GENERAL' && (
                            <div className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-bold border border-purple-200 flex items-center gap-2">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
                                </span>
                                {user.preferences.activeExamProfile} MODE
                            </div>
                        )}
                    </div>
                </div>
                <div className="flex gap-4">
                    <Button variant="ghost" onClick={() => navigate('/schedule')} className="!rounded-2xl border-slate-200 text-slate-700 hover:border-neon-cyan/50 hover:text-neon-cyan hover:bg-white">
                        <Calendar size={20} className="mr-2" /> Schedule
                    </Button>
                    <button
                        onClick={handleGenerateClick}
                        disabled={generating}
                        className={`relative btn-3d !py-4 !px-8 group overflow-hidden ${generating ? 'opacity-80' : ''}`}
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:animate-shine" />
                        <div className="flex items-center relative z-10">
                            {generating ? (
                                <>
                                    <Loader2 className="animate-spin mr-2" />
                                    <span>Optimizing for {user?.preferences?.activeExamProfile || 'General'}...</span>
                                </>
                            ) : (
                                <>
                                    <Sparkles size={20} className="mr-2" />
                                    <span>Generate Plan {user?.preferences?.activeExamProfile && user.preferences.activeExamProfile !== 'GENERAL' ? `(${user.preferences.activeExamProfile})` : ''}</span>
                                </>
                            )}
                        </div>
                    </button>
                </div>
            </div>

            {/* Profile Summary Card - 3D Glass */}
            <div className="glass-panel p-8 mb-12 relative overflow-hidden group hover:shadow-neon-blue/20 transition-all duration-500">
                <div className="absolute -right-20 -top-20 w-64 h-64 bg-neon-purple/20 rounded-full blur-3xl group-hover:bg-neon-purple/30 transition-all duration-700"></div>

                <div className="flex flex-col md:flex-row gap-10 items-center relative z-10">
                    <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-pink-100 to-white flex items-center justify-center text-white shadow-xl border border-white/40 shrink-0 relative">
                        <div className="absolute inset-0 rounded-3xl bg-neon-cyan/20 blur-lg animate-pulse-slow"></div>
                        <UserIcon size={40} className="relative z-10 text-neon-cyan" />
                    </div>

                    <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-8 w-full">
                        <div className="space-y-2 text-center md:text-left">
                            <p className="text-xs font-bold text-cyan-600 uppercase tracking-[0.2em] text-glow-cyan">Study Limit</p>
                            <p className="text-3xl font-black text-slate-800">{preferences.studyHoursPerDay || 4}<span className="text-lg text-slate-500 ml-1">h/day</span></p>
                        </div>
                        <div className="space-y-2 text-center md:text-left">
                            <p className="text-xs font-bold text-purple-600 uppercase tracking-[0.2em] text-glow">Time</p>
                            <p className="text-3xl font-black text-slate-800 capitalize">{preferences.preferredStudyTime || 'Flexible'}</p>
                        </div>
                        <div className="space-y-2 text-center md:text-left">
                            <p className="text-xs font-bold text-blue-600 uppercase tracking-[0.2em]">Exams</p>
                            <p className="text-3xl font-black text-slate-800">{preferences.examDates?.length || 0}</p>
                        </div>
                        <div className="space-y-2 text-center md:text-left">
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em]">Mission</p>
                            <p className="text-lg font-bold text-slate-800 truncate max-w-[150px] mx-auto md:mx-0">{preferences.studyGoals || 'Set Goal'}</p>
                        </div>
                    </div>
                    <Button variant="ghost" className="shrink-0 border-slate-200 text-slate-600 hover:bg-white hover:text-slate-900" onClick={() => navigate('/update-plan')}>
                        Update <ArrowRight size={16} className="ml-1" />
                    </Button>
                </div>
            </div>

            <ProgressCharts />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-12">
                <div className="lg:col-span-2">
                    <FocusChart />
                    <TodayPlan />
                </div>
                <div className="space-y-8">
                    {/* AI Insight Card - Top Priority */}
                    <div className="relative overflow-hidden rounded-3xl p-8 text-white shadow-2xl group hover:-translate-y-1 transition-all duration-300">
                        <div className="absolute inset-0 bg-gradient-to-br from-neon-blue/80 to-neon-purple/80 backdrop-blur-xl"></div>
                        <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-30 transition-opacity">
                            <Sparkles size={140} />
                        </div>

                        <div className="relative z-10">
                            <div className="flex items-center gap-2 mb-4 text-white font-bold bg-white/20 w-fit px-4 py-1.5 rounded-full text-xs backdrop-blur-md border border-white/20">
                                <Sparkles size={14} className="text-neon-cyan" />
                                <span>AI Insight</span>
                            </div>
                            <h3 className="font-black text-2xl mb-4 text-white">{insight?.title || 'Loading Insight...'}</h3>
                            <p className="text-white/90 text-sm leading-relaxed mb-6 font-medium">
                                {insight?.message || 'Analyzing your study patterns to generate personalized tips...'}
                            </p>
                            <button
                                onClick={() => {
                                    console.log("Insight button clicked");
                                    navigate('/schedule');
                                }}
                                className="w-full py-3.5 bg-white text-fuchsia-600 rounded-xl font-black hover:bg-neon-cyan hover:text-white transition-all shadow-lg active:scale-95 duration-300"
                            >
                                {insight?.action || 'Stay Focused'}
                            </button>
                        </div>
                    </div>

                    <DebtWidget />


                </div>
            </div>
            {/* Exam Selection Modal */}
            {showExamModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white rounded-[2.5rem] p-8 md:p-10 max-w-2xl w-full shadow-2xl border border-slate-100 relative overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-100/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

                        <div className="relative z-10">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-3xl font-black text-slate-800">Assign Focus</h2>
                                    <p className="text-slate-500 font-medium italic">How should the AI prioritize your schedule?</p>
                                </div>
                                <button
                                    onClick={() => setShowExamModal(false)}
                                    className="p-3 hover:bg-slate-100 rounded-2xl text-slate-400 transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                                {[
                                    { id: 'BOARD', label: 'Board Exams', icon: Book, color: 'text-blue-600', bg: 'bg-blue-50', desc: 'Concept clarity & syllabus coverage' },
                                    { id: 'COMPETITIVE', label: 'Competitive', icon: Target, color: 'text-purple-600', bg: 'bg-purple-50', desc: 'Speed drills & high-yield MCQs' },
                                    { id: 'PRACTICAL', label: 'Practical', icon: Beaker, color: 'text-amber-600', bg: 'bg-amber-50', desc: 'Performance rehearsal & demo' },
                                    { id: 'GENERAL', label: 'General / Mixed', icon: Globe, color: 'text-emerald-600', bg: 'bg-emerald-50', desc: 'Balanced standard approach' },
                                ].map(mode => (
                                    <button
                                        key={mode.id}
                                        onClick={() => confirmAndGenerate(mode.id)}
                                        className="flex items-center gap-4 p-5 rounded-3xl border-2 border-slate-100 bg-slate-50/50 hover:bg-white hover:border-purple-300 hover:shadow-xl hover:-translate-y-1 transition-all group text-left"
                                    >
                                        <div className={`p-4 rounded-2xl ${mode.bg} ${mode.color} transition-transform group-hover:scale-110`}>
                                            <mode.icon size={24} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-800">{mode.label}</h4>
                                            <p className="text-xs text-slate-500 font-medium leading-relaxed">{mode.desc}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>

                            <p className="text-center text-xs text-slate-400 font-bold uppercase tracking-widest">
                                Selecting a focus will immediately generate an optimized plan
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
