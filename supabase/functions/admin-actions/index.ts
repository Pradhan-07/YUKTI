import type { SupabaseClient } from '@supabase/supabase-js';
import { errorResponse, handleCors, jsonResponse } from '../_shared/cors.ts';
import { HttpError, type ProfileRecord, requireAdminUser } from '../_shared/supabase.ts';

type AdminActionContext = {
  supabaseAdmin: SupabaseClient;
  adminProfile: ProfileRecord;
  payload: Record<string, unknown>;
};

async function writeAuditLog(
  supabaseAdmin: SupabaseClient,
  adminProfile: ProfileRecord,
  action: string,
  target: string,
  metadata: Record<string, unknown> = {}
) {
  await supabaseAdmin.from('audit_logs').insert({
    actor_id: adminProfile.id,
    actor_name: adminProfile.name || 'Admin',
    role: 'admin',
    action,
    target,
    metadata,
  });
}

const ACTION_HANDLERS: Record<string, (ctx: AdminActionContext) => Promise<unknown>> = {
  async moderate_batch({ supabaseAdmin, adminProfile, payload }) {
    const batchId = String(payload.batchId ?? '');
    const status = String(payload.status ?? '');
    const featured = typeof payload.featured === 'boolean' ? payload.featured : undefined;

    if (!batchId || !['approved', 'pending', 'rejected', 'draft', 'changes_requested'].includes(status)) {
      throw new HttpError('Valid batchId and status are required', 400);
    }

    const patch: Record<string, unknown> = { status };
    if (featured !== undefined) patch.featured = featured;

    const { data, error } = await supabaseAdmin
      .from('batches')
      .update(patch)
      .eq('id', batchId)
      .select('*')
      .single();

    if (error || !data) throw new HttpError(error?.message ?? 'Batch not found', 404);
    await writeAuditLog(supabaseAdmin, adminProfile, `Set batch status to ${status}`, data.title);
    return { batch: data };
  },

  async moderate_mentor({ supabaseAdmin, adminProfile, payload }) {
    const mentorId = String(payload.mentorId ?? '');
    const status = String(payload.status ?? '');
    if (!mentorId || !['approved', 'pending', 'rejected', 'draft', 'changes_requested'].includes(status)) {
      throw new HttpError('Valid mentorId and status are required', 400);
    }

    const { data, error } = await supabaseAdmin
      .from('mentors')
      .update({ status })
      .eq('id', mentorId)
      .select('*')
      .single();

    if (error || !data) throw new HttpError(error?.message ?? 'Mentor not found', 404);
    await writeAuditLog(supabaseAdmin, adminProfile, `Set mentor status to ${status}`, data.name);
    return { mentor: data };
  },

  async review_educator_application({ supabaseAdmin, adminProfile, payload }) {
    const applicationId = String(payload.applicationId ?? '');
    const status = String(payload.status ?? '');
    const reviewNote = payload.reviewNote ? String(payload.reviewNote) : null;

    if (!applicationId || !['approved', 'changes_requested'].includes(status)) {
      throw new HttpError('Valid applicationId and status are required', 400);
    }

    const { data: app, error } = await supabaseAdmin
      .from('educator_applications')
      .update({ status, review_note: reviewNote })
      .eq('id', applicationId)
      .select('*')
      .single();

    if (error || !app) throw new HttpError(error?.message ?? 'Application not found', 404);

    if (status === 'approved' && app.user_id) {
      await supabaseAdmin.from('profiles').update({ role: 'educator' }).eq('id', app.user_id);
    }

    await writeAuditLog(
      supabaseAdmin,
      adminProfile,
      `Educator application ${status}`,
      app.institute_name
    );
    return { application: app };
  },

  async refund_order({ supabaseAdmin, adminProfile, payload }) {
    const orderId = String(payload.orderId ?? '');
    if (!orderId) throw new HttpError('orderId is required', 400);

    const { data, error } = await supabaseAdmin
      .from('orders')
      .update({ status: 'Refunded', refund_status: 'Refunded' })
      .eq('id', orderId)
      .select('*')
      .single();

    if (error || !data) throw new HttpError(error?.message ?? 'Order not found', 404);

    await supabaseAdmin.from('enrollments').delete().eq('order_id', orderId);
    await writeAuditLog(supabaseAdmin, adminProfile, 'Processed order refund', orderId);
    return { order: data };
  },

  async resolve_ticket({ supabaseAdmin, adminProfile, payload }) {
    const ticketId = String(payload.ticketId ?? '');
    const reply = String(payload.reply ?? '').trim();
    if (!ticketId || !reply) throw new HttpError('ticketId and reply are required', 400);

    const { data, error } = await supabaseAdmin
      .from('support_tickets')
      .update({ status: 'Resolved', reply })
      .eq('id', ticketId)
      .select('*')
      .single();

    if (error || !data) throw new HttpError(error?.message ?? 'Ticket not found', 404);
    await writeAuditLog(supabaseAdmin, adminProfile, 'Resolved support ticket', ticketId);
    return { ticket: data };
  },

  async set_payout_status({ supabaseAdmin, adminProfile, payload }) {
    const payoutId = String(payload.payoutId ?? '');
    const status = String(payload.status ?? '');
    const utr = payload.utr ? String(payload.utr) : undefined;

    if (!payoutId || !['Pending', 'Processed', 'On Hold'].includes(status)) {
      throw new HttpError('Valid payoutId and status are required', 400);
    }

    const patch: Record<string, unknown> = { status };
    if (utr !== undefined) patch.utr = utr;

    const { data, error } = await supabaseAdmin
      .from('payouts')
      .update(patch)
      .eq('id', payoutId)
      .select('*')
      .single();

    if (error || !data) throw new HttpError(error?.message ?? 'Payout not found', 404);
    await writeAuditLog(supabaseAdmin, adminProfile, `Payout ${status}`, payoutId);
    return { payout: data };
  },

  async toggle_user_block({ supabaseAdmin, adminProfile, payload }) {
    const userId = String(payload.userId ?? '');
    if (!userId) throw new HttpError('userId is required', 400);
    if (userId === adminProfile.id) {
      throw new HttpError('Cannot block your own admin account', 400);
    }

    const { data: existing, error: fetchErr } = await supabaseAdmin
      .from('profiles')
      .select('id, name, status')
      .eq('id', userId)
      .single();

    if (fetchErr || !existing) throw new HttpError('User not found', 404);

    const nextStatus = existing.status === 'Active' ? 'Blocked' : 'Active';
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update({ status: nextStatus })
      .eq('id', userId)
      .select('*')
      .single();

    if (error) throw new HttpError(error.message, 400);
    await writeAuditLog(supabaseAdmin, adminProfile, `Set student status to ${nextStatus}`, existing.name || userId);
    return { profile: data };
  },

  async update_cms({ supabaseAdmin, adminProfile, payload }) {
    const patch = (payload.patch ?? {}) as Record<string, unknown>;
    const allowedFields = [
      'hero_headline',
      'hero_subheadline',
      'offer_ticker_items',
      'maintenance_mode',
      'platform_commission_percent',
      'gst_percent',
      'home_faqs',
    ];

    const sanitized: Record<string, unknown> = {};
    for (const key of allowedFields) {
      if (key in patch) sanitized[key] = patch[key];
    }

    if (Object.keys(sanitized).length === 0) {
      throw new HttpError('No valid CMS fields provided', 400);
    }

    const { data, error } = await supabaseAdmin
      .from('cms_settings')
      .update(sanitized)
      .eq('id', 1)
      .select('*')
      .single();

    if (error) throw new HttpError(error.message, 400);
    await writeAuditLog(supabaseAdmin, adminProfile, 'Updated CMS settings', 'cms_settings');
    return { cms: data };
  },

  async broadcast_notification({ supabaseAdmin, adminProfile, payload }) {
    const title = String(payload.title ?? '').trim();
    const body = String(payload.body ?? '').trim();
    const targetRole = String(payload.targetRole ?? 'all');
    const linkTo = payload.linkTo ? String(payload.linkTo) : null;

    if (!title || !body || !['student', 'educator', 'admin', 'all'].includes(targetRole)) {
      throw new HttpError('Valid title, body, and targetRole are required', 400);
    }

    const { data, error } = await supabaseAdmin
      .from('notifications')
      .insert({ title, body, target_role: targetRole, link_to: linkTo })
      .select('*')
      .single();

    if (error) throw new HttpError(error.message, 400);
    await writeAuditLog(supabaseAdmin, adminProfile, 'Broadcast notification', `${targetRole}: ${title}`);
    return { notification: data };
  },
};

Deno.serve(async (req) => {
  const cors = handleCors(req);
  if (cors) return cors;

  if (req.method !== 'POST') {
    return errorResponse('Method not allowed', 405);
  }

  try {
    const { profile, supabaseAdmin } = await requireAdminUser(req);
    const body = (await req.json()) as {
      action?: string;
      payload?: Record<string, unknown>;
    };

    const handler = body.action ? ACTION_HANDLERS[body.action] : undefined;
    if (!handler) {
      return errorResponse(`Unsupported admin action: ${body.action ?? ''}`, 400);
    }

    const result = await handler({
      supabaseAdmin,
      adminProfile: profile,
      payload: body.payload ?? {},
    });

    return jsonResponse(result);
  } catch (err) {
    if (err instanceof HttpError) {
      return errorResponse(err.message, err.status);
    }
    return errorResponse(err instanceof Error ? err.message : 'Admin action failed', 500);
  }
});
