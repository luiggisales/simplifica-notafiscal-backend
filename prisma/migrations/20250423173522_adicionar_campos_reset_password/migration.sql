-- AlterTable
ALTER TABLE "Usuario" ADD COLUMN     "resetPasswordExpires" TIMESTAMP(3),
ADD COLUMN     "resetPasswordToken" TEXT,
ALTER COLUMN "updatedAt" DROP DEFAULT;
