import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Calendar, BookOpen, BarChart2, MessageSquare, Settings, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
    const { logout } = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: BookOpen, label: 'Subjects', path: '/subjects' },
        { icon: Calendar, label: 'Schedule', path: '/schedule' },
        { icon: BarChart2, label: 'Analytics', path: '/analytics' },
        { icon: MessageSquare, label: 'AI Assistant', path: '/chat' },
        { icon: Settings, label: 'Settings', path: '/settings' },
    ];

    return (
        <>
            {/* Mobile Menu Button */}
            <button
                className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white text-cyan-600 border border-cyan-200 rounded-lg shadow-lg"
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar Container */}
            <aside className={`
                fixed lg:sticky top-0 left-0 z-40 h-screen w-72 
                bg-white/80 backdrop-blur-xl border-r border-slate-200 shadow-xl
                transition-transform duration-300 ease-in-out
                ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                flex flex-col py-6
            `}>
                <div className="px-8 mb-8">
                    <h1 className="text-3xl font-black text-slate-800 flex items-center gap-3 tracking-tight">
                        <span className="text-cyan-600">Study</span>AI <span className="text-2xl">🎓</span>
                    </h1>
                    <div className="h-1 w-12 bg-cyan-500/30 rounded-full mt-3"></div>
                </div>

                <nav className="flex-1 px-4 space-y-3">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group relative overflow-hidden ${isActive
                                    ? 'bg-gradient-to-r from-cyan-50 to-blue-50 text-cyan-700 font-bold border border-cyan-200 shadow-sm'
                                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'
                                }`
                            }
                        >
                            <item.icon size={22} className={`relative z-10 transition-transform duration-300 group-hover:scale-110 ${({ isActive }) => isActive ? 'text-cyan-600' : 'text-slate-400 group-hover:text-purple-500'}`} />
                            <span className="relative z-10">{item.label}</span>
                            {/* Hover Glow Effect */}
                            <div className="absolute inset-0 bg-gradient-to-r from-purple-50 via-purple-100 to-purple-50 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out opacity-0 group-hover:opacity-100" />
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 mx-4 border-t border-slate-200">
                    <button
                        onClick={logout}
                        className="flex items-center gap-4 px-5 py-4 w-full text-left text-rose-500 hover:bg-rose-50 hover:text-rose-600 rounded-2xl transition-all duration-300 font-bold group border border-transparent hover:border-rose-100"
                    >
                        <LogOut size={22} className="group-hover:-translate-x-1 transition-transform" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
