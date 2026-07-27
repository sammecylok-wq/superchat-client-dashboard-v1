-- Repeatable demo seed for SuperChat Client Dashboard V1.
-- This file creates no Auth users, passwords, secrets or credentials.

do $$
declare
  target_workspace_id uuid;
begin
  insert into public.workspaces (name, slug, industry, timezone, system_status)
  values ('3 Sense Organic Scalp Care', '3-sense-organic', 'Scalp Care Centre', 'Asia/Kuala_Lumpur', 'running')
  on conflict (slug) do update set
    name = excluded.name,
    industry = excluded.industry,
    timezone = excluded.timezone,
    system_status = excluded.system_status
  returning id into target_workspace_id;

  if target_workspace_id is null then
    select id into target_workspace_id from public.workspaces where slug = '3-sense-organic';
  end if;

  insert into public.contacts (id, workspace_id, external_id, display_name, phone_masked, source, status, is_demo, created_at)
  values
    ('10000000-0000-4000-8000-000000000001', target_workspace_id, 'demo-contact-1', 'Alicia (Demo)', '+60 12-*** 6789', 'whatsapp', 'active', true, now() - interval '2 days'),
    ('10000000-0000-4000-8000-000000000002', target_workspace_id, 'demo-contact-2', 'Mei Ling (Demo)', '+60 16-*** 2421', 'whatsapp', 'active', true, now() - interval '5 days'),
    ('10000000-0000-4000-8000-000000000003', target_workspace_id, 'demo-contact-3', null, '+60 11-*** 9054', 'whatsapp', 'waiting', true, now() - interval '9 days'),
    ('10000000-0000-4000-8000-000000000004', target_workspace_id, 'demo-contact-4', 'Farah (Demo)', '+60 17-*** 4180', 'whatsapp', 'closed', true, now() - interval '18 days')
  on conflict (id) do update set
    workspace_id = excluded.workspace_id,
    display_name = excluded.display_name,
    phone_masked = excluded.phone_masked,
    status = excluded.status,
    is_demo = true;

  insert into public.conversations (id, workspace_id, contact_id, last_message, conversation_status, current_flow, current_step, last_message_at, is_demo)
  values
    ('20000000-0000-4000-8000-000000000001', target_workspace_id, '10000000-0000-4000-8000-000000000001', '想了解头皮护理和下星期的预约时间。', 'booking', 'booking', 'select_time', now() - interval '18 minutes', true),
    ('20000000-0000-4000-8000-000000000002', target_workspace_id, '10000000-0000-4000-8000-000000000002', '请问护理前需要做什么准备？', 'active', 'faq', 'answered', now() - interval '2 hours', true),
    ('20000000-0000-4000-8000-000000000003', target_workspace_id, '10000000-0000-4000-8000-000000000003', '我想由负责人联系我。', 'waiting', 'handover', 'waiting_owner', now() - interval '5 hours', true),
    ('20000000-0000-4000-8000-000000000004', target_workspace_id, '10000000-0000-4000-8000-000000000004', '谢谢，预约已经确认。', 'closed', 'booking', 'completed', now() - interval '1 day', true)
  on conflict (id) do update set
    workspace_id = excluded.workspace_id,
    contact_id = excluded.contact_id,
    last_message = excluded.last_message,
    conversation_status = excluded.conversation_status,
    last_message_at = excluded.last_message_at,
    is_demo = true;

  insert into public.bookings (id, workspace_id, contact_id, service_name, booking_date, booking_time, status, notes, is_demo)
  values
    ('30000000-0000-4000-8000-000000000001', target_workspace_id, '10000000-0000-4000-8000-000000000001', 'Organic Scalp Consultation', current_date + 2, '14:30', 'confirmed', 'Demo booking', true),
    ('30000000-0000-4000-8000-000000000002', target_workspace_id, '10000000-0000-4000-8000-000000000002', 'Scalp Care Treatment', current_date + 5, '11:00', 'pending', 'Demo booking', true),
    ('30000000-0000-4000-8000-000000000003', target_workspace_id, '10000000-0000-4000-8000-000000000004', 'Follow-up Treatment', current_date - 1, '16:00', 'completed', 'Demo booking', true)
  on conflict (id) do update set
    workspace_id = excluded.workspace_id,
    contact_id = excluded.contact_id,
    booking_date = excluded.booking_date,
    booking_time = excluded.booking_time,
    status = excluded.status,
    is_demo = true;

  insert into public.handover_events (id, workspace_id, contact_id, conversation_id, reason, priority, status, is_demo, created_at)
  values
    ('40000000-0000-4000-8000-000000000001', target_workspace_id, '10000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000003', 'Customer requested a call from the person in charge.', 'high', 'open', true, now() - interval '5 hours'),
    ('40000000-0000-4000-8000-000000000002', target_workspace_id, '10000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000002', 'Service suitability needs a human review.', 'medium', 'in_progress', true, now() - interval '2 hours')
  on conflict (id) do update set
    workspace_id = excluded.workspace_id,
    reason = excluded.reason,
    priority = excluded.priority,
    status = excluded.status,
    is_demo = true;

  insert into public.connections (id, workspace_id, provider, status, last_synced_at, display_message, is_demo)
  values
    ('60000000-0000-4000-8000-000000000001', target_workspace_id, 'whatsapp', 'connected', now() - interval '12 minutes', 'Demo connection status', true),
    ('60000000-0000-4000-8000-000000000002', target_workspace_id, 'telegram', 'connected', now() - interval '20 minutes', 'Demo connection status', true),
    ('60000000-0000-4000-8000-000000000003', target_workspace_id, 'google_sheets', 'action_required', now() - interval '1 day', 'Demo connection status', true),
    ('60000000-0000-4000-8000-000000000004', target_workspace_id, 'google_calendar', 'not_configured', null, 'Demo connection status', true)
  on conflict (workspace_id, provider) do update set
    status = excluded.status,
    last_synced_at = excluded.last_synced_at,
    display_message = excluded.display_message,
    is_demo = true;

  insert into public.activity_logs (id, workspace_id, event_type, title, description, metadata, is_demo, created_at)
  values
    ('50000000-0000-4000-8000-000000000001', target_workspace_id, 'conversation', 'New WhatsApp enquiry received', 'Demo activity', '{}'::jsonb, true, now() - interval '18 minutes'),
    ('50000000-0000-4000-8000-000000000002', target_workspace_id, 'conversation', 'FAQ answered', 'Demo activity', '{}'::jsonb, true, now() - interval '1 hour'),
    ('50000000-0000-4000-8000-000000000003', target_workspace_id, 'booking', 'Booking flow started', 'Demo activity', '{}'::jsonb, true, now() - interval '2 hours'),
    ('50000000-0000-4000-8000-000000000004', target_workspace_id, 'booking', 'Booking completed', 'Demo activity', '{}'::jsonb, true, now() - interval '4 hours'),
    ('50000000-0000-4000-8000-000000000005', target_workspace_id, 'notification', 'Telegram notification sent', 'Demo activity', '{}'::jsonb, true, now() - interval '5 hours'),
    ('50000000-0000-4000-8000-000000000006', target_workspace_id, 'human_takeover', 'Human takeover requested', 'Demo activity', '{}'::jsonb, true, now() - interval '6 hours'),
    ('50000000-0000-4000-8000-000000000007', target_workspace_id, 'customer_record', 'Customer record updated', 'Demo activity', '{}'::jsonb, true, now() - interval '8 hours'),
    ('50000000-0000-4000-8000-000000000008', target_workspace_id, 'connection', 'Connection status changed', 'Demo activity', '{}'::jsonb, true, now() - interval '1 day')
  on conflict (id) do update set
    workspace_id = excluded.workspace_id,
    event_type = excluded.event_type,
    title = excluded.title,
    description = excluded.description,
    is_demo = true,
    created_at = excluded.created_at;
end $$;
