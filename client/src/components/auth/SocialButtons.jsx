import { useDispatch } from 'react-redux';
import { useGoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';
import { googleLoginApi, getError } from '../../api/authApi';
import { setUser } from '../../features/authSlice';

// Google "G" logo.
const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.28v3.09A12 12 0 0 0 12 24z" />
    <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.28V6.63H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.37l3.99-3.09z" />
    <path fill="#EA4335" d="M12 4.77c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.63l3.99 3.09C6.22 6.88 8.87 4.77 12 4.77z" />
  </svg>
);

// Microsoft four-square logo.
const MicrosoftIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="1" y="1" width="10" height="10" fill="#F25022" /><rect x="13" y="1" width="10" height="10" fill="#7FBA00" />
    <rect x="1" y="13" width="10" height="10" fill="#00A4EF" /><rect x="13" y="13" width="10" height="10" fill="#FFB900" />
  </svg>
);

const btn = 'w-full h-10 rounded-md border border-field bg-surface text-fg text-sm font-semibold flex items-center justify-center gap-2 hover:bg-surface-2 transition';

// "Or continue with" buttons: Google works now, Microsoft is a placeholder.
export default function SocialButtons() {
  const dispatch = useDispatch();

  const googleLogin = useGoogleLogin({
    // Sends the Google token to our server and stores the returned user.
    onSuccess: async (res) => {
      try {
        const { data } = await googleLoginApi(res.access_token);
        dispatch(setUser(data.user));
      } catch (err) {
        toast.error(getError(err));
      }
    },
    onError: () => toast.error('Google sign-in was cancelled'),
  });

  // Starts Google login, or warns when the client id is missing.
  const handleGoogle = () => {
    if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) return toast.error('Set VITE_GOOGLE_CLIENT_ID in client/.env');
    googleLogin();
  };

  return (
    <div className="space-y-3">
      <p className="text-center text-sm text-muted">Or continue with:</p>
      <button type="button" onClick={handleGoogle} className={btn}><GoogleIcon /> Google</button>
      <button type="button" onClick={() => toast('Microsoft login is coming soon')} className={btn}><MicrosoftIcon /> Microsoft</button>
    </div>
  );
}

