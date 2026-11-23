import { useEffect, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { verifyEmailApi, resendCodeApi, getError } from '../api/authApi';
import { setUser } from '../features/authSlice';
import AuthShell from '../components/auth/AuthShell';
import OtpInput from '../components/auth/OtpInput';
import Button from '../components/common/Button';

// Screen where the user enters the 6-digit code sent to their email.
export default function VerifyEmail() {
  const dispatch = useDispatch();
  const [params] = useSearchParams();
  const email = params.get('email') || '';
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(30);

  // Counts down the wait time before the resend link is enabled.
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  if (!email) return <Navigate to="/register" replace />;

  // Verifies the code and logs the user in.
  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await verifyEmailApi({ email, code });
      toast.success('Email verified. Welcome to SprintMate!');
      dispatch(setUser(data.user));
    } catch (err) {
      toast.error(getError(err));
      setLoading(false);
    }
  };

  // Requests a new code and restarts the cooldown.
  const handleResend = async () => {
    try {
      await resendCodeApi(email);
      toast.success('A new code was sent');
      setCooldown(30);
    } catch (err) {
      toast.error(getError(err));
    }
  };

  return (
    <AuthShell title="We've emailed you a code">
      <form onSubmit={handleVerify} className="space-y-4">
        <p className="text-sm text-muted">To complete your account setup, enter the code we sent to:</p>
        <p className="text-sm font-bold text-fg break-all">{email}</p>
        <div>
          <span className="block text-xs font-semibold text-muted mb-1">Verification code</span>
          <OtpInput value={code} onChange={setCode} />
        </div>
        <Button type="submit" loading={loading} disabled={code.length !== 6} className="w-full">Verify</Button>
        <p className="text-center text-sm">
          {cooldown > 0 ? (
            <span className="text-muted">Resend email in {cooldown}s</span>
          ) : (
            <button type="button" onClick={handleResend} className="text-brand hover:underline">Didn't receive an email? Resend email</button>
          )}
        </p>
      </form>
    </AuthShell>
  );
}