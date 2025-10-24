/*
  Warnings:

  - A unique constraint covering the columns `[invoiceNo]` on the table `Order` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `order` ADD COLUMN `invoiceNo` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Order_invoiceNo_key` ON `Order`(`invoiceNo`);
