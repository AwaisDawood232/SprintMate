import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Mail, ShieldCheck, UserCog } from 'lucide-react';
import { updateProfileApi, changePasswordApi, getError } from '../api/authApi';
import { setUser } from '../features/authSlice';
import Avatar from '../components/common/Avatar';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import PasswordInput from '../components/auth/PasswordInput';

// Profile page: edit your details, email notifications and password.
export default function Profile() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [form, setForm] = useState({ name: user.name, jobTitle: user.jobTitle || '' });
  const [saving, setSaving] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [changing, setChanging] = useState(false);
  const emailOn = user.emailNotifications !== false;

  // Saves name and job title.
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await updateProfileApi(form);
      dispatch(setUser(data.user));
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setSaving(false);
    }
  };

  // Turns email notifications on or off right away.
  const toggleEmail = async () => {
    try {
      const { data } = await updateProfileApi({ emailNotifications: !emailOn });
      dispatch(setUser(data.user));
      toast.success(data.user.emailNotifications ? 'Email notifications on' : 'Email notifications off');
    } catch (err) {
      toast.error(getError(err));
    }
  };

  // Changes the password after checking the current one.
  const handlePassword = async (e) => {
    e.preventDefault();
    setChanging(true);
    try {
      await changePasswordApi(passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      toast.success('Password updated');
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setChanging(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="flex items-center gap-3 text-2xl font-bold">
        <span className="h-10 w-10 rounded-xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center"><UserCog size={20} /></span>
        Profile and settings
      </h1>

      <section className="animate-fade-up rounded-xl border border-line bg-surface p-4 sm:p-5">
        <div className="flex items-center gap-4 mb-5">
          <Avatar user={user} size={60} />
          <div className="min-w-0">
            <p className="font-semibold truncate">{user.name}</p>
            <p className="text-sm text-muted truncate">{user.email}</p>
            <span className="inline-flex items-center gap-1 mt-1 rounded bg-brand/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-brand"><ShieldCheck size={11} /> {user.role}</span>
          </div>
        </div>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Full name" required maxLength={60} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Job title" maxLength={80} placeholder="e.g. Frontend developer" value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} />
          <Input label="Email" disabled value={user.email} />
          <Button type="submit" loading={saving}>Save changes</Button>
        </form>
      </section>

      <section className="animate-fade-up rounded-xl border border-line bg-surface p-4 sm:p-5">
        <h2 className="font-semibold mb-3 flex items-center gap-2"><Mail size={18} className="text-brand" /> Notifications</h2>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Email me about my work</p>
            <p className="text-xs text-muted">When I am assigned an issue, someone comments on my issue, or I am added to a project.</p>
          </div>
          <button
            role="switch"
            aria-checked={emailOn}
            onClick={toggleEmail}
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${emailOn ? 'bg-brand' : 'bg-slate-400'}`}
          >
            <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${emailOn ? 'translate-x-5' : ''}`} />
          </button>
        </div>
      </section>

      {user.authProvider === 'local' && (
        <section className="animate-fade-up rounded-xl border border-line bg-surface p-4 sm:p-5">
          <h2 className="font-semibold mb-3">Change password</h2>
          <form onSubmit={handlePassword} className="space-y-4">
            <PasswordInput
              label="Current password"
              value={passwords.currentPassword}
              onChange={(v) => setPasswords((p) => ({ ...p, currentPassword: v }))}
            />
            <PasswordInput
              label="New password"
              placeholder="Create password"
              autoComplete="new-password"
              showStrength
              allowSuggest
              value={passwords.newPassword}
              onChange={(v) => setPasswords((p) => ({ ...p, newPassword: v }))}
            />
            <Button type="submit" loading={changing}>Update password</Button>
          </form>
        </section>
      )}
    </div>
  );
}


