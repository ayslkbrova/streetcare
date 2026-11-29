# Database scripts

Run SQL scripts manually in the Supabase SQL editor. Stop the backend before
running a script and restart it after the script succeeds. `DB_SYNCHRONIZE`
must remain `false`; the application does not apply schema changes.

## Numbered scripts present in this repository

The repository currently contains `004-admin.sql` and `005-notifications.sql`.
Numbered scripts `001`–`003` are not present, so their contents and whether they
were applied cannot be established from this repository. Do not treat the
un-numbered legacy scripts below as replacements for those missing migrations.

Run the numbered scripts in this order when the database has the required
StreetCare base schema:

1. `004-admin.sql` — adds user roles/blocking, shelter rejection status and
   reason, and the admin audit table.
2. `005-notifications.sql` — adds notification preferences/location and the
   notifications table.

`005-notifications.sql` depends on the existing `users` table. Both numbered
scripts are intended to be safe to run more than once.

## Legacy, un-numbered scripts

- `timestamps-to-timestamptz.sql` converts existing timestamp columns to
  `timestamptz`. It is a one-time migration, not safe to rerun blindly. Verify
  the current column types and whether it has already been applied first.
- `normalize-species-category.sql` normalizes existing species/category data
  and adds language enums/columns. Verify the base tables and current column
  types before running; do not assume it belongs to the numbered chain.
