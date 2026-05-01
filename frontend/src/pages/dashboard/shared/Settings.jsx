import React, { useState } from 'react';
import { User, Building2, Mail, Shield, Bell, Lock, Save, Camera, Globe, Trash2 } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { useProfile } from '../../../hooks/useProfile';

const Settings = () => {
  const { user, profile } = useAuth();
  const { updateProfile } = useProfile();
  const toast = useToast();

  const [formData, setFormData] = useState({
    company_name: profile?.company_name || '',
    full_name: profile?.full_name || '',
    website: profile?.website || '',
    bio: profile?.bio || '',
    location: profile?.location || 'India',
  });

  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const handleSave = async () => {
    setSaving(true);
    const { error } = await updateProfile(formData);
    if (error) toast.error(`Failed to update: ${error}`);
    else toast.success('Profile updated successfully!');
    setSaving(false);
  };

  const tabs = [
    { id: 'profile', name: 'Profile', icon: <User size={18} /> },
    { id: 'security', name: 'Security', icon: <Lock size={18} /> },
    { id: 'notifications', name: 'Notifications', icon: <Bell size={18} /> },
  ];

  return (
    <div className="flex flex-col gap-8 w-full max-w-5xl mx-auto pb-20">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Settings</h1>
        <p className="text-slate-500 font-medium">Manage your account preferences and business profile</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Tabs */}
        <div className="w-full lg:w-64 flex lg:flex-col gap-2 p-1 bg-slate-100/50 rounded-2xl shrink-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-5 py-3.5 rounded-xl font-bold text-sm transition-all ${
                activeTab === tab.id 
                  ? 'bg-white text-brand-mint shadow-sm' 
                  : 'text-slate-500 hover:bg-white/50'
              }`}
            >
              {tab.icon} {tab.name}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 glass-card p-8 lg:p-10 !rounded-3xl border border-white/80 shadow-sm">
          {activeTab === 'profile' && (
            <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-right-4 duration-500">
              {/* Profile Header */}
              <div className="flex flex-col sm:flex-row items-center gap-6 pb-8 border-b border-slate-100">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-3xl bg-slate-100 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden">
                    {profile?.avatar_url ? (
                      <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <User size={40} className="text-slate-300" />
                    )}
                  </div>
                  <button className="absolute -bottom-2 -right-2 p-2 bg-brand-mint text-white rounded-xl shadow-lg border-2 border-white hover:scale-110 transition-all">
                    <Camera size={14} />
                  </button>
                </div>
                <div className="text-center sm:text-left">
                  <h3 className="text-xl font-black text-slate-800 tracking-tight">{profile?.company_name || 'Business Name'}</h3>
                  <p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-widest">{profile?.role} Account</p>
                  <p className="text-xs font-medium text-slate-400 mt-1">{user?.email}</p>
                </div>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Full Name</label>
                  <div className="flex items-center px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus-within:border-brand-mint focus-within:bg-white transition-all">
                    <User size={16} className="text-slate-400 mr-3" />
                    <input 
                      type="text" 
                      value={formData.full_name}
                      onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                      className="bg-transparent outline-none text-sm font-bold text-slate-700 w-full"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Company Name</label>
                  <div className="flex items-center px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus-within:border-brand-mint focus-within:bg-white transition-all">
                    <Building2 size={16} className="text-slate-400 mr-3" />
                    <input 
                      type="text" 
                      value={formData.company_name}
                      onChange={(e) => setFormData({...formData, company_name: e.target.value})}
                      className="bg-transparent outline-none text-sm font-bold text-slate-700 w-full"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Website</label>
                  <div className="flex items-center px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus-within:border-brand-mint focus-within:bg-white transition-all">
                    <Globe size={16} className="text-slate-400 mr-3" />
                    <input 
                      type="url" 
                      value={formData.website}
                      onChange={(e) => setFormData({...formData, website: e.target.value})}
                      className="bg-transparent outline-none text-sm font-bold text-slate-700 w-full"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Location</label>
                  <div className="flex items-center px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus-within:border-brand-mint focus-within:bg-white transition-all">
                    <Globe size={16} className="text-slate-400 mr-3" />
                    <select 
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                      className="bg-transparent outline-none text-sm font-bold text-slate-700 w-full"
                    >
                      <option>India</option>
                      <option>USA</option>
                      <option>Germany</option>
                      <option>China</option>
                    </select>
                  </div>
                </div>
                <div className="flex flex-col gap-2 md:col-span-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Company Bio / description</label>
                  <textarea 
                    value={formData.bio}
                    onChange={(e) => setFormData({...formData, bio: e.target.value})}
                    rows={4}
                    className="p-5 bg-slate-50 border border-slate-200 rounded-2xl focus-within:border-brand-mint focus-within:bg-white transition-all outline-none text-sm font-bold text-slate-700 resize-none"
                    placeholder="Tell us about your business..."
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 flex justify-end">
                <button 
                  onClick={handleSave}
                  disabled={saving}
                  className="px-8 py-3.5 bg-brand-mint text-white rounded-2xl font-black text-sm shadow-lg shadow-brand-mint/20 hover:bg-brand-mint/90 transition-all active:scale-95 flex items-center gap-2"
                >
                  {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Save size={18} /> Save Changes</>}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="bg-orange-50 border border-orange-100 p-6 rounded-2xl flex gap-4">
                <Shield className="text-orange-500 shrink-0" size={24} />
                <div>
                  <h4 className="text-sm font-black text-orange-800 uppercase tracking-widest mb-1">Two-Factor Authentication</h4>
                  <p className="text-xs font-bold text-orange-600/70 leading-relaxed">2FA is currently disabled. We highly recommend enabling it for manufacturer accounts to secure your transactions.</p>
                </div>
              </div>

              <div className="flex flex-col gap-6">
                <div>
                  <h3 className="text-lg font-black text-slate-800 mb-2 tracking-tight">Login Credentials</h3>
                  <p className="text-sm font-bold text-slate-400">Your registered email: <span className="text-slate-600">{user?.email}</span></p>
                </div>
                <button className="w-fit px-6 py-2.5 bg-slate-800 text-white rounded-xl font-bold text-xs shadow-md hover:bg-slate-900 transition-all">
                  Change Password
                </button>
              </div>

              <div className="pt-8 border-t border-slate-100">
                <h3 className="text-lg font-black text-red-500 mb-2 tracking-tight">Danger Zone</h3>
                <p className="text-xs font-bold text-slate-400 mb-4">Deleting your account will permanently erase all products, RFQs, and order history.</p>
                <button className="flex items-center gap-2 px-6 py-2.5 bg-red-50 text-red-500 rounded-xl font-black text-xs border border-red-100 hover:bg-red-500 hover:text-white transition-all">
                  <Trash2 size={16} /> Delete Account
                </button>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-right-4 duration-500">
               <h3 className="text-lg font-black text-slate-800 mb-4 tracking-tight">Email Notifications</h3>
               {[
                 { title: 'New RFQ Requests', desc: 'Get notified when a buyer sends a direct inquiry.' },
                 { title: 'Order Updates', desc: 'Alerts for shipping, delivery, and payment completion.' },
                 { title: 'Marketplace Trends', desc: 'Weekly reports on trending products and sourcing demands.' },
                 { title: 'Direct Messages', desc: 'Notifications for new customer chat messages.' }
               ].map((item, idx) => (
                 <div key={idx} className="flex items-center justify-between p-4 bg-slate-50/50 border border-slate-50 rounded-2xl">
                   <div>
                     <p className="text-sm font-black text-slate-800 tracking-tight">{item.title}</p>
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{item.desc}</p>
                   </div>
                   <div className="w-12 h-6 bg-brand-mint rounded-full relative shadow-inner cursor-pointer">
                     <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full transition-all" />
                   </div>
                 </div>
               ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
