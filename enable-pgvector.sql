CREATE EXTENSION IF NOT EXISTS vector;
-- Tenant isolation must be enforced in every query; consider PostgreSQL RLS.
-- Example policy pattern (adapt after adding user_id to each tenant-owned table):
-- ALTER TABLE "MemoryNode" ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY memory_owner_policy ON "MemoryNode"
-- USING (EXISTS (
--   SELECT 1 FROM "Companion" c
--   WHERE c.id = "MemoryNode"."companionId"
--     AND c."userId" = current_setting('app.user_id', true)
-- ));
