import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { m, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Lock,
  ShieldAlert,
  Smartphone,
  Tag,
  Trash2,
} from 'lucide-react';
import {
  AnimatedAccordionContent,
  CheckDrawIcon,
  CountUpNumber,
  FloatingIllustration,
} from '../components/MotionPrimitives';
import { PhotoCard } from '../components/PhotoCard';
import { useToast } from '../lib/toastContext';
import { siteContent } from '../data';
import { formatINR, maskPhone } from '../lib/format';
import { MOTION_DURATIONS, MOTION_EASINGS } from '../lib/motion';
import { computeCartBreakdown, useMarketplaceStore } from '../store/useMarketplaceStore';

type PaymentMethod = 'UPI' | 'Card' | 'Netbanking' | 'Wallets' | 'EMI';

export function CheckoutPage() {
  const { orderId } = useParams<{ orderId?: string }>();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { pushToast } = useToast();

  const user = useMarketplaceStore((s) => s.user);
  const cart = useMarketplaceStore((s) => s.cart);
  const orders = useMarketplaceStore((s) => s.orders);
  const coupons = useMarketplaceStore((s) => s.coupons);
  const cms = useMarketplaceStore((s) => s.cms);
  const selectedAddonIds = useMarketplaceStore((s) => s.selectedAddonIds);
  const appliedCoupon = useMarketplaceStore((s) => s.appliedCoupon);
  const openLoginModal = useMarketplaceStore((s) => s.openLoginModal);
  const removeFromCart = useMarketplaceStore((s) => s.removeFromCart);
  const toggleAddon = useMarketplaceStore((s) => s.toggleAddon);
  const applyCoupon = useMarketplaceStore((s) => s.applyCoupon);
  const removeCoupon = useMarketplaceStore((s) => s.removeCoupon);
  const setCheckoutItem = useMarketplaceStore((s) => s.setCheckoutItem);
  const processCheckout = useMarketplaceStore((s) => s.processCheckout);

  const [couponInput, setCouponInput] = useState(appliedCoupon ?? '');
  const [couponNotice, setCouponNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [upiId, setUpiId] = useState('aspirant@okaxis');
  const [upiVerified, setUpiVerified] = useState(true);
  const [selectedBank, setSelectedBank] = useState('State Bank of India');
  const [selectedWallet, setSelectedWallet] = useState('PhonePe Wallet');
  const [simOutcome, setSimOutcome] = useState<'Completed' | 'Failed' | 'Pending'>('Completed');
  const [isPaying, setIsPaying] = useState(false);
  const [sessionExpiredSim, setSessionExpiredSim] = useState(false);

  // If retrying via /checkout/:orderId and cart is empty, restore items from that order
  useEffect(() => {
    if (orderId && cart.length === 0) {
      const prev = orders.find((o) => o.id === orderId);
      if (prev && prev.items.length > 0) {
        prev.items.forEach((it) => setCheckoutItem(it));
      }
    }
  }, [orderId, cart.length, orders, setCheckoutItem]);

  const breakdown = computeCartBreakdown(
    cart,
    selectedAddonIds,
    appliedCoupon,
    coupons,
    cms.gstPercent
  );

  const handleApplyCoupon = (codeToApply?: string) => {
    const code = (codeToApply ?? couponInput).trim();
    const res = applyCoupon(code);
    setCouponNotice({ ok: res.ok, text: res.message });
    if (res.ok) {
      setCouponInput(code.toUpperCase());
      pushToast({ title: `Coupon ${code.toUpperCase()} applied`, description: res.message });
    }
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
    setCouponInput('');
    setCouponNotice({ ok: true, text: 'Coupon removed from this order.' });
  };

  const handlePay = () => {
    if (isPaying || cart.length === 0) return;
    if (!user.signedIn || sessionExpiredSim) {
      openLoginModal(orderId ? `/checkout/${orderId}` : '/checkout');
      return;
    }
    if (paymentMethod === 'UPI' && !upiVerified) {
      setCouponNotice({ ok: false, text: 'Please verify your UPI ID before paying.' });
      return;
    }

    setIsPaying(true);
    window.setTimeout(async () => {
      try {
        const order = await processCheckout({
          paymentMethod,
          outcome: simOutcome,
          failureReason:
            simOutcome === 'Failed'
              ? `Mock ${paymentMethod} authorization declined by issuing bank (Demo simulation).`
              : undefined,
          orderIdOverride: orderId,
        });
        setIsPaying(false);
        if (order.status === 'Failed') {
          navigate(`/payment/failed?orderId=${order.id}`);
        } else {
          navigate(`/payment/success?orderId=${order.id}`);
        }
      } catch (err) {
        setIsPaying(false);
        setCouponNotice({
          ok: false,
          text: err instanceof Error ? err.message : 'Checkout failed. Please try again.',
        });
      }
    }, 650);
  };

  if (cart.length === 0) {
    return (
      <div className="bg-[#f0f2f9] py-16 px-4 min-h-[calc(100vh-64px)]">
        <div className="container-page max-w-[600px] bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-10 text-center space-y-5">
          <FloatingIllustration className="max-w-[300px] mx-auto">
            <PhotoCard
              src="/images/empty-purchases.webp"
              alt="Empty checkout satchel illustration"
              surface="sky"
              aspect="4/3"
              rounded="all"
            />
          </FloatingIllustration>
          <h1 className="type-heading-xl text-[#000000]">Your cart is empty</h1>
          <p className="type-body-md text-[#545d68]">
            Pick a UPSC batch or 1-on-1 mentorship plan to proceed to checkout.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/batches" className="button-primary px-6 py-3 inline-flex items-center">
              Browse batches
            </Link>
            <Link to="/mentorship" className="button-outlined px-6 py-3 inline-flex items-center">
              Explore mentorship
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const emiMonthly = Math.round(breakdown.totalPayable / 3);

  return (
    <div className="bg-[#f0f2f9] py-8 sm:py-12 min-h-[calc(100vh-64px)]">
      <div className="container-page space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="type-heading-xl text-[#000000]">Checkout</h1>
            <p className="type-body-md text-[#545d68]">
              {orderId ? `Retrying order ${orderId}` : 'Review your batch, apply a coupon, and choose a payment method.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSessionExpiredSim((v) => !v)}
            className="type-caption font-bold text-[#000000] underline self-start sm:self-auto cursor-pointer"
          >
            {sessionExpiredSim ? 'Clear session timeout test' : 'Test session timeout edge case'}
          </button>
        </div>

        {(!user.signedIn || sessionExpiredSim) && (
          <div className="bg-[#ffffff] border border-[#000000] rounded-[16px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#000000] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="type-body-strong text-[#000000]">
                  {sessionExpiredSim ? 'Session expired (demo test)' : 'Sign in required to link batch access'}
                </p>
                <p className="type-caption text-[#545d68]">
                  Sign in with Google or verify your +91 mobile number via 6-digit OTP before completing payment.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSessionExpiredSim(false);
                openLoginModal(orderId ? `/checkout/${orderId}` : '/checkout');
              }}
              className="button-capsule px-5 py-2.5 shrink-0"
            >
              Sign in
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: 3 STEPS */}
          <div className="lg:col-span-7 space-y-6">
            {/* STEP 1: ORDER & ADD-ONS */}
            <section className="bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="type-card-title text-[#000000]">1. Order details</h2>
                <span className="px-3 py-1 rounded-[6px] bg-[#f0f2f9] border border-[#cccccc] type-ui-small text-[#000000]">
                  Qty fixed at 1
                </span>
              </div>

              <div className="divide-y divide-[#cccccc]">
                {cart.map((item) => (
                  <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex gap-4 items-start">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-24 h-18 rounded-[8px] object-cover bg-[#f0f2f9] border border-[#cccccc] shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="type-body-strong text-[#000000]">{item.title}</h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.title}`}
                          className="p-2 rounded-full hover:bg-[#f0f2f9] text-[#545d68] hover:text-[#000000] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="type-ui-md text-[#545d68]">
                        {item.educatorOrMentorName} • {item.subtitle}
                      </p>
                      <p className="type-caption text-[#545d68]">
                        {item.validity ? `Validity: ${item.validity}` : item.slotLabel}
                        {item.startDate ? ` • Starts ${item.startDate}` : ''}
                      </p>
                      <div className="flex items-baseline gap-2 pt-1">
                        <span className="type-body-strong text-[#000000]">{formatINR(item.price)}</span>
                        <span className="type-caption text-[#696969] line-through">{formatINR(item.mrp)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Optional Add-ons */}
              <div className="pt-4 border-t border-[#cccccc] space-y-3">
                <p className="type-body-strong text-[#000000]">Optional add-ons</p>
                <div className="space-y-2.5">
                  {siteContent.checkoutAddons.map((addon) => {
                    const checked = selectedAddonIds.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        className={`flex items-start justify-between gap-3 p-3.5 rounded-[12px] border cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[#f0f2f9] border-[#000000]'
                            : 'bg-[#ffffff] border-[#cccccc] hover:bg-[#f0f2f9]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddon(addon.id)}
                            className="accent-[#000000] w-4 h-4 mt-1"
                          />
                          <div>
                            <p className="type-body-strong text-[#000000]">{addon.title}</p>
                            <p className="type-caption text-[#545d68]">{addon.description}</p>
                          </div>
                        </div>
                        <span className="type-body-strong text-[#000000] whitespace-nowrap">
                          +{formatINR(addon.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* STEP 2: COUPON */}
            <section className="bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="type-card-title text-[#000000]">2. Apply coupon</h2>
                <span className="type-caption text-[#545d68]">1 coupon allowed per order</span>
              </div>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag
                    className="w-4 h-4 text-[#545d68] absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Enter coupon code (e.g. YUKTI10)"
                    aria-label="Coupon code"
                    className="input-plain w-full pl-10 pr-4 py-2.5 uppercase"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleApplyCoupon()}
                  className="button-capsule px-6 py-2.5"
                >
                  Apply
                </button>
              </div>

              {couponNotice && (
                <m.div
                  key={`${couponNotice.ok}-${couponNotice.text}`}
                  role="status"
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: MOTION_DURATIONS.normal, ease: MOTION_EASINGS.out }}
                  className="p-3 rounded-[8px] bg-[#f0f2f9] border border-[#000000] text-[#000000] type-ui-md flex items-start justify-between gap-3"
                >
                  <span className="inline-flex items-start gap-2">
                    {couponNotice.ok ? (
                      <CheckDrawIcon size={16} strokeColor="#000000" duration={0.4} className="shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <span>{couponNotice.text}</span>
                  </span>
                  {appliedCoupon && (
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="type-caption font-bold underline shrink-0 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </m.div>
              )}

              <div className="space-y-2">
                <p className="type-caption text-[#545d68]">
                  Available coupons (applying a new coupon replaces any active one):
                </p>
                <div className="flex flex-wrap gap-2">
                  {siteContent.coupons.map((c) => {
                    const active = appliedCoupon === c.code;
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => handleApplyCoupon(c.code)}
                        className={`px-3.5 py-2 min-h-[44px] rounded-[4px] type-caption font-bold cursor-pointer transition-colors border ${
                          active
                            ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                            : 'bg-[#f0f2f9] text-[#000000] border-[#cccccc] hover:border-[#000000]'
                        }`}
                      >
                        {c.code} — {c.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* STEP 3: PAYMENT METHOD ACCORDION */}
            <section className="bg-[#ffffff] border border-[#cccccc] rounded-[16px] p-6 space-y-4">
              <h2 className="type-card-title text-[#000000]">3. Payment method</h2>

              <div className="space-y-2.5">
                {/* UPI */}
                <div className="border border-[#cccccc] rounded-[12px] overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={paymentMethod === 'UPI'}
                    onClick={() => setPaymentMethod('UPI')}
                    className="w-full p-4 flex items-center justify-between bg-[#ffffff] hover:bg-[#f0f2f9] cursor-pointer"
                  >
                    <span className="type-body-strong text-[#000000]">UPI (QR, GPay, PhonePe, Paytm)</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${paymentMethod === 'UPI' ? 'rotate-180' : ''}`}
                    />
                  </button>
                  <AnimatedAccordionContent open={paymentMethod === 'UPI'}>
                    <div className="p-4 pt-3 border-t border-[#cccccc] bg-[#f0f2f9] space-y-4">
                      <div className="flex flex-wrap gap-2">
                        {['PhonePe', 'Google Pay', 'Paytm', 'BHIM'].map((app) => (
                          <button
                            key={app}
                            type="button"
                            onClick={() => {
                              setUpiId(`aspirant@${app.toLowerCase().replace(/\s/g, '')}`);
                              setUpiVerified(true);
                            }}
                            className="px-3.5 py-2 rounded-[4px] bg-[#ffffff] border border-[#cccccc] type-caption font-bold cursor-pointer hover:border-[#000000]"
                          >
                            {app}
                          </button>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => {
                            setUpiId(e.target.value);
                            setUpiVerified(false);
                          }}
                          placeholder="yourname@okaxis"
                          aria-label="UPI ID"
                          className="input-plain bg-[#ffffff] flex-1 px-3.5 py-2"
                        />
                        <button
                          type="button"
                          onClick={() => setUpiVerified(upiId.includes('@'))}
                          className="button-capsule px-5 py-2 type-ui-md"
                        >
                          {upiVerified ? 'Verified' : 'Verify'}
                        </button>
                      </div>

                      {upiVerified && (
                        <p className="inline-flex items-center gap-1.5 type-caption text-[#000000] font-bold">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>UPI ID verified: {upiId}</span>
                        </p>
                      )}

                      <div className="flex items-center gap-4 p-3 rounded-[10px] bg-[#ffffff] border border-[#cccccc]">
                        <svg className="w-16 h-16 shrink-0" viewBox="0 0 64 64" aria-label="Mock UPI QR code">
                          <rect width="64" height="64" fill="#ffffff" />
                          <rect x="4" y="4" width="18" height="18" fill="none" stroke="#000000" strokeWidth="4" />
                          <rect x="10" y="10" width="6" height="6" fill="#000000" />
                          <rect x="42" y="4" width="18" height="18" fill="none" stroke="#000000" strokeWidth="4" />
                          <rect x="48" y="10" width="6" height="6" fill="#000000" />
                          <rect x="4" y="42" width="18" height="18" fill="none" stroke="#000000" strokeWidth="4" />
                          <rect x="10" y="48" width="6" height="6" fill="#000000" />
                          <rect x="28" y="8" width="8" height="8" fill="#000000" />
                          <rect x="28" y="24" width="10" height="10" fill="#000000" />
                          <rect x="44" y="28" width="12" height="8" fill="#000000" />
                          <rect x="28" y="44" width="12" height="12" fill="#000000" />
                          <rect x="48" y="46" width="10" height="10" fill="#000000" />
                        </svg>
                        <div>
                          <p className="type-body-strong text-[#000000]">Scan QR to pay {formatINR(breakdown.totalPayable)}</p>
                          <p className="type-caption text-[#545d68]">
                            Mock UPI QR preview for prototype testing.
                          </p>
                        </div>
                      </div>
                    </div>
                  </AnimatedAccordionContent>
                </div>

                {/* CARDS */}
                <div className="border border-[#cccccc] rounded-[12px] overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={paymentMethod === 'Card'}
                    onClick={() => setPaymentMethod('Card')}
                    className="w-full p-4 flex items-center justify-between bg-[#ffffff] hover:bg-[#f0f2f9] cursor-pointer"
                  >
                    <span className="type-body-strong text-[#000000]">Credit / Debit Card</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${paymentMethod === 'Card' ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {paymentMethod === 'Card' && (
                    <div className="p-4 pt-3 border-t border-[#cccccc] bg-[#f0f2f9] space-y-3">
                      <input
                        type="text"
                        defaultValue="4532 •••• •••• 8841"
                        aria-label="Card number (mock)"
                        className="input-plain bg-[#ffffff] w-full px-3.5 py-2"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          defaultValue="08/29"
                          aria-label="Expiry"
                          className="input-plain bg-[#ffffff] px-3.5 py-2"
                        />
                        <input
                          type="password"
                          defaultValue="123"
                          aria-label="CVV"
                          className="input-plain bg-[#ffffff] px-3.5 py-2"
                        />
                      </div>
                      <p className="type-caption text-[#545d68]">Mock gateway card form — no real card is charged.</p>
                    </div>
                  )}
                </div>

                {/* NETBANKING */}
                <div className="border border-[#cccccc] rounded-[12px] overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={paymentMethod === 'Netbanking'}
                    onClick={() => setPaymentMethod('Netbanking')}
                    className="w-full p-4 flex items-center justify-between bg-[#ffffff] hover:bg-[#f0f2f9] cursor-pointer"
                  >
                    <span className="type-body-strong text-[#000000]">Netbanking</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${paymentMethod === 'Netbanking' ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {paymentMethod === 'Netbanking' && (
                    <div className="p-4 pt-3 border-t border-[#cccccc] bg-[#f0f2f9]">
                      <select
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                        aria-label="Select bank"
                        className="input-plain bg-[#ffffff] w-full px-3.5 py-2.5"
                      >
                        <option>State Bank of India</option>
                        <option>HDFC Bank</option>
                        <option>ICICI Bank</option>
                        <option>Axis Bank</option>
                      </select>
                    </div>
                  )}
                </div>

                {/* WALLETS */}
                <div className="border border-[#cccccc] rounded-[12px] overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={paymentMethod === 'Wallets'}
                    onClick={() => setPaymentMethod('Wallets')}
                    className="w-full p-4 flex items-center justify-between bg-[#ffffff] hover:bg-[#f0f2f9] cursor-pointer"
                  >
                    <span className="type-body-strong text-[#000000]">Wallets</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${paymentMethod === 'Wallets' ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {paymentMethod === 'Wallets' && (
                    <div className="p-4 pt-3 border-t border-[#cccccc] bg-[#f0f2f9] flex flex-wrap gap-2">
                      {['PhonePe Wallet', 'Amazon Pay', 'Paytm Wallet'].map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => setSelectedWallet(w)}
                          className={`px-4 py-2 rounded-[4px] type-caption font-bold cursor-pointer border ${
                            selectedWallet === w
                              ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                              : 'bg-[#ffffff] text-[#000000] border-[#cccccc]'
                          }`}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* EMI */}
                <div className="border border-[#cccccc] rounded-[12px] overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={paymentMethod === 'EMI'}
                    onClick={() => setPaymentMethod('EMI')}
                    className="w-full p-4 flex items-center justify-between bg-[#ffffff] hover:bg-[#f0f2f9] cursor-pointer"
                  >
                    <span className="type-body-strong text-[#000000]">
                      EMI (from {formatINR(emiMonthly)}/mo)
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${paymentMethod === 'EMI' ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {paymentMethod === 'EMI' && (
                    <div className="p-4 pt-3 border-t border-[#cccccc] bg-[#f0f2f9] type-ui-md text-[#545d68]">
                      3-month no-cost EMI plan: <span className="text-[#000000] font-bold">{formatINR(emiMonthly)} × 3 months</span> (mock eligibility).
                    </div>
                  )}
                </div>
              </div>

              {/* Prototype Gateway Simulator */}
              <div className="p-4 rounded-[12px] bg-[#f0f2f9] border border-[#cccccc] space-y-2">
                <p className="type-caption text-[#545d68] font-bold">
                  Prototype gateway outcome simulation:
                </p>
                <div className="flex flex-wrap gap-2">
                  {([
                    { id: 'Completed', label: 'Instant success' },
                    { id: 'Failed', label: 'Simulate failed' },
                    { id: 'Pending', label: 'Simulate pending' },
                  ] as const).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSimOutcome(opt.id)}
                      className={`px-3.5 py-1.5 rounded-[4px] type-caption font-bold cursor-pointer border ${
                        simOutcome === opt.id
                          ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                          : 'bg-[#ffffff] text-[#000000] border-[#cccccc]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT STICKY SUMMARY COLUMN */}
          <aside className="lg:col-span-5 lg:sticky lg:top-[calc(var(--nav-height)+16px)]">
            <div className="rounded-[16px] border border-[#000000] p-6 bg-[#ffffff] space-y-5">
              <div className="p-3.5 rounded-[12px] bg-[#f0f2f9] border border-[#cccccc] flex items-center gap-3">
                <Smartphone className="w-4 h-4 text-[#000000] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="type-caption text-[#545d68]">
                    {user.authProvider === 'google' && user.email
                      ? 'Verified Google account'
                      : 'Verified mobile'}
                  </p>
                  <p className="type-ui-md font-bold text-[#000000] truncate">
                    Access will be linked to{' '}
                    {user.authProvider === 'google' && user.email
                      ? user.email
                      : maskPhone(user.phone)}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <h2 className="type-card-title text-[#000000]">Price breakdown</h2>
                <div className="space-y-2 type-ui-md">
                  <div className="flex justify-between">
                    <span className="text-[#545d68]">Total MRP</span>
                    <span className="text-[#000000]">{formatINR(breakdown.mrpTotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#545d68]">Batch discount</span>
                    <span className="text-[#000000]">−{formatINR(breakdown.batchDiscount)}</span>
                  </div>
                  {breakdown.addonsTotal > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#545d68]">Selected add-ons</span>
                      <span className="text-[#000000]">+{formatINR(breakdown.addonsTotal)}</span>
                    </div>
                  )}
                  {breakdown.couponDiscount > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#000000] font-bold">
                        Coupon ({appliedCoupon})
                      </span>
                      <span className="text-[#000000] font-bold">
                        −{formatINR(breakdown.couponDiscount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#545d68]">GST (18%)</span>
                    <span className="text-[#000000]">{formatINR(breakdown.gstAmount)}</span>
                  </div>
                  <div className="pt-3 border-t border-[#000000] flex justify-between items-baseline">
                    <span className="type-body-strong text-[#000000]">Total payable</span>
                    <span className="type-heading-md text-[#000000]">
                      <CountUpNumber
                        key={breakdown.totalPayable}
                        value={breakdown.totalPayable}
                        prefix="₹"
                        durationMs={450}
                      />
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={isPaying}
                onClick={handlePay}
                className="button-primary w-full flex items-center justify-center gap-2.5"
              >
                {isPaying ? (
                  <>
                    <span>Processing</span>
                    <span className="inline-flex items-center gap-1" aria-hidden="true">
                      {[0, 1, 2].map((dot) => (
                        <m.span
                          key={dot}
                          className="w-1.5 h-1.5 rounded-full bg-[#ffffff]"
                          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: [0.25, 1, 0.25] }}
                          transition={{
                            duration: 0.9,
                            repeat: Infinity,
                            delay: dot * 0.2,
                            ease: 'easeInOut',
                          }}
                        />
                      ))}
                    </span>
                  </>
                ) : (
                  <span>Pay {formatINR(breakdown.totalPayable)}</span>
                )}
              </button>

              <div className="space-y-2 pt-1">
                <p className="inline-flex items-start gap-2 type-caption text-[#545d68]">
                  <Lock className="w-3.5 h-3.5 text-[#000000] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>256-bit mock secure checkout. Instant batch activation upon payment.</span>
                </p>
                <p className="inline-flex items-start gap-2 type-caption text-[#545d68]">
                  <ShieldAlert className="w-3.5 h-3.5 text-[#000000] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Pay only on the official Yukti IAS site. Yukti IAS never asks for OTPs or passwords.
                  </span>
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
