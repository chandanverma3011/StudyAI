import React from 'react';
import { User, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import NotificationDropdown from './NotificationDropdown';

const Navbar = () => {
    const { user } = useAuth();

    return (
        <header className="sticky top-4 z-30 mx-4 lg:mx-8 mt-4 rounded-3xl glass-panel h-20 px-6 lg:px-8 flex items-center justify-between transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 border border-white/40">
            <div className="flex items-center gap-4 lg:hidden ml-12">
                {/* Spacer for mobile menu button */}
            </div>

            <div className="hidden lg:flex flex-col">
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                    Hello, <span className="text-cyan-600">{user?.name?.split(' ')[0] || 'Student'}</span> 🎓
                </h2>
                <p className="text-sm text-slate-600 font-medium tracking-wide">Ready to conquer the cosmos?</p>
            </div>

            <div className="flex items-center gap-4 lg:gap-8 flex-1 justify-end">
                {/* Search - Visible on Desktop */}
                <div className="hidden md:flex items-center bg-white/50 px-5 py-2.5 rounded-2xl border border-slate-200 focus-within:ring-2 focus-within:ring-cyan-500/50 focus-within:border-cyan-500 transition-all w-72 shadow-sm hover:shadow-md">
                    <Search size={18} className="text-slate-400 group-focus-within:text-cyan-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search your universe..."
                        className="bg-transparent border-none outline-none text-sm ml-3 w-full text-slate-700 placeholder-slate-400 font-medium"
                    />
                </div>

                <div className="relative">
                    <NotificationDropdown />
                </div>

                <div className="flex items-center gap-4 pl-6 border-l border-slate-200">
                    <div className="relative group cursor-pointer">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-400 to-purple-400 rounded-full opacity-75 group-hover:opacity-100 blur transition duration-500"></div>
                        <div className="relative w-11 h-11 bg-white rounded-full flex items-center justify-center text-slate-800 border border-white/50">
                            <span className="font-bold text-lg">{user?.name?.charAt(0) || 'U'}</span>
                        </div>
                    </div>
                    <div className="hidden md:block">
                        <p className="text-sm font-bold text-slate-800 leading-none mb-1 group-hover:text-cyan-600 transition-colors">{user?.name || 'User'}</p>
                        <p className="text-xs text-purple-600 font-bold tracking-wider uppercase">Pro Explorer</p>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
