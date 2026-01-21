import React from 'react';

const Input = ({ label, type = 'text', name, value, onChange, placeholder, error, className = '' }) => {
    return (
        <div className={`flex flex-col mb-5 ${className}`}>
            {label && <label className="text-sm font-semibold text-gray-700 mb-2 ml-1">{label}</label>}
            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className={`px-4 py-3 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all duration-200 placeholder-slate-400 text-slate-800 hover:bg-white ${error
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                    : 'focus:border-cyan-500'
                    }`}
            />
            {error && <span className="text-xs text-red-500 mt-1 ml-1 font-medium">{error}</span>}
        </div>
    );
};

export default Input;
