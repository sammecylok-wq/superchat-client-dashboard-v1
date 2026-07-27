-- Add the production default role in its own migration.
-- PostgreSQL requires a commit before a newly added enum value is used.

alter type public.workspace_role add value if not exists 'member';

