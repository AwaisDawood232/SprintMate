import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { resetPasswordApi, getError } from '../api/authApi';
import AuthShell from '../components/auth/AuthShell';
import PasswordInput from '../components/auth/PasswordInput';
import Button from '../components/common/Button';

// Page opened from the email link where the user chooses a new password.
export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Saves the new password and sends the user to the login page.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await resetPasswordApi(token, password);
      toast.success('Password updated. Please log in.');
      navigate('/login');
    } catch (err) {
      toast.error(getError(err));
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Choose a new password">
      <form onSubmit={handleSubmit} className="space-y-4">
        <PasswordInput label="New password" placeholder="Create password" autoComplete="new-password"
          showStrength allowSuggest value={password} onChange={setPassword} />
        <Button type="submit" loading={loading} className="w-full">Reset password</Button>
      </form>
      <p className="text-center text-sm mt-6"><Link to="/login" className="text-brand hover:underline">Back to log in</Link></p>
    </AuthShell>
  );
}