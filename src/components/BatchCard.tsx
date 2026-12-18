import { Link, useNavigate } from 'react-router-dom';
import { m, useReducedMotion } from 'framer-motion';
import { Calendar, Globe, Star } from 'lucide-react';
import { formatINR } from '../lib/format';
import { MOTION_DURATIONS, MOTION_EASINGS, VIEWPORT_ONCE } from '../lib/motion';
import type { Batch, Educator } from '../types';
import { PhotoCard } from './PhotoCard';

interface BatchCardProps {
  batch: Batch;
  educator?: Educator;
  showCompareToggle?: boolean;
  isCompared?: boolean;
  onToggleCompare?: (batchId: string) => void;
}

export function BatchCard({
  batch,
  educator,
  showCompareToggle = false,
  isCompared = false,
  onToggleCompare,
}: BatchCardProps) {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  return (
    <article
      onClick={() => navigate(`/batches/${batch.slug}`)}
      className="group h-full rounded-[16px] border border-[#cccccc] bg-[#ffffff] overflow-hidden flex flex-col cursor-pointer transition-[transform,border-color] duration-[250ms] hover:-translate-y-1 hover:border-[#000000]"
    >
      <PhotoCard
        src={batch.thumbnail400 || batch.image}
        alt={batch.title}
        surface={batch.surface ?? 'sky'}
        variant="illustration"
        aspect="4/3"
        rounded="top"
        className="[&_img]:transition-transform [&_img]:duration-[600ms] group-hover:[&_img]:scale-[1.04]"
        overlay={
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
            {batch.isNew && <span className="badge-new">New</span>}
            <span className="px-2.5 py-1 rounded-[6px] bg-[#ffffff] text-[#000000] type-ui-small border border-[#cccccc]">
              {batch.statusChip}
            </span>
          </div>
        }
      />

      <div className="p-6 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="type-caption text-[#545d68]">{batch.mode}</span>
            <span className="inline-flex items-center gap-1 type-ui-small text-[#000000]">
              <Star className="w-3.5 h-3.5 fill-[#000000]" aria-hidden="true" />
              {batch.rating.toFixed(1)}
            </span>
          </div>

          <Link
            to={`/batches/${batch.slug}`}
            onClick={(e) => e.stopPropagation()}
            className="block group"
          >
            <h3 className="type-card-title text-[#000000] group-hover:underline line-clamp-2 min-h-[58px]">
              {batch.title}
            </h3>
          </Link>

          <div className="flex items-center gap-2.5 pt-1">
            {educator && (
              <img
                src={educator.avatar}
                alt={educator.name}
                className="w-8 h-8 rounded-full object-cover bg-[#f0f2f9] shrink-0"
              />
            )}
            <div className="min-w-0">
              <p className="type-body-strong text-[#000000] truncate">
                {educator?.name ?? batch.instituteName}
              </p>
              <p className="type-caption text-[#545d68] truncate">{batch.instituteName}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 type-caption text-[#545d68]">
            <span className="inline-flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#000000]" aria-hidden="true" />
              {batch.language}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#000000]" aria-hidden="true" />
              {batch.validity}
            </span>
          </div>
        </div>

        <div className="mt-auto pt-4 border-t border-[#cccccc] space-y-4">
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            <div className="flex items-baseline gap-2">
              <span className="type-card-title text-[#000000]">{formatINR(batch.price)}</span>
              <span className="type-ui-md text-[#696969] line-through">{formatINR(batch.mrp)}</span>
            </div>
            <m.span
              initial={shouldReduceMotion ? { opacity: 1 } : { scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: MOTION_DURATIONS.normal, ease: MOTION_EASINGS.out }}
              className="px-2.5 py-1 rounded-[6px] bg-[#f0f2f9] text-[#000000] type-ui-small"
            >
              {batch.discountPercent}% off
            </m.span>
          </div>

          <Link
            to={`/batches/${batch.slug}`}
            onClick={(e) => e.stopPropagation()}
            className="button-capsule w-full !py-3 inline-flex items-center justify-center text-center"
          >
            Explore
          </Link>

          {showCompareToggle && onToggleCompare && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCompare(batch.id);
              }}
              className={`w-full py-2 rounded-[4px] type-ui-small cursor-pointer transition-colors border ${
                isCompared
                  ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                  : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc] hover:bg-[#ffffff]'
              }`}
            >
              {isCompared ? 'Selected for compare' : '+ Add to compare'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
