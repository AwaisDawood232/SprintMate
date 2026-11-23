import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { loginApi, getError } from '../api/authApi';
import { setUser } from '../features/authSlice';
import AuthShell from '../components/auth/AuthShell';
import PasswordInput from '../components/auth/PasswordInput';
import SocialButtons from '../components/auth/SocialButtons';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

// Two-step login page: email first, then password.
export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Moves from the email step to the password step.
  const handleEmailStep = (e) => {
    e.preventDefault();
    setStep('password');
  };

  // Sends the login request; unverified users are sent to the code screen.
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await loginApi({ email, password });
      dispatch(setUser(data.user));
    } catch (err) {
      if (err.response?.data?.needsVerification) {
        toast('We sent you a new verification code');
        navigate(`/verify-email?email=${encodeURIComponent(email)}`);
      } else {
        toast.error(getError(err));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Log in to continue">
      {step === 'email' ? (
        <form onSubmit={handleEmailStep} className="space-y-4">
          <Input label="Email" type="email" required placeholder="Enter your email" autoComplete="email"
            value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" className="w-full">Continue</Button>
        </form>
      ) : (
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="text-sm">
            <span className="text-fg font-semibold">{email}</span>{' '}
            <button type="button" onClick={() => setStep('email')} className="text-brand hover:underline">Change</button>
          </div>
          <PasswordInput value={password} onChange={setPassword} />
          <Button type="submit" loading={loading} className="w-full">Log in</Button>
          <div className="text-center">
            <Link to="/forgot-password" className="text-sm text-brand hover:underline">Forgot password?</Link>
          </div>
        </form>
      )}

      <div className="mt-6"><SocialButtons /></div>

      <p className="text-center text-sm text-brand mt-6">
        <Link to="/forgot-password" className="hover:underline">Can't log in?</Link>
        <span className="text-muted"> • </span>
        <Link to="/register" className="hover:underline">Create an account</Link>
      </p>
    </AuthShell>
  );
}