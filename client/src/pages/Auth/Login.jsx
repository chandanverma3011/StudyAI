import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { Sparkles, AlertCircle, Loader2 } from 'lucide-react';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await login(formData);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">

                {/* Visual Side */}
                <div className="hidden md:flex flex-col justify-center text-white space-y-8 p-12 bg-gradient-to-br from-fuchsia-600 to-pink-600 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-900/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

                    <div className="relative z-10">
                        <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg animate-float mb-6">
                            <Sparkles size={32} className="text-white" />
                        </div>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center text-xl">
                                🎓
                            </div>
                            <h1 className="text-2xl font-black text-white tracking-tight">
                                <span className="text-cyan-200">Study</span>AI
                            </h1>
                        </div>
                        <div>
                            <h1 className="text-5xl font-black mb-6 leading-tight text-white drop-shadow-md">
                                Master Your<br />Study Universe
                            </h1>
                            <p className="text-xl text-pink-100 font-medium leading-relaxed max-w-md">
                                Join thousands of students using AI to orbit their goals and conquer exams.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 pt-8">
                            <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 hover:bg-white/20 transition-colors">
                                <h3 className="text-2xl font-bold text-white mb-1">94%</h3>
                                <p className="text-sm text-pink-100">Improvement Rate</p>
                            </div>
                            <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 hover:bg-white/20 transition-colors">
                                <h3 className="text-2xl font-bold text-white mb-1">24/7</h3>
                                <p className="text-sm text-pink-100">AI Support</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Login Form Side */}
                <div className="bg-white/80 backdrop-blur-xl p-8 md:p-12 rounded-[2.5rem] border border-white/40 shadow-xl flex flex-col justify-center">
                    <div className="mb-10">
                        <h2 className="text-3xl font-bold text-slate-800 mb-3">Welcome Back! 🚀</h2>
                        <p className="text-slate-500">Enter your credentials to access your dashboard.</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600">
                            <AlertCircle size={20} />
                            <p className="text-sm font-medium">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Input
                            placeholder="Email Address"
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                        />

                        <Input
                            placeholder="Password"
                            type="password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                        />

                        <div className="flex items-center justify-end">
                            <a href="#" className="text-sm font-bold text-purple-600 hover:text-purple-800 transition-colors">
                                Forgot Password?
                            </a>
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 text-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:shadow-lg hover:shadow-purple-200 text-white border-none"
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <Loader2 className="animate-spin" size={20} /> Authenticating...
                                </span>
                            ) : 'Launch Dashboard'}
                        </Button>
                    </form>

                    <p className="mt-8 text-center text-slate-500 text-sm">
                        Don't have an account?{' '}
                        <span
                            onClick={() => navigate('/register')}
                            className="font-bold text-purple-600 hover:text-purple-800 cursor-pointer transition-colors"
                        >
                            Create Account
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
