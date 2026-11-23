import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { forgotPasswordApi, getError } from '../api/authApi';
import AuthShell from '../components/auth/AuthShell';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

// Page where the user asks for a password-reset email.
export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  // Sends the reset request and shows the "check your email" message.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await forgotPasswordApi(email);
      setSent(true);
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title={sent ? 'Check your email' : "Can't log in?"}>
      {sent ? (
        <p className="text-sm text-muted text-center">
          If an account exists for <b className="text-fg">{email}</b>, we sent a link to reset your password. It is valid for 30 minutes.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-muted">We'll send a recovery link to your email.</p>
          <Input label="Email" type="email" required placeholder="Enter your email"
            value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" loading={loading} className="w-full">Send recovery link</Button>
        </form>
      )}
      <p className="text-center text-sm mt-6"><Link to="/login" className="text-brand hover:underline">Back to log in</Link></p>
    </AuthShell>
  );
}