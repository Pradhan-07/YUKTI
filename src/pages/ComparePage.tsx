import { useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Minus } from 'lucide-react';
import { PhotoCard } from '../components/PhotoCard';
import { formatINR } from '../lib/format';
import { useMarketplaceStore } from '../store/useMarketplaceStore';

export function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const batches = useMarketplaceStore((s) => s.batches);
  const educators = useMarketplaceStore((s) => s.educators);
  const user = useMarketplaceStore((s) => s.user);
  const setCheckoutItem = useMarketplaceStore((s) => s.setCheckoutItem);
  const openLoginModal = useMarketplaceStore((s) => s.openLoginModal);

  const approvedBatches = useMemo(
    () => batches.filter((b) => b.status === 'approved'),
    [batches]
  );

  const idA = searchParams.get('a') || approvedBatches[0]?.id || '';
  const idB = searchParams.get('b') || approvedBatches[1]?.id || '';

  const batchA = approvedBatches.find((b) => b.id === idA || b.slug === idA) ?? approvedBatches[0];
  const batchB = approvedBatches.find((b) => b.id === idB || b.slug === idB) ?? approvedBatches[1];

  const updateCompare = (slot: 'a' | 'b', val: string) => {
    const next = new URLSearchParams(searchParams);
    next.set(slot, val);
    setSearchParams(next);
  };

  const handleBuy = (b: typeof batchA) => {
    if (!b) return;
    const edu = educators.find((e) => e.id === b.educatorId);
    setCheckoutItem({
      id: `batch-${b.id}`,
      type: 'batch',
      itemId: b.id,
      title: b.title,
      subtitle: `${b.categoryTag} • ${b.language}`,
      thumbnail: b.thumbnail400 || b.image,
      price: b.price,
      mrp: b.mrp,
      educatorOrMentorName: edu?.name ?? b.instituteName,
      validity: b.validity,
      startDate: b.startDate,
      stage: b.stage,
    });
    if (!user.signedIn) openLoginModal('/checkout');
    else navigate('/checkout');
  };

  if (!batchA || !batchB) {
    return (
      <div className="container-page py-16">
        <p className="type-body-md text-[#545d68]">Not enough approved batches to compare.</p>
      </div>
    );
  }

  return (
    <div>
      <section className="bg-[#60cdff] text-[#000000] py-12 sm:py-16">
        <div className="container-page space-y-3">
          <Link
            to="/batches"
            className="inline-flex items-center gap-2 type-ui-md font-bold text-[#000000] hover:underline min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to batches</span>
          </Link>
          <h1 className="type-heading-xl text-[#000000]">Compare batches side-by-side</h1>
          <p className="type-body-lg text-[#000000] max-w-2xl">
            Check live hours, test counts, answer evaluation, and refund terms before deciding.
          </p>
        </div>
      </section>

      <section className="bg-[#f0f2f9] py-14 sm:py-20">
        <div className="container-page space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              { label: 'Batch A', selected: batchA, key: 'a' as const },
              { label: 'Batch B', selected: batchB, key: 'b' as const },
            ].map(({ label, selected, key }) => (
              <div key={key} className="bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-6 space-y-4">
                <label htmlFor={`compare-select-${key}`} className="block type-ui-small text-[#545d68] uppercase tracking-wider">
                  {label}
                </label>
                <select
                  id={`compare-select-${key}`}
                  value={selected.id}
                  onChange={(e) => updateCompare(key, e.target.value)}
                  className="input-plain w-full px-3.5 py-2.5 type-body-strong"
                >
                  {approvedBatches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title} ({formatINR(b.price)})
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-4">
                  <div className="w-28 shrink-0">
                    <PhotoCard
                      src={selected.thumbnail400 || selected.image}
                      alt={selected.title}
                      surface={selected.surface ?? 'sky'}
                      aspect="4/3"
                      rounded="all"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="type-body-strong text-[#000000] truncate">{selected.title}</p>
                    <p className="type-caption text-[#545d68]">{selected.instituteName}</p>
                    <p className="type-card-title text-[#000000]">
                      {formatINR(selected.price)}{' '}
                      <span className="type-caption text-[#696969] line-through font-normal">
                        {formatINR(selected.mrp)}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Link to={`/batches/${selected.slug}`} className="button-capsule-outlined flex-1 py-2.5 text-center">
                    Explore
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleBuy(selected)}
                    className="button-primary flex-1 py-2.5"
                  >
                    Buy now
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#ffffff] border border-[#000000] rounded-[16px] overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#000000] bg-[#ffffff]">
                  <th className="py-4 px-5 type-body-strong text-[#545d68] w-1/4">Criteria</th>
                  <th className="py-4 px-5 type-body-strong text-[#000000]">{batchA.title}</th>
                  <th className="py-4 px-5 type-body-strong text-[#000000]">{batchB.title}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#000000] type-body-md">
                <tr>
                  <td className="py-3.5 px-5 text-[#545d68]">Exam stage</td>
                  <td className="py-3.5 px-5 text-[#000000]">{batchA.categoryTag}</td>
                  <td className="py-3.5 px-5 text-[#000000]">{batchB.categoryTag}</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 text-[#545d68]">Language</td>
                  <td className="py-3.5 px-5 text-[#000000]">{batchA.language}</td>
                  <td className="py-3.5 px-5 text-[#000000]">{batchB.language}</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 text-[#545d68]">Start date &amp; validity</td>
                  <td className="py-3.5 px-5 text-[#000000]">{batchA.startDate} • {batchA.validity}</td>
                  <td className="py-3.5 px-5 text-[#000000]">{batchB.startDate} • {batchB.validity}</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 text-[#545d68]">Live classes</td>
                  <td className="py-3.5 px-5 text-[#000000]">{batchA.compareSpecs.liveClasses}</td>
                  <td className="py-3.5 px-5 text-[#000000]">{batchB.compareSpecs.liveClasses}</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 text-[#545d68]">Recorded archive</td>
                  <td className="py-3.5 px-5 text-[#000000]">{batchA.compareSpecs.recordedArchive}</td>
                  <td className="py-3.5 px-5 text-[#000000]">{batchB.compareSpecs.recordedArchive}</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 text-[#545d68]">Tests</td>
                  <td className="py-3.5 px-5 text-[#000000]">{batchA.compareSpecs.tests}</td>
                  <td className="py-3.5 px-5 text-[#000000]">{batchB.compareSpecs.tests}</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 text-[#545d68]">Notes &amp; DPPs</td>
                  <td className="py-3.5 px-5 text-[#000000]">{batchA.compareSpecs.notes}</td>
                  <td className="py-3.5 px-5 text-[#000000]">{batchB.compareSpecs.notes}</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 text-[#545d68]">Answer evaluation</td>
                  <td className="py-3.5 px-5">
                    {batchA.inclusions.answerEvaluation ? (
                      <span className="inline-flex items-center gap-1.5 text-[#000000] font-bold">
                        <Check className="w-4 h-4" /> Included
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[#545d68]">
                        <Minus className="w-4 h-4" /> Not included
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-5">
                    {batchB.inclusions.answerEvaluation ? (
                      <span className="inline-flex items-center gap-1.5 text-[#000000] font-bold">
                        <Check className="w-4 h-4" /> Included
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[#545d68]">
                        <Minus className="w-4 h-4" /> Not included
                      </span>
                    )}
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 text-[#545d68]">Doubt support</td>
                  <td className="py-3.5 px-5 text-[#000000]">{batchA.compareSpecs.doubtSupport}</td>
                  <td className="py-3.5 px-5 text-[#000000]">{batchB.compareSpecs.doubtSupport}</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 text-[#545d68]">Refund policy</td>
                  <td className="py-3.5 px-5 text-[#545d68]">{batchA.refundPolicy}</td>
                  <td className="py-3.5 px-5 text-[#545d68]">{batchB.refundPolicy}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
