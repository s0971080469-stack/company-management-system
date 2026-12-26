-- Apply before deploying the Site Staffing page. No personnel/payroll rows change.
insert into public.app_collection_versions (collection_key, version)
values ('site_staffing', 0)
on conflict (collection_key) do nothing;
