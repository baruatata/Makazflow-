-- Add the notification kind in its own migration so PostgreSQL commits the enum value first.
alter type public.notification_kind add value if not exists 'contract_signature_required';
