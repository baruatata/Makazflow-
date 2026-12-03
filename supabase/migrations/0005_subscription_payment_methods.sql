alter table public.subscription_requests
  add column if not exists payment_method text;

alter table public.subscription_requests
  drop constraint if exists subscription_requests_payment_method_check;

alter table public.subscription_requests
  add constraint subscription_requests_payment_method_check
  check (payment_method is null or payment_method in ('mixx_by_yas', 'crdb_bank'));
