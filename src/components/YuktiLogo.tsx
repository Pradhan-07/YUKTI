interface YuktiLogoProps {
  tone?: 'dark' | 'light';
  size?: 'sm' | 'md';
}

export function YuktiLogo({ tone = 'dark', size = 'md' }: YuktiLogoProps) {
  const fg = tone === 'dark' ? 'text-[#000000]' : 'text-[#ffffff]';
  const boxBg = tone === 'dark' ? 'bg-[#000000] text-[#ffffff]' : 'bg-[#ffffff] text-[#000000]';
  const boxDim = size === 'sm' ? 'w-7 h-7 text-[15px]' : 'w-8 h-8 text-[17px]';
  const wordClass = size === 'sm' ? 'text-[17px]' : 'text-[20px]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${fg}`}>
      <span
        className={`${boxDim} ${boxBg} rounded-[8px] inline-flex items-center justify-center font-bold tracking-tight`}
        aria-hidden="true"
      >
        Y
      </span>
      <span className={`${wordClass} font-bold tracking-tight leading-none`} style={{ fontFeatureSettings: '"ss01" 1' }}>
        Yukti IAS
      </span>
    </span>
  );
}
