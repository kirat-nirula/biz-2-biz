import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../ui/Button';
import { useAuth } from '../../contexts/AuthContext';

const Navbar = () => {
  const navigate = useNavigate();
  const { session } = useAuth();

  return (
    <nav className="w-full flex justify-between items-center px-8 py-6 max-w-7xl mx-auto">
      <Link to="/" className="font-extrabold text-2xl flex items-center gap-2 text-brand-dark">
        <div className="w-6 h-6 rounded-full bg-[repeating-linear-gradient(0deg,#0f172a,#0f172a_2px,transparent_2px,transparent_4px)]"></div>
        B2B Marketplace
      </Link>
      
      <div className="hidden md:flex gap-10">
        <a href="#product" className="text-slate-700 font-medium hover:text-brand-mint transition-colors">Product</a>
        <a href="#partnering" className="text-slate-700 font-medium hover:text-brand-mint transition-colors">Partnering</a>
      </div>
      
      <div className="flex items-center gap-4">
        {session ? (
           <Button variant="outline" onClick={() => navigate('/dashboard')}>Dashboard</Button>
        ) : (
           <>
             <Button variant="outline" onClick={() => navigate('/login')}>Login</Button>
             <Button variant="primary" onClick={() => navigate('/signup')}>Sign Up</Button>
           </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
