import React, { useState, useEffect } from 'react';
import { User, Mail, Settings, Save, Loader2, Clock, Target, Calendar, Bell, ShieldCheck, Mail as MailIcon, Globe, AlertCircle } from 'lucide-react';
import axios from 'axios';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

const Profile = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        studyHoursPerDay: 4,
        preferredStudyTime: 'morning',
        studyGoals: '',
        notificationPreferences: {
            email: true,
            browser: true,
            missedSessions: true,
            upcomingExams: true,
            dailyReminders: true
        }
    });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem('token');
                const { data } = await axios.get('http://localhost:5000/api/users/profile', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setUser(data);
                setFormData({
                    name: data.name,
                    studyHoursPerDay: data.preferences?.studyHoursPerDay || 4,
                    preferredStudyTime: data.preferences?.preferredStudyTime || 'morning',
                    studyGoals: data.preferences?.studyGoals || '',
                    notificationPreferences: data.preferences?.notificationPreferences || {
                        email: true,
                        browser: true,
                        missedSessions: true,
                        upcomingExams: true,
                        dailyReminders: true
                    }
                });
            } catch (error) {
                console.error('Failed to fetch profile:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const token = localStorage.getItem('token');
            await axios.put('http://localhost:5000/api/users/profile', {
                name: formData.name,
                preferences: {
                    ...user.preferences,
                    studyHoursPerDay: formData.studyHoursPerDay,
                    preferredStudyTime: formData.preferredStudyTime,
                    studyGoals: formData.studyGoals,
                    notificationPreferences: formData.notificationPreferences
                }
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Profile updated successfully!');
        } catch (error) {
            console.error('Update failed:', error);
            alert('Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const urlBase64ToUint8Array = (base64String) => {
        const padding = '='.repeat((4 - base64String.length % 4) % 4);
        const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);
        for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i);
        }
        return outputArray;
    };

    const requestPermission = async () => {
        if (!("Notification" in window)) {
            alert("This browser does not support desktop notifications");
            return;
        }

        try {
            const permission = await Notification.requestPermission();
            if (permission === "granted") {
                // Register service worker
                const register = await navigator.serviceWorker.register('/sw.js', {
                    scope: '/'
                });

                // Subscribe to push manager
                const publicVapidKey = 'BF7o0P_Uf0B9Lp-i8U7H_h2fA0jXoF7o0P_Uf0B9Lp-i8U7H_h2fA0jXo'; // Same as backend
                const subscription = await register.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: urlBase64ToUint8Array(publicVapidKey)
                });

                // Send to backend
                const token = localStorage.getItem('token');
                await axios.post('http://localhost:5000/api/notifications/subscribe', {
                    subscription
                }, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                alert("Notification alerts enabled successfully!");
            }
        } catch (error) {
            console.error('Subscription error:', error);
            alert("Failed to enable notifications. Ensure you are using a secure connection.");
        }
    };

    const togglePref = (key) => {
        setFormData({
            ...formData,
            notificationPreferences: {
                ...formData.notificationPreferences,
                [key]: !formData.notificationPreferences[key]
            }
        });
    };

    if (loading) return (
        <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-primary-600" size={40} />
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-10 animate-in fade-in slide-in-from-top-4 duration-700">
                <h1 className="text-4xl font-black text-slate-800 tracking-tight">Account Settings</h1>
                <p className="text-slate-500 mt-2 text-lg font-medium">Manage your profile and study preferences</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1 space-y-6">
                    <div className="glass-panel p-8 text-center border border-slate-200">
                        <div className="w-24 h-24 bg-blue-50 text-blue-500 rounded-[2rem] flex items-center justify-center mx-auto mb-4 shadow-inner border border-blue-100">
                            <User size={48} />
                        </div>
                        <h3 className="font-black text-slate-800 text-xl">{user?.name}</h3>
                        <p className="text-slate-500 text-sm font-medium">{user?.email}</p>
                    </div>

                    <div className="glass-panel p-8 rounded-[2rem] border border-slate-200 shadow-xl">
                        <h4 className="font-black text-slate-800 mb-4 flex items-center gap-2">
                            <Settings size={18} /> Quick Setup
                        </h4>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 text-sm text-slate-600 font-medium">
                                <Clock size={16} className="text-blue-500" />
                                {formData.studyHoursPerDay}h daily target
                            </div>
                            <div className="flex items-center gap-3 text-sm text-slate-600 font-medium">
                                <Calendar size={16} className="text-purple-500" />
                                {formData.preferredStudyTime} focus
                            </div>
                        </div>
                    </div>
                </div>

                <div className="md:col-span-2 glass-panel p-10 rounded-[2.5rem] border border-slate-200 shadow-xl">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="space-y-6">
                            <Input
                                label="Display Name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                icon={<User size={18} />}
                            />
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Study Hours Goal</label>
                                    <input
                                        type="number"
                                        name="studyHoursPerDay"
                                        value={formData.studyHoursPerDay}
                                        onChange={handleChange}
                                        className="w-full p-4 rounded-xl border border-slate-200 bg-white/50 focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all text-sm font-medium outline-none text-slate-800 appearance-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Preferred Time</label>
                                    <div className="grid grid-cols-3 gap-3">
                                        {['Morning', 'Afternoon', 'Evening'].map((time) => (
                                            <button
                                                key={time}
                                                type="button"
                                                onClick={() => setFormData(prev => ({ ...prev, preferredStudyTime: time.toLowerCase() }))}
                                                className={`p-3 rounded-xl border text-sm font-bold transition-all ${formData.preferredStudyTime === time.toLowerCase()
                                                    ? 'bg-cyan-100 border-cyan-400 text-cyan-700'
                                                    : 'border-slate-200 bg-white/50 text-slate-500 hover:border-slate-300'
                                                    }`}
                                            >
                                                {time}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Study Goals</label>
                                    <textarea
                                        name="studyGoals"
                                        value={formData.studyGoals}
                                        onChange={handleChange}
                                        className="w-full h-32 p-4 rounded-xl border border-slate-200 bg-white/50 focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all text-sm font-medium outline-none text-slate-800"
                                        placeholder="What do you want to achieve?"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Notification Settings */}
                        <div className="glass-panel p-8">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="p-3 bg-purple-100 rounded-xl text-purple-600">
                                    <Bell size={24} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-800">Notifications</h2>
                                    <p className="text-slate-500 text-sm">Manage how you want to be notified</p>
                                </div>
                            </div>

                            <div className="space-y-6">
                                {/* Browser Permissions */}
                                <div className="flex items-center justify-between p-4 bg-white/50 rounded-2xl border border-slate-200">
                                    <div>
                                        <p className="font-bold text-slate-800 mb-1">Browser Notifications</p>
                                        <p className="text-xs text-slate-500">Allow browser push notifications</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={requestPermission}
                                        className="text-xs font-bold px-3 py-1.5 bg-neon-cyan/10 text-neon-cyan rounded-lg border border-neon-cyan/30 hover:bg-neon-cyan/20 transition"
                                    >
                                        Request Permission
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 bg-white/50 rounded-2xl border border-slate-200">
                                        <div className="flex items-center gap-3">
                                            <Mail size={18} className="text-blue-500" />
                                            <span className="font-medium text-slate-700">Email Notifications</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => togglePref('email')}
                                            className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${formData.notificationPreferences.email ? 'bg-cyan-500' : 'bg-slate-300'}`}
                                        >
                                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${formData.notificationPreferences.email ? 'left-7' : 'left-1'}`} />
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-white/50 rounded-2xl border border-slate-200">
                                        <div className="flex items-center gap-3">
                                            <Globe size={18} className="text-purple-500" />
                                            <span className="font-medium text-slate-700">Browser Push</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => togglePref('browser')}
                                            className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${formData.notificationPreferences.browser ? 'bg-cyan-500' : 'bg-slate-300'}`}
                                        >
                                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${formData.notificationPreferences.browser ? 'left-7' : 'left-1'}`} />
                                        </button>
                                    </div>

                                    <div className="pt-4 border-t border-slate-200">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Triggers</p>
                                        <div className="space-y-3">
                                            {[
                                                { id: 'missedSessions', label: 'Missed Sessions', icon: AlertCircle, color: 'text-rose-500' },
                                                { id: 'upcomingExams', label: 'Upcoming Exams', icon: Calendar, color: 'text-blue-500' },
                                                { id: 'dailyReminders', label: 'Daily Reminders', icon: Clock, color: 'text-emerald-500' } // neon-green might not be defined, defaulting to gray/white in logic
                                            ].map(trigger => (
                                                <div key={trigger.id} className="flex items-start justify-between p-4 bg-white/50 rounded-2xl border border-slate-200">
                                                    <div className="flex items-center gap-3">
                                                        <trigger.icon size={18} className={trigger.color} />
                                                        <span className="font-medium text-slate-700">{trigger.label}</span>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => togglePref(trigger.id)}
                                                        className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${formData.notificationPreferences[trigger.id] ? 'bg-cyan-500' : 'bg-slate-300'}`}
                                                    >
                                                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${formData.notificationPreferences[trigger.id] ? 'left-7' : 'left-1'}`} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <Button
                            type="submit"
                            disabled={saving}
                            className="w-full py-4 h-14 !rounded-2xl shadow-xl shadow-primary-500/20"
                        >
                            {saving ? <Loader2 className="animate-spin" /> : <Save size={18} className="mr-2" />}
                            {saving ? 'Saving...' : 'Update Profile'}
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Profile;
