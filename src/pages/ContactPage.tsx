import { useState } from 'react';
import { CheckCircle2, PhoneCall } from 'lucide-react';
import { useMarketplaceStore } from '../store/useMarketplaceStore';

export function ContactPage() {
  const openCounsellorModal = useMarketplaceStore((s) => s.openCounsellorModal);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setSent(true);
  };

  return (
    <div>
      <section className="bg-[#60cdff] text-[#000000] py-12 sm:py-16">
        <div className="container-page max-w-[920px] space-y-3">
          <h1 className="type-heading-xl text-[#000000]">Contact &amp; support</h1>
          <p className="type-body-lg text-[#000000] max-w-2xl">
            Questions about batch schedules, educator refund windows, or 1-on-1 mentorship matching?
          </p>
        </div>
      </section>

      <section className="bg-[#f0f2f9] py-14 sm:py-20">
        <div className="container-page max-w-[920px] grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-5">
            <button
              type="button"
              onClick={() => openCounsellorModal('General UPSC Guidance')}
              className="button-capsule inline-flex items-center gap-2"
            >
              <PhoneCall className="w-4 h-4" aria-hidden="true" />
              <span>Talk to a counsellor</span>
            </button>
            <div className="pt-4 border-t border-[#cccccc] space-y-1 type-ui-md text-[#545d68]">
              <p className="text-[#000000] font-bold">Demo support desk</p>
              <p>support@yukti-ias.example</p>
              <p>Mon–Sat, 9:00 AM – 8:00 PM IST</p>
            </div>
          </div>

          <div className="md:col-span-7 bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-6">
            {sent ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="w-8 h-8 text-[#000000] mx-auto" aria-hidden="true" />
                <h2 className="type-heading-md text-[#000000]">Message recorded (Demo)</h2>
                <p className="type-body-md text-[#545d68]">
                  Thank you, {name}. In production, a support ticket would be routed to our team.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setMessage('');
                  }}
                  className="button-capsule-outlined px-5 py-2.5"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="type-card-title text-[#000000]">Send us a note</h2>
                <div>
                  <label htmlFor="cnt-name" className="block type-caption text-[#545d68] mb-1">
                    Your name
                  </label>
                  <input
                    id="cnt-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-plain w-full px-3.5 py-2.5"
                  />
                </div>
                <div>
                  <label htmlFor="cnt-phone" className="block type-caption text-[#545d68] mb-1">
                    Mobile number (+91)
                  </label>
                  <input
                    id="cnt-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98765 43210"
                    className="input-plain w-full px-3.5 py-2.5"
                  />
                </div>
                <div>
                  <label htmlFor="cnt-msg" className="block type-caption text-[#545d68] mb-1">
                    Message
                  </label>
                  <textarea
                    id="cnt-msg"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="input-plain w-full p-3.5 min-h-[110px]"
                  />
                </div>
                <button type="submit" className="button-primary px-6 py-3">
                  Submit message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
