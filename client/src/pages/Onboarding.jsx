import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { Sparkles, ArrowRight, Bookmark, Calendar, Clock, Target } from 'lucide-react';

const Onboarding = () => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [preferences, setPreferences] = useState({
        studyHoursPerDay: 4,
        preferredStudyTime: 'morning',
        weakSubjects: [],
        strongSubjects: [],
        studyGoals: '',
        examDates: []
    });
    const navigate = useNavigate();

    const handleNext = () => setStep(step + 1);
    const handleBack = () => setStep(step - 1);

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');

            // 1. Update Profile Preferences
            await axios.put('http://localhost:5000/api/users/profile', { preferences }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // 2. Create Subjects if any
            const subjectNames = [...new Set([...preferences.weakSubjects, ...preferences.strongSubjects])].filter(s => s.trim() !== '');

            if (subjectNames.length > 0) {
                const subjectsToCreate = subjectNames.map(name => ({
                    name,
                    difficulty: preferences.weakSubjects.includes(name) ? 'hard' : 'medium',
                    hoursPerWeek: preferences.weakSubjects.includes(name) ? 10 : 5,
                    color: preferences.weakSubjects.includes(name) ? 'rose' : 'indigo'
                }));

                await axios.post('http://localhost:5000/api/subjects/bulk', { subjects: subjectsToCreate }, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }

            navigate('/');
        } catch (error) {
            console.error('Onboarding update failed:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background is handled by global CSS now */}

            <div className="w-full max-w-2xl relative z-10">
                {/* Header */}
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-black text-slate-800 mb-2">Let's Customize Your Plan</h1>
                    <p className="text-lg text-slate-500">Tell us a bit about yourself to get the best AI recommendations.</p>
                </div>

                {/* Progress Bar */}
                <div className="flex justify-center gap-2 mb-10">
                    {[1, 2, 3].map(s => (
                        <div
                            key={s}
                            className={`h-2 rounded-full transition-all duration-500 ${s === step ? 'w-12 bg-sky-500 shadow-lg' :
                                s < step ? 'w-4 bg-blue-500' : 'w-4 bg-slate-300'
                                }`}
                        />
                    ))}
                </div>

                {/* Content Card */}
                <div className="glass-panel p-8 md:p-12 animate-in fade-in zoom-in-95 duration-500">
                    {/* Step 1: Basic Info */}
                    {step === 1 && (
                        <div className="space-y-8">
                            <h2 className="text-2xl font-bold text-slate-800 mb-6">Who are you?</h2>

                            <div className="grid grid-cols-2 gap-4">
                                {['Male', 'Female', 'Other'].map(gender => (
                                    <button
                                        key={gender}
                                        onClick={() => setPreferences({ ...preferences, gender })}
                                        className={`p-4 rounded-2xl border text-sm font-bold transition-all ${preferences.gender === gender
                                            ? 'bg-cyan-100 border-cyan-500 text-cyan-700'
                                            : 'border-slate-200 bg-white/50 text-slate-500 hover:bg-white hover:border-slate-300'
                                            }`}
                                    >
                                        {gender}
                                    </button>
                                ))}
                            </div>

                            <Input
                                type="number"
                                placeholder="Study Hours Per Day"
                                value={preferences.studyHoursPerDay}
                                onChange={(e) => setPreferences({ ...preferences, studyHoursPerDay: e.target.value })}
                            />
                        </div>
                    )}

                    {/* Step 2: Goals */}
                    {step === 2 && (
                        <div className="space-y-8">
                            <h2 className="text-2xl font-bold text-slate-800 mb-6">Your Goals</h2>
                            <textarea
                                value={preferences.studyGoals}
                                onChange={(e) => setPreferences({ ...preferences, studyGoals: e.target.value })}
                                placeholder="What do you want to achieve?"
                                className="w-full h-32 p-4 rounded-xl border border-slate-200 bg-white/50 focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all text-sm font-medium outline-none text-slate-800 resize-none"
                            />
                            <div className="p-4 bg-purple-50 rounded-xl border border-purple-200">
                                <h3 className="text-purple-700 font-bold mb-2 flex items-center gap-2">
                                    <Sparkles size={16} /> AI Tip
                                </h3>
                                <p className="text-sm text-slate-600">
                                    Detailed goals help our AI create more precise schedules for you. Be specific!
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Exams */}
                    {step === 3 && (
                        <div className="space-y-8">
                            <h2 className="text-2xl font-bold text-slate-800 mb-6">Exam Dates</h2>
                            <div className="space-y-4">
                                {preferences.examDates.map((exam, idx) => (
                                    <div key={idx} className="flex gap-2">
                                        <Input
                                            placeholder="Subject"
                                            value={exam.subject}
                                            onChange={(e) => {
                                                const newExams = [...preferences.examDates];
                                                newExams[idx].subject = e.target.value;
                                                setPreferences({ ...preferences, examDates: newExams });
                                            }}
                                        />
                                        <Input
                                            type="date"
                                            value={exam.date}
                                            onChange={(e) => {
                                                const newExams = [...preferences.examDates];
                                                newExams[idx].date = e.target.value;
                                                setPreferences({ ...preferences, examDates: newExams });
                                            }}
                                        />
                                    </div>
                                ))}
                                <Button onClick={() => setPreferences({ ...preferences, examDates: [...preferences.examDates, { subject: '', date: '' }] })} secondary>
                                    + Add Exam
                                </Button>
                            </div>
                        </div>
                    )}


                    {/* Navigation */}
                    <div className="mt-12 flex justify-between items-center pt-6 border-t border-white/10">
                        <button
                            onClick={handleBack}
                            className={`px-6 py-2 rounded-xl text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors ${step === 1 ? 'invisible' : ''}`}
                        >
                            Back
                        </button>

                        <Button
                            onClick={step === 3 ? handleSubmit : handleNext}
                            className="bg-gradient-to-r from-neon-cyan to-neon-blue px-8 py-3 shadow-lg shadow-neon-blue/20"
                        >
                            {step === 3 ? 'Complete Setup' : 'Continue'}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Onboarding;
