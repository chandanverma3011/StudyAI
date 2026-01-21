import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { Sparkles } from 'lucide-react';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await axios.post('http://localhost:5000/api/auth/register', {
                name,
                email,
                password
            });

            if (response.data.token) {
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('user', JSON.stringify(response.data));
                navigate('/');
            }
        } catch (err) {
            console.error('Registration error:', err);
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">

                {/* Visual Side */}
                <div className="hidden md:flex flex-col justify-center text-white space-y-8 p-12 bg-gradient-to-br from-pink-600 to-rose-500 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-900/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

                    <div className="relative z-10">
                        <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg animate-pulse-slow mb-6">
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
                                Start Your<br />Journey Today
                            </h1>
                            <p className="text-xl text-pink-100 font-medium leading-relaxed max-w-md">
                                Create your personalized AI study plan and achieve your academic dreams.
                            </p>
                        </div>

                        <div className="flex gap-4 pt-4">
                            <div className="h-1 w-12 bg-white rounded-full"></div>
                            <div className="h-1 w-12 bg-white/30 rounded-full"></div>
                            <div className="h-1 w-12 bg-white/30 rounded-full"></div>
                        </div>
                    </div>
                </div>

                {/* Register Form Side */}
                <div className="bg-white/80 backdrop-blur-xl p-8 md:p-12 rounded-[2.5rem] border border-white/40 shadow-xl flex flex-col justify-center">
                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-slate-800 mb-3">Create Account ✨</h2>
                        <p className="text-slate-500">Join us to unlock your full potential.</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600">
                            <AlertCircle size={20} />
                            <p className="text-sm font-medium">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <Input
                            placeholder="Full Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />

                        <Input
                            placeholder="Email Address"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <Input
                            placeholder="Password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 text-lg bg-gradient-to-r from-pink-600 to-rose-500 hover:shadow-lg hover:shadow-pink-200 mt-4 text-white border-none"
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <Loader2 className="animate-spin" size={20} /> Creating Account...
                                </span>
                            ) : 'Get Started Now'}
                        </Button>
                    </form>

                    <p className="mt-8 text-center text-slate-500 text-sm">
                        Already have an account?{' '}
                        <span
                            onClick={() => navigate('/login')}
                            className="font-bold text-pink-600 hover:text-pink-800 cursor-pointer transition-colors"
                        >
                            Log In
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
