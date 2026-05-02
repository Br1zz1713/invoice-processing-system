const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export interface Invoice {
  id: string;
  filename: string;
  status: 'uploaded' | 'processing' | 'completed' | 'failed';
  extracted_data: any;
  error_message?: string | null;
  created_at: string;
}

export const api = {
  getInvoices: async (): Promise<Invoice[]> => {
    const res = await fetch(`${API_URL}/invoices`);
    if (!res.ok) throw new Error('Failed to fetch invoices');
    return res.json();
  },

  getInvoice: async (id: string): Promise<Invoice> => {
    const res = await fetch(`${API_URL}/invoices/${id}`);
    if (!res.ok) throw new Error('Failed to fetch invoice');
    return res.json();
  },

  uploadInvoice: async (file: File): Promise<Invoice> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_URL}/invoices`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) throw new Error('Failed to upload invoice');
    const data = await res.json();
    return data.invoice;
  },

  retryInvoice: async (id: string): Promise<Invoice> => {
    const res = await fetch(`${API_URL}/invoices/${id}/retry`, {
      method: 'PATCH',
    });
    if (!res.ok) throw new Error('Failed to retry invoice');
    const data = await res.json();
    return data.invoice;
  },

  sendChatMessage: async (messages: any[]) => {
    const res = await fetch(`${API_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
    });
    if (!res.ok) throw new Error('Failed to send message');
    return res.json();
  },
};
