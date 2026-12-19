import { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Captions, Pause, Play } from 'lucide-react';
import type { SurfaceColor } from '../types';
import { PhotoCard } from './PhotoCard';

interface VideoPlayerProps {
  poster: string;
  title: string;
  surface?: SurfaceColor;
  aspect?: '16/9' | '4/3';
  captions?: string[];
  autoLoop?: boolean;
  aiTag?: string;
}

export function VideoPlayer({
  poster,
  title,
  surface = 'sky',
  aspect = '16/9',
  captions = ['Welcome to this Yukti IAS cohort walkthrough.', 'Structured daily lectures, DPPs, and evaluated Mains practice.'],
  autoLoop = false,
  aiTag = 'AI-generated sample',
}: VideoPlayerProps) {
  const shouldReduceMotion = useReducedMotion();
  const [playing, setPlaying] = useState(autoLoop && !shouldReduceMotion);
  const [showCaptions, setShowCaptions] = useState(true);

  return (
    <div className="relative rounded-[16px] overflow-hidden border border-[#000000] bg-[#000000]">
      <PhotoCard
        src={poster}
        alt={title}
        surface={surface}
        variant="illustration"
        aspect={aspect}
        rounded="all"
      />

      {/* Top Tag & Captions Toggle */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
        <span className="px-2.5 py-1 rounded-[6px] bg-[#000000] text-[#ffffff] type-caption font-bold">
          {aiTag}
        </span>
        {!shouldReduceMotion && (
          <button
            type="button"
            onClick={() => setShowCaptions((v) => !v)}
            aria-label={showCaptions ? 'Hide captions' : 'Show captions'}
            className="px-2.5 py-1 rounded-[6px] bg-[#ffffff] text-[#000000] border border-[#000000] type-caption font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Captions className="w-3.5 h-3.5" aria-hidden="true" />
            <span>CC</span>
          </button>
        )}
      </div>

      {/* Play / Pause Overlay (poster-only under reduced motion) */}
      {!shouldReduceMotion && (
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? `Pause ${title}` : `Play ${title}`}
          className="absolute inset-0 flex items-center justify-center bg-black/15 hover:bg-black/25 transition-colors cursor-pointer"
        >
          <span className="w-14 h-14 rounded-full bg-[#ffffff] text-[#000000] border-2 border-[#000000] inline-flex items-center justify-center shadow-mockup">
            {playing ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
          </span>
        </button>
      )}

      {/* Captions Bar */}
      {playing && showCaptions && captions.length > 0 && !shouldReduceMotion && (
        <div className="absolute bottom-3 left-3 right-3 bg-[#000000] text-[#ffffff] px-3.5 py-2 rounded-[8px] type-caption text-center z-10">
          {captions[0]}
        </div>
      )}
    </div>
  );
}
