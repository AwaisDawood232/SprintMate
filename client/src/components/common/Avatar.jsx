// Shows a round avatar with the user's initials.
export default function Avatar({ user, size = 36 }) {
  const initials = user?.name?.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?';
  return (
    <div
      className="rounded-full flex items-center justify-center text-white font-semibold shrink-0"
      style={{ width: size, height: size, background: user?.avatarColor || '#2563eb', fontSize: size / 2.6 }}
    >
      {initials}
    </div>
  );
}
