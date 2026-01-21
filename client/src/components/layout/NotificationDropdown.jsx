import React, { useState, useEffect } from 'react';
import { Bell, Clock, AlertTriangle, BookOpen, Check, BellOff, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const NotificationDropdown = () => {
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const unreadCount = Array.isArray(notifications) ? notifications.filter(n => n.status !== 'read').length : 0;

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get('http://localhost:5000/api/notifications', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    useEffect(() => {
        if (isOpen) fetchNotifications();
    }, [isOpen]);

    const markAllRead = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.put('http://localhost:5000/api/notifications/read-all', {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications(notifications.map(n => ({ ...n, status: 'read' })));
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        }
    };

    const markRead = async (id) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/notifications/${id}/read`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications(notifications.map(n => n._id === id ? { ...n, status: 'read' } : n));
        } catch (error) {
            console.error('Failed to mark as read:', error);
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'daily_plan': return <BookOpen className="text-blue-500" size={16} />;
            case 'missed_session': return <AlertTriangle className="text-amber-500" size={16} />;
            case 'upcoming_exam': return <Clock className="text-red-500" size={16} />;
            default: return <Bell className="text-gray-500" size={16} />;
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2.5 text-gray-500 hover:bg-gray-100 hover:text-primary-600 rounded-full relative transition-colors"
            >
                <Bell size={22} />
                {Array.isArray(notifications) && notifications.some(n => n.status !== 'read') && (
                    <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
                )}
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                    <div className="absolute right-0 mt-3 w-80 bg-white/95 backdrop-blur-xl rounded-[2rem] shadow-xl border border-slate-200 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                            <h3 className="font-bold text-slate-800">Notifications ({unreadCount})</h3>
                            {unreadCount > 0 && (
                                <button
                                    onClick={markAllRead}
                                    className="text-xs font-bold text-cyan-600 hover:text-cyan-800 transition-colors uppercase tracking-wider"
                                >
                                    Mark all read
                                </button>
                            )}
                        </div>

                        <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                            {loading ? (
                                <div className="p-8 text-center text-slate-400 flex flex-col items-center">
                                    <Loader2 className="animate-spin mb-2 text-purple-600" />
                                    <span className="text-xs uppercase tracking-widest font-bold">Loading...</span>
                                </div>
                            ) : !Array.isArray(notifications) || notifications.length === 0 ? (
                                <div className="p-8 text-center text-slate-400">
                                    <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <BellOff size={20} />
                                    </div>
                                    <p className="text-sm font-medium">No notifications yet</p>
                                </div>
                            ) : (
                                notifications.map(n => (
                                    <div
                                        key={n._id}
                                        onClick={() => markRead(n._id)}
                                        className={`p-4 border-b border-slate-100 hover:bg-slate-50 transition-colors flex gap-4 cursor-pointer relative ${n.status !== 'read' ? 'bg-blue-50/50' : ''}`}
                                    >
                                        <div className={`mt-1 p-2 rounded-full h-fit ${n.type === 'alert' ? 'bg-red-100 text-red-600' :
                                            n.type === 'success' ? 'bg-green-100 text-green-600' :
                                                'bg-cyan-100 text-cyan-600'
                                            }`}>
                                            <Bell size={16} />
                                        </div>
                                        <div>
                                            <p className={`text-sm ${n.status !== 'read' ? 'text-slate-900 font-bold' : 'text-slate-500'}`}>{n.message}</p>
                                            <p className="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-wider">{new Date(n.createdAt).toLocaleDateString()}</p>
                                        </div>
                                        {n.status !== 'read' && (
                                            <div className="absolute right-4 top-1/2 -translate-y-1/2 w-2 h-2 bg-cyan-500 rounded-full shadow-sm" />
                                        )}
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="p-0">
                            <button
                                onClick={() => navigate('/settings')}
                                className="w-full py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-800 hover:bg-slate-50 transition-all border-t border-slate-200"
                            >
                                View Settings
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default NotificationDropdown;
