import React, { useState, useRef } from 'react';
import {
  User,
  Building2,
  Shield,
  Bell,
  Lock,
  Save,
  Camera,
  Globe,
  LogOut,
  FileText,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { useProfile } from '../../../hooks/useProfile';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';

const NOTIF_OPTIONS = [
  { key: 'rfqs', title: 'RFQ Activity', desc: 'Alerts when new RFQs arrive or supplier quotes are submitted.' },
  { key: 'orders', title: 'Order Updates', desc: 'Status updates for processing, shipping, and delivery.' },
  { key: 'messages', title: 'Direct Messages', desc: 'Notifications for new buyer or supplier messages.' },
];

const SettingsContent = ({ user, profile, signOut }) => {
  const { updateProfile } = useProfile(user?.id);
  const toast = useToast();
  const avatarInputRef = useRef(null);

  const [formData, setFormData] = useState(() => ({
    company_name: profile?.company_name || '',
    full_name: profile?.full_name || '',
    gst_number: profile?.gst_number || user?.user_metadata?.gst_number || '',
    website: profile?.website || '',
    bio: profile?.bio || '',
    location: profile?.location || '',
    avatar_url: profile?.avatar_url || '',
  }));

  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [confirmSignOutOpen, setConfirmSignOutOpen] = useState(false);

  const prefKey = `biz_notif_prefs_${user?.id || 'default'}`;
  const [notifPrefs, setNotifPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem(prefKey);
      return saved ? JSON.parse(saved) : { rfqs: true, orders: true, messages: true };
    } catch {
      return { rfqs: true, orders: true, messages: true };
    }
  });

  const handleSave = async (e) => {
    e?.preventDefault();
    setSaving(true);
    const { error } = await updateProfile(user?.id, formData);
    if (error) toast.error(`Failed to update profile: ${error}`);
    else toast.success('Business profile saved.');
    setSaving(false);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only PNG, JPEG, or WebP images are allowed.');
      return;
    }
    if (file.size > 512 * 1024) {
      toast.error('Logo image must be under 512KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result;
      setFormData((prev) => ({ ...prev, avatar_url: dataUrl }));
      const { error } = await updateProfile(user?.id, { avatar_url: dataUrl });
      if (error) toast.error(error);
      else toast.success('Company logo updated.');
    };
    reader.readAsDataURL(file);
  };

  const handleToggleNotif = (key, title) => {
    setNotifPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(prefKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      toast.info(`${title} ${next[key] ? 'enabled' : 'disabled'}.`);
      return next;
    });
  };

  const handleSignOutConfirm = async () => {
    setConfirmSignOutOpen(false);
    await signOut();
    toast.info('Signed out of your session.');
  };

  const tabs = [
    { id: 'profile', name: 'Company Profile', icon: <Building2 size={16} /> },
    { id: 'notifications', name: 'Notifications', icon: <Bell size={16} /> },
    { id: 'security', name: 'Session & Access', icon: <Lock size={16} /> },
  ];

  const isValidGst = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(
    formData.gst_number || ''
  );

  return (
    <div className="flex flex-col gap-6 w-full max-w-5xl">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-brand-dark">Settings</h1>
        <p className="text-xs sm:text-sm text-brand-dark/60 mt-1">
          Manage your organization details, GSTIN verification, and workspace preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Tabs Rail */}
        <div className="lg:col-span-3 ledger-panel p-2 flex lg:flex-col gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`btn-tactile flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl font-semibold text-xs whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-brand-navy text-white'
                  : 'text-brand-dark/65 hover:bg-surface-subtle hover:text-brand-dark'
              }`}
            >
              <span className={activeTab === tab.id ? 'text-brand-mint-bright' : 'text-brand-dark/45'}>
                {tab.icon}
              </span>
              {tab.name}
            </button>
          ))}
        </div>

        {/* Main Settings Panel */}
        <div className="lg:col-span-9 ledger-panel p-6 sm:p-7">
          {activeTab === 'profile' && (
            <form onSubmit={handleSave} className="flex flex-col gap-6">
              {/* Organization Identity */}
              <div className="flex flex-col sm:flex-row items-center sm:items-center gap-5 pb-6 border-b border-brand-dark/8">
                <div className="relative">
                  <div className="size-20 rounded-2xl bg-surface-subtle border border-brand-dark/12 flex items-center justify-center overflow-hidden">
                    {formData.avatar_url ? (
                      <img src={formData.avatar_url} alt="Company logo" className="size-full object-cover" />
                    ) : (
                      <Building2 size={30} className="text-brand-dark/30" />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    aria-label="Upload company logo"
                    className="btn-tactile absolute -bottom-1.5 -right-1.5 size-8 bg-brand-mint hover:bg-brand-mint-dark text-white rounded-xl border-2 border-white flex items-center justify-center shadow-xs"
                  >
                    <Camera size={14} />
                  </button>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </div>

                <div className="text-center sm:text-left min-w-0">
                  <h2 className="font-display font-bold text-lg text-brand-dark truncate">
                    {formData.company_name || profile?.company_name || 'Organization Name'}
                  </h2>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-brand-mint-dark font-semibold mt-0.5">
                    {profile?.role || 'account'} workspace
                  </p>
                  <p className="text-xs text-brand-dark/55 mt-0.5 truncate">{user?.email}</p>
                </div>
              </div>

              {/* Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="set-full-name" className="text-xs font-semibold text-brand-dark/75">
                    Contact Person
                  </label>
                  <div className="relative">
                    <User size={15} className="text-brand-dark/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="set-full-name"
                      type="text"
                      value={formData.full_name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, full_name: e.target.value }))}
                      placeholder="Full name"
                      className="ledger-input pl-10"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="set-company" className="text-xs font-semibold text-brand-dark/75">
                    Company Name
                  </label>
                  <div className="relative">
                    <Building2 size={15} className="text-brand-dark/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="set-company"
                      type="text"
                      value={formData.company_name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, company_name: e.target.value }))}
                      placeholder="Registered legal entity name"
                      className="ledger-input pl-10"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="set-gst" className="text-xs font-semibold text-brand-dark/75">
                      Business GSTIN
                    </label>
                    {isValidGst && (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-brand-mint-dark bg-brand-sage-soft px-2 py-0.5 rounded-full border border-brand-mint/20">
                        <CheckCircle2 size={10} /> Valid format
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <FileText size={15} className="text-brand-dark/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="set-gst"
                      type="text"
                      value={formData.gst_number}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          gst_number: e.target.value.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 15),
                        }))
                      }
                      placeholder="15-character GSTIN"
                      maxLength={15}
                      className="ledger-input pl-10 font-mono uppercase tracking-wider"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="set-location" className="text-xs font-semibold text-brand-dark/75">
                    City &amp; Region
                  </label>
                  <div className="relative">
                    <MapPin size={15} className="text-brand-dark/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="set-location"
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
                      placeholder="e.g. Pune, Maharashtra"
                      className="ledger-input pl-10"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label htmlFor="set-website" className="text-xs font-semibold text-brand-dark/75">
                    Website
                  </label>
                  <div className="relative">
                    <Globe size={15} className="text-brand-dark/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="set-website"
                      type="url"
                      value={formData.website}
                      onChange={(e) => setFormData((prev) => ({ ...prev, website: e.target.value }))}
                      placeholder="https://yourcompany.com"
                      className="ledger-input pl-10"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label htmlFor="set-bio" className="text-xs font-semibold text-brand-dark/75">
                    Company Overview
                  </label>
                  <textarea
                    id="set-bio"
                    value={formData.bio}
                    onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
                    rows={3}
                    className="ledger-input resize-none"
                    placeholder="Describe your product lines, manufacturing capabilities, or sourcing scope..."
                  />
                </div>
              </div>

              <div className="pt-5 border-t border-brand-dark/8 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-tactile inline-flex items-center gap-2 px-5 py-2.5 bg-brand-mint hover:bg-brand-mint-dark text-white rounded-xl font-semibold text-xs shadow-xs disabled:opacity-60"
                >
                  {saving ? (
                    <span className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Save size={15} />
                  )}
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          )}

          {activeTab === 'notifications' && (
            <div className="flex flex-col gap-4">
              <div>
                <h2 className="font-display font-bold text-lg text-brand-dark">Alert Preferences</h2>
                <p className="text-xs text-brand-dark/55 mt-0.5">
                  Control which operational alerts are highlighted in your workspace
                </p>
              </div>

              <div className="flex flex-col gap-3 mt-1">
                {NOTIF_OPTIONS.map((item) => {
                  const enabled = Boolean(notifPrefs[item.key]);
                  return (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-4 p-4 bg-surface-subtle border border-brand-dark/8 rounded-xl"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-brand-dark">{item.title}</p>
                        <p className="text-xs text-brand-dark/55 mt-0.5">{item.desc}</p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        aria-label={item.title}
                        onClick={() => handleToggleNotif(item.key, item.title)}
                        className={`w-11 h-6 rounded-full relative transition-colors shrink-0 ${
                          enabled ? 'bg-brand-mint' : 'bg-brand-dark/20'
                        }`}
                      >
                        <span
                          className={`absolute top-1 size-4 bg-white rounded-full shadow-xs transition-transform duration-150 ${
                            enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="font-display font-bold text-lg text-brand-dark">Session &amp; Access</h2>
                <p className="text-xs text-brand-dark/55 mt-0.5">
                  Authentication status and active workspace credentials
                </p>
              </div>

              <div className="p-4 rounded-xl bg-surface-subtle border border-brand-dark/8 flex items-start gap-3.5">
                <div className="size-10 rounded-xl bg-brand-sage-soft border border-brand-mint/20 flex items-center justify-center text-brand-mint-dark shrink-0">
                  <Shield size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-brand-dark">Signed in as {user?.email}</p>
                  <p className="text-xs text-brand-dark/60 mt-1 leading-relaxed">
                    Role: <span className="font-mono uppercase font-semibold text-brand-dark">{profile?.role || 'user'}</span> ·{' '}
                    {profile?.verified
                      ? 'GSTIN verified on profile.'
                      : 'Add a valid 15-character GSTIN in Company Profile to display verified status.'}
                  </p>
                </div>
              </div>

              <div className="pt-5 border-t border-brand-dark/8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display font-bold text-sm text-brand-dark">End Active Session</h3>
                  <p className="text-xs text-brand-dark/55 mt-0.5">
                    Sign out and clear stored access credentials on this browser.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmSignOutOpen(true)}
                  className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 bg-red-50 hover:bg-red-600 text-red-700 hover:text-white rounded-xl font-semibold text-xs border border-red-200 self-start sm:self-auto"
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmSignOutOpen}
        onClose={() => setConfirmSignOutOpen(false)}
        onConfirm={handleSignOutConfirm}
        title="Sign Out?"
        message="This will end your current session and return you to the sign-in screen."
        confirmLabel="Sign Out"
        variant="danger"
      />
    </div>
  );
};

const Settings = () => {
  const { user, profile, signOut } = useAuth();
  return (
    <SettingsContent
      key={`${user?.id || 'anon'}-${profile?.gst_number || ''}`}
      user={user}
      profile={profile}
      signOut={signOut}
    />
  );
};

export default Settings;
