-- AlterTable
ALTER TABLE "VisionModel" ADD COLUMN     "healthyConfidenceThreshold" DOUBLE PRECISION NOT NULL DEFAULT 0.85,
ADD COLUMN     "inputDtype" TEXT NOT NULL DEFAULT 'float32',
ALTER COLUMN "quantization" SET DEFAULT 'FLOAT16',
ALTER COLUMN "confidenceThreshold" SET DEFAULT 0.70;

