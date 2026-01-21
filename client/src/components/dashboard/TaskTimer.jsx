import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, CheckCircle } from 'lucide-react';

const TaskTimer = ({ initialMinutes, onComplete }) => {
    const [secondsRemaining, setSecondsRemaining] = useState(initialMinutes * 60);
    const [isActive, setIsActive] = useState(false);
    const timerRef = useRef(null);

    useEffect(() => {
        if (isActive && secondsRemaining > 0) {
            timerRef.current = setInterval(() => {
                setSecondsRemaining((prev) => prev - 1);
            }, 1000);
        } else if (secondsRemaining === 0) {
            setIsActive(false);
            if (timerRef.current) clearInterval(timerRef.current);
            if (onComplete) onComplete();
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isActive, secondsRemaining, onComplete]);

    const toggleTimer = (e) => {
        e.stopPropagation();
        setIsActive(!isActive);
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const percentage = ((initialMinutes * 60 - secondsRemaining) / (initialMinutes * 60)) * 100;

    return (
        <div className="flex flex-col gap-2">
            <div className={`flex items-center gap-3 px-4 py-2 rounded-2xl border transition-all duration-300 ${isActive
                ? 'bg-cyan-50 border-cyan-200 shadow-inner'
                : secondsRemaining === 0
                    ? 'bg-green-50 border-green-200'
                    : 'bg-white border-slate-200 shadow-sm'
                }`}>
                <div className="flex items-center pr-3 border-r border-slate-200">
                    <button
                        onClick={toggleTimer}
                        disabled={secondsRemaining === 0}
                        className={`p-1.5 rounded-full transition-all active:scale-90 ${isActive ? 'bg-amber-100 text-amber-600' : 'bg-cyan-100 text-cyan-600 hover:bg-cyan-200'
                            } ${secondsRemaining === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                        title={isActive ? 'Pause' : 'Start'}
                    >
                        {isActive ? <Pause size={16} /> : <Play size={16} fill="currentColor" />}
                    </button>
                </div>

                <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                        <span className={`text-sm font-black tabular-nums transition-colors ${isActive ? 'text-cyan-600 animate-pulse' : 'text-slate-700'
                            }`}>
                            {formatTime(secondsRemaining)}
                        </span>
                        {secondsRemaining === 0 && (
                            <CheckCircle size={14} className="text-green-500" />
                        )}
                    </div>
                    {/* Tiny Progress Bar */}
                    <div className="h-1 w-20 bg-slate-100 rounded-full overflow-hidden mt-0.5">
                        <div
                            className={`h-full transition-all duration-500 rounded-full ${secondsRemaining === 0 ? 'bg-green-500' : 'bg-cyan-500'
                                }`}
                            style={{ width: `${percentage}%` }}
                        ></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TaskTimer;
