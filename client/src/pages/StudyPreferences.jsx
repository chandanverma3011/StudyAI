import React, { useState, useEffect } from 'react';
import { Clock, Save, Loader2, ArrowLeft, Book, Target, Beaker, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { getProfile, updateProfile } from '../services/userService';

const StudyPreferences = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        studyHoursPerDay: 4,
        preferredStudyTime: 'morning',
        weakSubjects: [],
        strongSubjects: [],
        studyGoals: '',
        examDates: [],
        activeExamProfile: 'GENERAL'
    });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await getProfile();
                if (data && data.preferences) {
                    setFormData(prev => ({ ...prev, ...data.preferences }));
                }
            } catch (error) {
                console.error('Failed to fetch profile:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await updateProfile({ preferences: formData });
            alert('Study preferences updated successfully!');
            navigate('/'); // Return to dashboard after save
        } catch (error) {
            console.error('Failed to update profile:', error);
            alert('Failed to update preferences.');
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    if (loading) {
        return (
            <div className="flex justify-center py-20 min-h-screen items-center">
                <Loader2 className="animate-spin text-neon-cyan" size={40} />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto pb-12 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <Button variant="ghost" onClick={() => navigate('/')} className="text-slate-400 hover:text-slate-800">
                    <ArrowLeft size={20} />
                </Button>
                <div>
                    <h1 className="text-3xl font-black text-slate-800">Update Study Plan</h1>
                    <p className="text-slate-500 font-medium">Fine-tune your AI schedule parameters</p>
                </div>
            </div>

            <div className="glass-panel p-8 md:p-10 border border-slate-200 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-100/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

                <form onSubmit={handleSave} className="space-y-8 relative z-10">

                    {/* Exam Profile Selector */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 text-purple-600">
                            <Target size={24} />
                            <div>
                                <h3 className="font-bold text-lg">Exam Focus</h3>
                                <p className="text-xs text-slate-500 font-medium">This adapts your entire study schedule strategy.</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {[
                                { id: 'BOARD', label: 'Board Exams', icon: Book, desc: 'Concept clarity, syllabus coverage, periodic revision.' },
                                { id: 'COMPETITIVE', label: 'Competitive', icon: Target, desc: 'High frequency practice, speed drills, MCQs.' },
                                { id: 'PRACTICAL', label: 'Practical', icon: Beaker, desc: 'Demonstration focused, rehearsal heavy.' },
                                { id: 'GENERAL', label: 'General / Mixed', icon: Globe, desc: 'Balanced approach for standard learning.' },
                            ].map(profile => (
                                <div
                                    key={profile.id}
                                    onClick={() => setFormData({ ...formData, activeExamProfile: profile.id })}
                                    className={`
                                        cursor-pointer relative p-4 rounded-2xl border-2 transition-all duration-300
                                        ${formData.activeExamProfile === profile.id
                                            ? 'border-purple-500 bg-purple-50 shadow-md scale-[1.02]'
                                            : 'border-slate-200 bg-white/50 hover:border-slate-300 hover:bg-white'}
                                    `}
                                >
                                    {formData.activeExamProfile === profile.id && (
                                        <div className="absolute top-3 right-3 w-3 h-3 bg-purple-500 rounded-full shadow-sm ring-2 ring-white"></div>
                                    )}
                                    <div className={`p-3 rounded-xl w-fit mb-3 ${formData.activeExamProfile === profile.id ? 'bg-purple-100 text-purple-600' : 'bg-slate-100 text-slate-500'}`}>
                                        <profile.icon size={20} />
                                    </div>
                                    <h4 className={`font-bold ${formData.activeExamProfile === profile.id ? 'text-purple-900' : 'text-slate-700'}`}>{profile.label}</h4>
                                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{profile.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center justify-between border-b border-slate-200 pb-6 border-t pt-6">
                        <div className="flex items-center gap-3 text-cyan-600 max-w-lg">
                            <Clock size={24} />
                            <span className="font-bold text-lg">Daily Targets</span>
                        </div>
                        <Button
                            type="submit"
                            disabled={saving}
                            className={`px-8 ${saving ? 'opacity-80' : ''}`}
                        >
                            {saving ? <Loader2 className="animate-spin mr-2" /> : <Save size={18} className="mr-2" />}
                            {saving ? 'Saving...' : 'Save Updates'}
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <Input
                            label="Target Study Hours (Daily)"
                            type="number"
                            min="1"
                            max="16"
                            value={formData.studyHoursPerDay}
                            onChange={(e) => setFormData({ ...formData, studyHoursPerDay: parseInt(e.target.value) || 0 })}
                        />
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-600 ml-1">Preferred Focus Time</label>
                            <div className="grid grid-cols-3 gap-3">
                                {['Morning', 'Afternoon', 'Evening'].map((time) => (
                                    <button
                                        key={time}
                                        type="button"
                                        onClick={() => setFormData(prev => ({ ...prev, preferredStudyTime: time.toLowerCase() }))}
                                        className={`p-3 rounded-xl border text-sm font-bold transition-all ${formData.preferredStudyTime === time.toLowerCase()
                                            ? 'bg-cyan-100 border-cyan-500 text-cyan-700 shadow-md'
                                            : 'border-slate-200 bg-white/50 text-slate-500 hover:border-slate-300 hover:text-slate-700'
                                            }`}
                                    >
                                        {time}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-600 ml-1 mb-2">Primary Mission / Goal</label>
                        <textarea
                            name="studyGoals"
                            value={formData.studyGoals}
                            onChange={handleChange}
                            className="w-full h-32 p-4 rounded-xl border border-slate-200 bg-white/50 focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all text-sm font-medium outline-none text-slate-800 resize-none"
                            placeholder="e.g., Prepare for upcoming Finals, Learn React deeply..."
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-600 ml-1">Strong Subjects</label>
                            <textarea
                                className="w-full h-32 p-4 rounded-xl border border-slate-200 bg-white/50 focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all text-sm font-medium outline-none text-slate-800 resize-none"
                                value={formData.strongSubjects?.join(', ') || ''}
                                onChange={(e) => setFormData({ ...formData, strongSubjects: e.target.value.split(',').map(s => s.trim()) })}
                                placeholder="Comma separated list"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-600 ml-1">Weak Subjects ⚠️</label>
                            <textarea
                                className="w-full h-32 p-4 rounded-xl border border-slate-200 bg-white/50 focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all text-sm font-medium outline-none text-slate-800 resize-none"
                                value={formData.weakSubjects?.join(', ') || ''}
                                onChange={(e) => setFormData({ ...formData, weakSubjects: e.target.value.split(',').map(s => s.trim()) })}
                                placeholder="Comma separated list"
                            />
                        </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-slate-200">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-bold text-purple-600 ml-1">Upcoming Exam Deadlines</label>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, examDates: [...formData.examDates, { subject: '', date: '' }] })}
                                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-cyan-50 text-cyan-600 hover:bg-cyan-100 transition-colors"
                            >
                                + Add Exam
                            </button>
                        </div>
                        <div className="space-y-3">
                            {formData.examDates?.length === 0 && (
                                <p className="text-sm text-slate-500 italic ml-1">No upcoming exams added yet.</p>
                            )}
                            {formData.examDates?.map((exam, idx) => (
                                <div key={idx} className="flex gap-4 items-end bg-white/50 p-4 rounded-2xl border border-slate-200">
                                    <div className="flex-1">
                                        <Input
                                            label="Subject"
                                            value={exam.subject}
                                            onChange={(e) => {
                                                const newDates = [...formData.examDates];
                                                newDates[idx].subject = e.target.value;
                                                setFormData({ ...formData, examDates: newDates });
                                            }}
                                            placeholder="e.g. Mathematics"
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <Input
                                            label="Date"
                                            type="date"
                                            value={exam.date ? new Date(exam.date).toISOString().split('T')[0] : ''}
                                            onChange={(e) => {
                                                const newDates = [...formData.examDates];
                                                newDates[idx].date = e.target.value;
                                                setFormData({ ...formData, examDates: newDates });
                                            }}
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, examDates: formData.examDates.filter((_, i) => i !== idx) })}
                                        className="mb-[1.8rem] p-2 text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default StudyPreferences;
