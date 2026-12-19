import { errorResponse, handleCors, jsonResponse } from '../_shared/cors.ts';
import { HttpError, requireAuthenticatedUser } from '../_shared/supabase.ts';

interface CheckoutCartItemInput {
  id?: string;
  type: 'batch' | 'mentorship';
  itemId: string;
  tier?: 'Monthly' | 'Quarterly' | 'Until-exam';
  slotId?: string;
  slotLabel?: string;
}

interface CheckoutRequestBody {
  items: CheckoutCartItemInput[];
  addonIds?: string[];
  couponCode?: string | null;
  paymentMethod: 'UPI' | 'Card' | 'Netbanking' | 'Wallets' | 'EMI';
  outcome?: 'Completed' | 'Pending' | 'Failed';
  failureReason?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string,
  secret: string
): Promise<boolean> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, encoder.encode(`${orderId}|${paymentId}`));
  const expectedHex = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return timingSafeEqualHex(expectedHex, signature.toLowerCase());
}

Deno.serve(async (req) => {
  const cors = handleCors(req);
  if (cors) return cors;

  if (req.method !== 'POST') {
    return errorResponse('Method not allowed', 405);
  }

  try {
    const { user, supabaseAdmin } = await requireAuthenticatedUser(req);
    const body = (await req.json()) as CheckoutRequestBody;

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return errorResponse('Cart items are required', 400);
    }

    const requestedOutcome = body.outcome ?? 'Completed';
    const razorpaySecret = Deno.env.get('RAZORPAY_KEY_SECRET');
    const allowDemoCheckout = Deno.env.get('ALLOW_DEMO_CHECKOUT') === 'true';

    let paymentReference: string | null = null;

    if (requestedOutcome === 'Completed') {
      if (razorpaySecret) {
        if (!body.razorpayOrderId || !body.razorpayPaymentId || !body.razorpaySignature) {
          return errorResponse('Payment gateway verification fields are required', 400);
        }
        const valid = await verifyRazorpaySignature(
          body.razorpayOrderId,
          body.razorpayPaymentId,
          body.razorpaySignature,
          razorpaySecret
        );
        if (!valid) {
          return errorResponse('Invalid payment signature', 400);
        }
        paymentReference = body.razorpayPaymentId;
      } else if (!allowDemoCheckout) {
        return errorResponse(
          'Payment gateway is not configured. Set RAZORPAY_KEY_SECRET or ALLOW_DEMO_CHECKOUT=true in Supabase secrets.',
          503
        );
      } else {
        paymentReference = `demo-${crypto.randomUUID().slice(0, 8)}`;
      }
    }

    const { data: order, error: rpcError } = await supabaseAdmin.rpc('create_checkout_order', {
      p_items: body.items,
      p_addon_ids: body.addonIds ?? [],
      p_coupon_code: body.couponCode ?? null,
      p_payment_method: body.paymentMethod,
      p_outcome: requestedOutcome,
      p_failure_reason: body.failureReason ?? null,
      p_user_id: user.id,
      p_payment_reference: paymentReference,
    });

    if (rpcError) {
      return errorResponse(rpcError.message, 400);
    }

    return jsonResponse({ order });
  } catch (err) {
    if (err instanceof HttpError) {
      return errorResponse(err.message, err.status);
    }
    return errorResponse(err instanceof Error ? err.message : 'Checkout failed', 500);
  }
});
