import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle, Clock, TrendingUp, XCircle, Trash2 } from 'lucide-react';
import axios from 'axios';
import { getToken } from '../../services/authService';

const DebtWidget = () => {
    const [debts, setDebts] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchDebt = async () => {
        try {
            const token = getToken();
            const res = await axios.get('http://localhost:5000/api/debt', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setDebts(res.data);
        } catch (err) {
            console.error("Failed to fetch debt", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDebt();
    }, []);

    const handleForgive = async (id) => {
        if (!window.confirm("Are you sure you want to forgive this debt? It won't be rescheduled.")) return;
        try {
            const token = getToken();
            await axios.put(`http://localhost:5000/api/debt/${id}/forgive`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchDebt(); // Refresh list
        } catch (err) {
            console.error("Failed to forgive debt", err);
        }
    };

    if (loading) return null;
    if (debts.length === 0) return (
        <div className="glass-panel p-6 border-l-4 border-neon-lime flex items-center justify-between animate-in fade-in">
            <div>
                <h3 className="text-slate-800 font-bold text-lg">Debt Free!</h3>
                <p className="text-slate-500 text-sm">You are completely caught up. Great job!</p>
            </div>
            <div className="bg-neon-lime/20 p-3 rounded-full">
                <CheckCircle size={24} className="text-neon-lime" />
            </div>
        </div>
    );

    const totalMinutes = debts.reduce((acc, curr) => acc + curr.minutesOwed, 0);

    return (
        <div className="glass-panel p-6 border-l-4 border-neon-red animate-in fade-in">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h3 className="text-slate-800 font-bold text-lg flex items-center gap-2">
                        <AlertTriangle size={20} className="text-neon-red" />
                        Study Debt
                    </h3>
                    <p className="text-slate-500 text-sm">You have <span className="text-neon-red font-bold">{totalMinutes} mins</span> to recover.</p>
                </div>
                <div className="text-right">
                    <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">Status</span>
                    <div className="text-neon-red font-bold animate-pulse">RECOVERY MODE</div>
                </div>
            </div>

            <div className="space-y-3">
                {debts.map(debt => (
                    <div key={debt._id} className="bg-deep-space/50 p-3 rounded-lg flex items-center justify-between border border-white/5 group relative">
                        <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${debt.severityScore > 5 ? 'bg-neon-red' : 'bg-neon-orange'}`}></div>
                            <div>
                                <p className="text-slate-800 font-medium text-sm">{debt.subject?.name}</p>
                                <p className="text-xs text-slate-500">Severity: {debt.severityScore}/10</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2 text-slate-600 font-mono text-sm">
                                <Clock size={14} />
                                {debt.minutesOwed}m
                            </div>
                            <button
                                onClick={() => handleForgive(debt._id)}
                                className="p-1.5 hover:bg-white/10 rounded-full text-gray-500 hover:text-neon-red transition-all"
                                title="Forgive Debt"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-4 pt-4 border-t border-white/10 text-center flex flex-col gap-2">
                <p className="text-xs text-gray-500 italic">
                    AI will schedule recovery sessions automatically.
                </p>
                <button
                    onClick={async () => {
                        try {
                            const token = getToken();
                            await axios.post('http://localhost:5000/api/debt/seed', {}, {
                                headers: { Authorization: `Bearer ${token}` }
                            });
                            fetchDebt();
                        } catch (err) {
                            console.error(err);
                            alert("Failed to seed debt. Make sure you have subjects.");
                        }
                    }}
                    className="text-[10px] text-gray-600 hover:text-neon-cyan underline"
                >
                    (Demo: Simulate 3 Missed Sessions)
                </button>
            </div>
        </div>
    );
};
export default DebtWidget;
