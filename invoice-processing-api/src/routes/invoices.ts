import { Router, Request, Response } from 'express';
import { upload } from '../middlewares/upload';
import { prisma } from '../db';

const router = Router();

// POST /invoices
router.post('/', (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    next();
  });
}, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'File is required' });
      return;
    }

    const invoice = await prisma.invoice.create({
      data: {
        filename: req.file.filename,
        status: 'uploaded',
      },
    });

    res.status(201).json({
      message: 'Invoice uploaded successfully',
      invoice,
    });
  } catch (error) {
    console.error('Error uploading invoice:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /invoices
router.get('/', async (req: Request, res: Response) => {
  try {
    const invoices = await prisma.invoice.findMany({
      select: {
        id: true,
        filename: true,
        status: true,
        created_at: true,
        extracted_data: true,
        error_message: true,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    // Parse JSON string back to object
    const formattedInvoices = invoices.map((inv) => ({
      ...inv,
      extracted_data: inv.extracted_data ? JSON.parse(inv.extracted_data) : null,
    }));

    res.json(formattedInvoices);
  } catch (error) {
    console.error('Error fetching invoices:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /invoices/:id
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;

    const invoice = await prisma.invoice.findUnique({
      where: { id },
    });

    if (!invoice) {
      res.status(404).json({ error: 'Invoice not found' });
      return;
    }

    res.json({
      ...invoice,
      extracted_data: invoice.extracted_data ? JSON.parse(invoice.extracted_data) : null,
    });
  } catch (error) {
    console.error('Error fetching invoice:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /invoices/:id/retry
router.patch('/:id/retry', async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;

    const invoice = await prisma.invoice.findUnique({
      where: { id },
    });

    if (!invoice) {
      res.status(404).json({ error: 'Invoice not found' });
      return;
    }

    if (invoice.status !== 'failed') {
      res.status(400).json({ error: 'Only failed invoices can be retried' });
      return;
    }

    const updatedInvoice = await prisma.invoice.update({
      where: { id },
      data: { status: 'uploaded', error_message: null },
    });

    res.json({
      message: 'Invoice queued for retry',
      invoice: updatedInvoice,
    });

  } catch (error) {
    console.error('Error retrying invoice:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
