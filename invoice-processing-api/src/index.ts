import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import invoicesRouter from './routes/invoices';
import chatRouter from './routes/chat';
import { startWorker } from './worker';


const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/invoices', invoicesRouter);
app.use('/chat', chatRouter);

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  
  // Start the background worker after server starts
  startWorker().catch(console.error);
});
