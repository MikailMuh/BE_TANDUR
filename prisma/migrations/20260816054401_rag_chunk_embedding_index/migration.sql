-- Team item #2 (SourceOfTruth/pesanDariTeam.md): ANN index for RagChunk.embedding.
-- Written as raw SQL because Prisma has no schema-level representation for hnsw
-- (embedding is Unsupported("vector(768)")); it lives in the migration so it is
-- replayed into the shadow database and never reads as drift.

-- CreateIndex
-- Matches the `<=>` cosine-distance operator. Queries must ORDER BY
-- embedding <=> $query LIMIT n for the planner to choose this index.
CREATE INDEX "RagChunk_embedding_hnsw_idx"
  ON "RagChunk" USING hnsw (embedding vector_cosine_ops)
  WITH (m = 16, ef_construction = 64);

-- The two btree indexes requested alongside it are intentionally omitted --
-- both already exist from 20260812140328_init and re-issuing them here would
-- abort the migration on "relation already exists":
--   * RagChunk("documentId")   -> covered by RagChunk_documentId_order_idx,
--     whose leading column is documentId, so a documentId-only lookup already
--     uses it. A second index would only add write cost.
--   * RagDocument("commodity") -> already created verbatim as
--     RagDocument_commodity_idx (init/migration.sql:868).
