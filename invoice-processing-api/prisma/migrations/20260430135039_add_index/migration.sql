-- CreateIndex
CREATE INDEX "Invoice_status_created_at_idx" ON "Invoice"("status", "created_at");
