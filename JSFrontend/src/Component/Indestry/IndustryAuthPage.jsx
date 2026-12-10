import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import bg from './assests/bg.png';
import logo from './assests/logo.svg';
import { registerOrganization, loginOrganization } from './Config/PublicApi';

const emptyForm = {
    companyName: '',
    email: '',
    password: '',
    confirmPassword: ''
};

// Default API handlers, used when the parent doesn't pass onLogin / onRegister
const defaultLogin = async (payload) => {
    const { data } = await loginOrganization(payload);
    if (data?.token) {
        localStorage.setItem('token', data.token);
    }
    localStorage.setItem('organization', JSON.stringify(data));
    return data;
};

const defaultRegister = async (payload) => {
    const { data } = await registerOrganization(payload);
    return data;
};

// Pull a readable message out of an Axios or generic error
const getErrorMessage = (err) => {
    const data = err?.response?.data;
    if (typeof data === 'string' && data.trim()) return data;
    if (data?.message) return data.message;
    if (err?.response?.status === 401) return 'Invalid email or password.';
    if (err?.response?.status === 409) return 'An account with this email already exists.';
    if (err?.code === 'ERR_NETWORK') return 'Cannot reach the server. Please check your connection.';
    return err?.message || 'Something went wrong. Please try again.';
};

const IndustryAuthPage = ({
    isLogin = true,
    onLogin,
    onRegister
}) => {
    const navigate = useNavigate();

    const [view, setView] = useState(isLogin ? 'login' : 'signup');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [form, setForm] = useState(emptyForm);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (view === 'signup' && !form.companyName.trim()) {
            setError('Please enter your company name.');
            return;
        }

        if (!form.email.trim() || !form.password) {
            setError('Please fill in all required fields.');
            return;
        }

        if (view === 'signup' && form.password !== form.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        try {
            setLoading(true);

            if (view === 'login') {
                const handler = onLogin || defaultLogin;

                await handler({
                    email: form.email.trim(),
                    password: form.password
                });

                navigate('/Industry/dashboard');

            } else {
                const handler = onRegister || defaultRegister;

                await handler({
                    companyName: form.companyName.trim(),
                    email: form.email.trim(),
                    password: form.password
                });

                setForm(emptyForm);
                setView('login');
                setSuccess('Account created successfully. Please log in.');
            }

        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen flex flex-col overflow-hidden">

            {/* Background */}
            <div
                className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat opacity-50"
                style={{ backgroundImage: `url(${bg})` }}
            />

            {/* Header */}
            <header className="relative z-10 w-full bg-white border-b border-gray-200">
                <div className="max-w-6xl mx-auto flex items-center px-6 py-3 gap-3">

                    <img
                        src={logo}
                        alt="JanSamadhan"
                        className="w-10 h-10 object-contain"
                    />

                    <div className="leading-tight">
                        <p className="text-lg font-semibold text-green-900">
                            JanSamadhan
                        </p>
                        <p className="text-xs text-gray-500">
                            Industry Partner Portal
                        </p>
                    </div>

                </div>
            </header>

            {/* Main */}
            <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">

                <div className="w-full max-w-md bg-white rounded-2xl shadow-lg px-8 py-10">

                    {error && (
                        <div className="mb-4 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="mb-4 rounded-md bg-green-50 border border-green-200 text-green-700 text-sm px-3 py-2">
                            {success}
                        </div>
                    )}

                    {/* Heading */}
                    <h1 className="text-2xl font-bold text-green-900 text-center">
                        {view === 'login'
                            ? 'Welcome Back'
                            : 'Create Industry Account'}
                    </h1>

                    <p className="text-sm text-gray-500 text-center mt-2 mb-6">
                        {view === 'login'
                            ? 'Sign in to access your assigned projects and upload work photos.'
                            : 'Create your account to participate in community projects.'}
                    </p>

                    {/* Form */}
                    <form className="space-y-4" onSubmit={handleSubmit}>

                        {/* Company Name (signup only) */}
                        {view === 'signup' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Company Name
                                </label>

                                <input
                                    type="text"
                                    name="companyName"
                                    value={form.companyName}
                                    onChange={handleChange}
                                    placeholder="Enter your company name"
                                    required
                                    disabled={loading}
                                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 disabled:bg-gray-100"
                                />
                            </div>
                        )}

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email Address
                            </label>

                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="Enter your email"
                                required
                                disabled={loading}
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 disabled:bg-gray-100"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Password
                            </label>

                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="Enter password"
                                    required
                                    disabled={loading}
                                    className="w-full border border-gray-300 rounded-md px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 disabled:bg-gray-100"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(v => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                                >
                                    {showPassword
                                        ? <EyeOff className="w-4 h-4" />
                                        : <Eye className="w-4 h-4" />
                                    }
                                </button>
                            </div>
                        </div>

                        {/* Confirm Password */}
                        {view === 'signup' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Confirm Password
                                </label>

                                <div className="relative">
                                    <input
                                        type={showConfirm ? 'text' : 'password'}
                                        name="confirmPassword"
                                        value={form.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="Re-enter password"
                                        required
                                        disabled={loading}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 disabled:bg-gray-100"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowConfirm(v => !v)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    >
                                        {showConfirm
                                            ? <EyeOff className="w-4 h-4" />
                                            : <Eye className="w-4 h-4" />
                                        }
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Login / Register button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-green-900 hover:bg-green-800 text-white font-medium py-2.5 rounded-full transition-colors disabled:opacity-50"
                        >
                            {loading
                                ? 'Please wait...'
                                : view === 'login'
                                    ? 'Login'
                                    : 'Create Account'
                            }
                        </button>

                        {/* Toggle */}
                        <p className="text-center text-sm text-gray-600 pt-2">
                            {view === 'login'
                                ? "Don't have an account? "
                                : 'Already have an account? '
                            }

                            <button
                                type="button"
                                onClick={() => {
                                    setView(view === 'login' ? 'signup' : 'login');
                                    setError('');
                                    setSuccess('');
                                    setForm(emptyForm);
                                }}
                                className="text-green-800 font-medium hover:underline"
                            >
                                {view === 'login' ? 'Sign Up' : 'Login'}
                            </button>
                        </p>

                    </form>

                    <p className="text-center text-xs text-gray-400 mt-6">
                        Your information is securely protected.
                    </p>

                </div>
            </main>

            <footer className="relative z-10 text-center text-xs text-gray-400 py-4">
                © 2026 JanSamadhan
            </footer>

        </div>
    );
};

export default IndustryAuthPage;