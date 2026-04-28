-- =====================================================================
-- Migration 0001 — Extensões
-- =====================================================================
-- Habilita features do Postgres usadas no schema.
--
-- pgcrypto: gera UUIDs (gen_random_uuid)
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
