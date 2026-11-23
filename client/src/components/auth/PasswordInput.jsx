import { useState } from 'react';
import { Eye, EyeOff, Sparkles, Copy, Check } from 'lucide-react';
import { generateStrongPassword, getPasswordStrength } from '../../utils/password';

const BAR_COLORS = ['', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-600'];

// Password field with show/hide eye, strength meter and a strong-password suggestion.
export default function PasswordInput({
  label = 'Password', value, onChange, showStrength = false, allowSuggest = false,
  placeholder = 'Enter password', autoComplete = 'current-password',
}) {
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(false);
  const strength = getPasswordStrength(value);

  // Generates a strong password, fills the field and reveals it so the user can see it.
  const suggest = () => {
    onChange(generateStrongPassword());
    setShow(true);
    setCopied(false);
  };

  // Copies the current password to the clipboard.
  const copy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div>
      <span className="block text-xs font-semibold text-muted mb-1">{label}<span className="text-red-500"> *</span></span>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          minLength={showStrength ? 8 : undefined}
          className="w-full h-10 rounded-md border border-field bg-surface pl-3 pr-10 text-sm text-fg placeholder:text-muted outline-none focus:border-brand focus:ring-2 focus:ring-brand/30"
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute right-0 top-0 h-10 w-10 flex items-center justify-center text-muted hover:text-fg"
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {showStrength && (
        <div className="mt-2">
          <div className="flex gap-1">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className={`h-1 flex-1 rounded ${i <= strength.score ? BAR_COLORS[strength.score] : 'bg-slate-300'}`} />
            ))}
          </div>
          <p className="text-xs text-muted mt-1">{value ? strength.label : 'Password must have at least 8 characters'}</p>
        </div>
      )}

      {allowSuggest && (
        <div className="flex items-center gap-3 mt-2">
          <button type="button" onClick={suggest} className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
            <Sparkles size={14} /> Suggest a strong password
          </button>
          {value && (
            <button type="button" onClick={copy} className="inline-flex items-center gap-1 text-xs text-muted hover:text-fg">
              {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

