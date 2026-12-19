import { useState } from 'react';

interface UserAvatarProps {
  name: string;
  avatarUrl?: string;
  size?: 'sm' | 'md';
  className?: string;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'U';
  return parts
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function UserAvatar({ name, avatarUrl, size = 'md', className = '' }: UserAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(avatarUrl) && failedUrl !== avatarUrl;

  const sizeClass =
    size === 'sm' ? 'w-6 h-6 text-[10px] font-bold' : 'w-10 h-10 type-ui-small';

  return (
    <span
      className={`${sizeClass} rounded-full bg-[#000000] text-[#ffffff] inline-flex items-center justify-center overflow-hidden shrink-0 ${className}`}
    >
      {showImage ? (
        <img
          src={avatarUrl}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setFailedUrl(avatarUrl ?? null)}
          className="w-full h-full object-cover"
        />
      ) : (
        getInitials(name)
      )}
    </span>
  );
}
