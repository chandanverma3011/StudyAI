import React, { useState, useEffect } from 'react';
import { User, Bell, Shield, Moon, Target, Save, Loader2 } from 'lucide-react';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { getProfile, updateProfile } from '../services/userService';

const Settings = () => {
    const [activeSection, setActiveSection] = useState('profile');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [user, setUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
    });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await getProfile();
                setUser(data);
                if (data) {
                    setFormData({
                        name: data.name || '',
                    });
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
            await updateProfile({ name: formData.name });
            alert('Profile updated successfully!');
            // Refresh user data to reflect changes
            const data = await getProfile();
            setUser(data);
        } catch (error) {
            console.error('Failed to update profile:', error);
            alert('Failed to update profile.');
        } finally {
            setSaving(false);
        }
    };

    const sections = [
        { id: 'profile', icon: User, label: 'Profile' },
        { id: 'notifications', icon: Bell, label: 'Notifications' },
        { id: 'appearance', icon: Moon, label: 'Appearance' },
    ];

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <Loader2 className="animate-spin text-primary-600" size={40} />
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto pb-10">
            <h1 className="text-3xl font-bold text-slate-800 mb-8">Settings</h1>

            <div className="flex flex-col md:flex-row gap-8">
                {/* Sidebar Nav */}
                <div className="w-full md:w-72 glass-panel h-fit p-4 space-y-2 border border-slate-200">
                    {sections.map(section => (
                        <button
                            key={section.id}
                            onClick={() => setActiveSection(section.id)}
                            className={`
                                w-full flex items-center gap-3 px-5 py-4 rounded-2xl font-bold transition-all
                                ${activeSection === section.id
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                                    : 'text-slate-500 hover:bg-white/50 hover:text-slate-800'}
                            `}
                        >
                            <section.icon size={20} />
                            {section.label}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="flex-1 glass-panel p-10 border border-slate-200">
                    {activeSection === 'profile' && user ? (
                        <div className="animate-in fade-in duration-300">
                            <div className="flex items-center gap-4 mb-8 border-b border-slate-200 pb-6">
                                <div className="p-3 bg-cyan-100 rounded-xl text-cyan-600">
                                    <User size={24} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-800">Profile Settings</h2>
                                    <p className="text-slate-500 text-sm">Manage your personal information</p>
                                </div>
                            </div>

                            <form className="space-y-6" onSubmit={handleSave}>
                                <Input
                                    label="Full Name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Email Address</label>
                                    <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 font-medium text-sm flex items-center justify-between">
                                        {user.email}
                                        <Shield size={16} className="text-cyan-500" />
                                    </div>
                                    <p className="text-xs text-slate-400 ml-1">Email cannot be changed relative to your account.</p>
                                </div>
                                <Button
                                    type="submit"
                                    disabled={saving}
                                    className="w-full py-4 h-14 !rounded-2xl shadow-xl shadow-primary-500/20 mt-6"
                                >
                                    {saving ? <Loader2 className="animate-spin" /> : <Save size={18} className="mr-2" />}
                                    {saving ? 'Saving...' : 'Update Profile'}
                                </Button>
                            </form>
                        </div>
                    ) : activeSection === 'notifications' && user ? (
                        <div className="animate-in fade-in duration-300">
                            <div className="flex items-center gap-4 mb-8 border-b border-slate-200 pb-6">
                                <div className="p-3 bg-amber-100 rounded-xl text-amber-600">
                                    <Bell size={24} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-800">Notification Preferences</h2>
                                    <p className="text-slate-500 text-sm">Manage when and how you receive alerts</p>
                                </div>
                            </div>

                            <div className="space-y-6">
                                {[
                                    { id: 'daily_reminder', label: 'Daily Study Reminders', desc: 'Get reminded every morning to check your plan.' },
                                    { id: 'missed_session', label: 'Missed Session Alerts', desc: 'Get notified if you fall behind schedule.' },
                                    { id: 'weekly_report', label: 'Weekly Progress Reports', desc: 'Receive a summary of your performance every Sunday.' },
                                    { id: 'exam_countdown', label: 'Exam Countdown', desc: 'Alerts when an exam date is approaching.' }
                                ].map((item) => (
                                    <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                                        <div>
                                            <h4 className="text-sm font-bold text-slate-800">{item.label}</h4>
                                            <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                className="sr-only peer"
                                                defaultChecked
                                                disabled
                                            />
                                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                        </label>
                                    </div>
                                ))}

                                <div className="mt-8 p-4 bg-blue-50 border border-blue-100 rounded-xl text-blue-800 text-sm flex items-start gap-3">
                                    <div className="p-1 bg-blue-100 rounded-md shrink-0">
                                        <Bell size={16} />
                                    </div>
                                    <p>
                                        <strong>Note:</strong> All notifications are currently enabled by default for the beta period.
                                        Granular controls will be available in the next update.
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : activeSection === 'appearance' && user ? (
                        <div className="animate-in fade-in duration-300">
                            <div className="flex items-center gap-4 mb-8 border-b border-slate-200 pb-6">
                                <div className="p-3 bg-fuchsia-100 rounded-xl text-fuchsia-600">
                                    <Moon size={24} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-800">Appearance</h2>
                                    <p className="text-slate-500 text-sm">Customize your study environment</p>
                                </div>
                            </div>

                            <div className="space-y-8">
                                {/* Theme Selection */}
                                <div>
                                    <h3 className="text-sm font-bold text-slate-700 mb-4">Color Theme</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <button className="relative p-4 rounded-2xl border-2 border-fuchsia-500 bg-white shadow-sm flex items-center gap-4 transition-all">
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-500 to-rose-500 shadow-md"></div>
                                            <div className="text-left">
                                                <p className="font-bold text-slate-800">Sakura Breeze</p>
                                                <p className="text-xs text-slate-500">Light, airy, and pink</p>
                                            </div>
                                            <div className="absolute top-4 right-4 w-4 h-4 rounded-full bg-fuchsia-500 border-4 border-white shadow-sm"></div>
                                        </button>

                                        <button className="relative p-4 rounded-2xl border border-slate-200 bg-slate-50 opacity-60 flex items-center gap-4 cursor-not-allowed group hover:border-slate-300 transition-all">
                                            <div className="w-12 h-12 rounded-full bg-slate-800 shadow-md flex items-center justify-center">
                                                <Moon size={16} className="text-slate-400" />
                                            </div>
                                            <div className="text-left">
                                                <p className="font-bold text-slate-700 group-hover:text-slate-900">Midnight Cosmic</p>
                                                <p className="text-xs text-slate-500">Coming soon</p>
                                            </div>
                                        </button>
                                    </div>
                                </div>

                                {/* Font Scale */}
                                <div>
                                    <h3 className="text-sm font-bold text-slate-700 mb-4">Text Size</h3>
                                    <div className="flex items-center gap-4 bg-slate-50 p-2 rounded-xl border border-slate-200">
                                        <button className="flex-1 py-2 text-xs font-semibold text-slate-500 hover:bg-white hover:shadow-sm rounded-lg transition-all">Aa</button>
                                        <button className="flex-1 py-2 text-sm font-bold text-slate-800 bg-white shadow-sm rounded-lg transition-all border border-slate-200">Aa</button>
                                        <button className="flex-1 py-2 text-lg font-bold text-slate-800 hover:bg-white hover:shadow-sm rounded-lg transition-all">Aa</button>
                                    </div>
                                </div>

                                {/* Reduce Motion */}
                                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                                    <div>
                                        <h4 className="text-sm font-bold text-slate-800">Reduce Motion</h4>
                                        <p className="text-xs text-slate-500 mt-0.5">Minimize animations for better performance</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                    </label>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-gray-400 italic">
                            <Target size={60} className="mb-4 opacity-20" />
                            <p>This settings module is coming soon.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Settings;
