import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/ui/Button';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { signIn, devLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { error } = await signIn(email, password);
      if (error) throw error;
      navigate('/dashboard');
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
        <h2 className="text-3xl font-extrabold text-brand-dark mb-6 text-center">Welcome Back</h2>
        
        {error && <div className="bg-red-50 text-red-500 p-3 rounded-md mb-4 text-sm">{error}</div>}
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input 
              type="email" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-mint/50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input 
              type="password" 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-mint/50"
            />
          </div>
          
          <Button type="submit" variant="primary" disabled={loading} className="mt-2 w-full">
            {loading ? 'Logging in...' : 'Login'}
          </Button>

          {/* DEVELOPMENT ONLY BUTTON */}
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => { devLogin(); navigate('/dashboard'); }} 
            className="w-full border-dashed border-2 text-slate-500 hover:text-slate-700 bg-slate-50 hover:bg-slate-100 mt-2"
          >
            🛠️ Dev: Skip to Dashboard
          </Button>
        </form>
        
        <p className="mt-6 text-center text-slate-500 text-sm">
          Don't have an account? <Link to="/signup" className="text-brand-mint font-medium hover:underline">Sign up</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
