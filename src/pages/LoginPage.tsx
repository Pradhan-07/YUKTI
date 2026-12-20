import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { OtpLoginFlow } from '../components/OtpLoginFlow';
import { PhotoCard } from '../components/PhotoCard';
import { useMarketplaceStore } from '../store/useMarketplaceStore';

export function LoginPage() {
  const navigate = useNavigate();
  const signedIn = useMarketplaceStore((s) => s.user.signedIn);
  const role = useMarketplaceStore((s) => s.role);
  const [inOnboarding, setInOnboarding] = useState(false);

  if (signedIn && !inOnboarding) {
    const dest = role === 'educator' ? '/educator' : role === 'admin' ? '/admin' : '/study';
    return <Navigate to={dest} replace />;
  }

  return (
    <div className="bg-[#f0f2f9] py-12 sm:py-16 px-4 min-h-[calc(100vh-72px)] flex items-center">
      <div className="mx-auto w-full max-w-[960px] space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 type-ui-md font-bold text-[#000000] hover:underline min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Yukti IAS</span>
        </Link>

        <div className="bg-[#ffffff] rounded-[16px] border border-[#cccccc] overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-mockup">
          <div className="md:col-span-6 p-6 sm:p-8 flex items-center">
            <OtpLoginFlow
              onStepChange={(step) => setInOnboarding(step === 'onboarding')}
              onSuccess={(nextRole) => {
                if (nextRole === 'educator') navigate('/educator');
                else if (nextRole === 'admin') navigate('/admin');
                else navigate('/study');
              }}
            />
          </div>

          <div className="hidden md:flex md:col-span-6 bg-[#002991] text-[#ffffff] p-8 flex-col justify-between border-l border-[#000000]">
            <PhotoCard
              src="/images/login-illustration.webp"
              alt="Study desk open book illustration"
              surface="royal"
              variant="illustration"
              aspect="4/3"
              rounded="all"
              className="border border-[#60cdff]"
            />
            <div className="pt-6 space-y-2">
              <p className="type-heading-md text-[#ffffff]">
                One account for classes, DPPs, and mentorship.
              </p>
              <p className="type-body-md text-[#60cdff]">
                Your enrolled batches, timestamped lecture notes, and booked mentor sessions stay synced across devices.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
