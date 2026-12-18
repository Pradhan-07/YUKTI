import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Star, Users } from 'lucide-react';
import { formatINR } from '../lib/format';
import type { Mentor } from '../types';
import { PhotoCard } from './PhotoCard';

interface MentorCardProps {
  mentor: Mentor;
}

export function MentorCard({ mentor }: MentorCardProps) {
  const navigate = useNavigate();

  return (
    <article
      onClick={() => navigate(`/mentorship/${mentor.slug}`)}
      className="group h-full rounded-[16px] border border-[#cccccc] bg-[#ffffff] overflow-hidden flex flex-col cursor-pointer transition-[transform,border-color] duration-[250ms] hover:-translate-y-1 hover:border-[#000000]"
    >
      <PhotoCard
        src={mentor.portrait}
        alt={mentor.name}
        surface={mentor.surface ?? 'soft-cloud'}
        variant="portrait"
        aspect="4/5"
        rounded="top"
        className="[&_img]:transition-transform [&_img]:duration-[600ms] group-hover:[&_img]:scale-[1.04]"
      />

      <div className="p-6 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="type-caption text-[#545d68]">{mentor.optionalSubject} Optional</span>
            <span className="inline-flex items-center gap-1 type-ui-small text-[#000000]">
              <Star className="w-3.5 h-3.5 fill-[#000000]" aria-hidden="true" />
              {mentor.rating.toFixed(1)}
            </span>
          </div>

          <div>
            <Link
              to={`/mentorship/${mentor.slug}`}
              onClick={(e) => e.stopPropagation()}
              className="block group"
            >
              <h3 className="type-card-title text-[#000000] group-hover:underline truncate">
                {mentor.name}
              </h3>
            </Link>
            <p className="type-body-md text-[#545d68] truncate mt-0.5">{mentor.role}</p>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {mentor.programTypes.slice(0, 2).map((p) => (
              <span key={p} className="px-2.5 py-1 rounded-[4px] bg-[#f0f2f9] text-[#000000] type-caption">
                {p}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-auto pt-4 border-t border-[#cccccc] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="type-caption text-[#545d68]">Starts at</p>
              <p className="type-card-title text-[#000000]">
                {formatINR(mentor.pricing.Monthly)}
                <span className="type-caption text-[#545d68] font-medium">/mo</span>
              </p>
            </div>
            <span className="inline-flex items-center gap-1 type-caption text-[#545d68]">
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              {mentor.menteesCount} mentees
            </span>
          </div>

          <Link
            to={`/mentorship/${mentor.slug}`}
            onClick={(e) => e.stopPropagation()}
            className="button-capsule w-full !py-3 px-4 inline-flex items-center justify-center gap-2"
          >
            <span>View slots &amp; book</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
