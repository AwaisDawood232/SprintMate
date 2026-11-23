import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { registerApi, getError } from '../api/authApi';
import AuthShell from '../components/auth/AuthShell';
import PasswordInput from '../components/auth/PasswordInput';
import SocialButtons from '../components/auth/SocialButtons';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

// Sign-up page: creates the account, then asks the user to verify their email.
export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  // Updates one form field as the user types.
  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  // Sends the register request and opens the code verification screen.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await registerApi(form);
      toast.success('Verification code sent to your email');
      navigate(`/verify-email?email=${encodeURIComponent(form.email)}`);
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Sign up to continue">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Full name" required placeholder="Enter full name" autoComplete="name"
          value={form.name} onChange={(e) => setField('name', e.target.value)} />
        <Input label="Email" type="email" required placeholder="Enter your email" autoComplete="email"
          value={form.email} onChange={(e) => setField('email', e.target.value)} />
        <PasswordInput
          placeholder="Create password" autoComplete="new-password" showStrength allowSuggest
          value={form.password} onChange={(v) => setField('password', v)}
        />
        <p className="text-xs text-muted">By clicking "Sign up", you agree to the SprintMate terms and privacy policy.</p>
        <Button type="submit" loading={loading} className="w-full">Sign up</Button>
      </form>

      <div className="mt-6"><SocialButtons /></div>

      <p className="text-center text-sm mt-6">
        <Link to="/login" className="text-brand hover:underline">Already have an account? Log in</Link>
      </p>
    </AuthShell>
  );
}

