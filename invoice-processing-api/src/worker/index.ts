import { prisma } from '../db';
import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import path from 'path';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || '');

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const PROMPT = `Extract the following fields from this invoice:
- vendor_name
- invoice_number
- date
- due_date
- line_items (array of objects with: description, qty, unit_price)
- subtotal
- tax
- total_amount
- currency

Respond ONLY with a valid JSON object.`;

/**
 * Cleanup AI response by removing markdown blocks if present.
 */
function cleanResponse(text: string): string {
  return text.replace(/```json/g, '').replace(/```/g, '').trim();
}

/**
 * Resets stuck 'processing' invoices back to 'uploaded'.
 */
async function recoverStuckInvoices() {
  console.log('Checking for stuck invoices...');
  const result = await prisma.invoice.updateMany({
    where: { status: 'processing' },
    data: { 
      status: 'uploaded',
      error_message: 'Recovered after worker restart' 
    },
  });
  if (result.count > 0) {
    console.log(`Recovered ${result.count} stuck invoices.`);
  }
}

export async function startWorker() {
  await recoverStuckInvoices();
  console.log('Worker (Gemini) started. Polling for uploaded invoices...');

  while (true) {
    let currentInvoiceId = null;
    try {
      const invoice = await prisma.invoice.findFirst({
        where: { status: 'uploaded' },
        orderBy: { created_at: 'asc' },
      });

      if (!invoice) {
        await delay(3000);
        continue;
      }
      currentInvoiceId = invoice.id;

      await prisma.invoice.update({
        where: { id: invoice.id },
        data: { status: 'processing', error_message: null },
      });
      console.log(`Invoice ${invoice.id} is now processing (Gemini)...`);

      const filePath = path.join(process.cwd(), 'uploads', invoice.filename);
      if (!fs.existsSync(filePath)) {
        throw new Error('File not found on disk');
      }

      const fileBuffer = fs.readFileSync(filePath);
      const fileBase64 = fileBuffer.toString('base64');
      const ext = path.extname(invoice.filename).toLowerCase();

      let mimeType = '';
      if (ext === '.pdf') {
        mimeType = 'application/pdf';
      } else if (ext === '.jpg' || ext === '.jpeg') {
        mimeType = 'image/jpeg';
      } else if (ext === '.png') {
        mimeType = 'image/png';
      } else {
        throw new Error('Unsupported file format');
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

      const result = await model.generateContent([
        {
          inlineData: {
            data: fileBase64,
            mimeType
          }
        },
        PROMPT
      ]);

      const responseText = result.response.text();

      let extractedData;
      try {
        const cleaned = cleanResponse(responseText);
        extractedData = JSON.parse(cleaned);
      } catch (parseError) {
        throw new Error('Failed to parse JSON from Gemini response: ' + responseText);
      }

      await prisma.invoice.update({
        where: { id: invoice.id },
        data: {
          status: 'completed',
          extracted_data: JSON.stringify(extractedData),
        },
      });

      console.log(`Invoice ${invoice.id} processing COMPLETED.`);
      // Delay to avoid hitting rate limits when processing a burst of uploads
      await delay(4000);

    } catch (error: any) {
      console.error('Worker error:', error.message);
      
      if (currentInvoiceId) {
        try {
          await prisma.invoice.update({
            where: { id: currentInvoiceId },
            data: { status: 'failed', error_message: error.message },
          });
          console.log(`Invoice ${currentInvoiceId} processing FAILED.`);
        } catch (dbError) {
          console.error('Failed to update DB with error state:', dbError);
        }
      }
      await delay(5000);
    }
  }
}
