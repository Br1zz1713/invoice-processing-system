import { useState, useEffect } from 'react';
import { api, type Invoice } from '../lib/api';

export const useInvoices = (pollingIntervalMs = 3000) => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInvoices = async () => {
    try {
      const data = await api.getInvoices();
      setInvoices(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch invoices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
    
    const interval = setInterval(() => {
      fetchInvoices();
    }, pollingIntervalMs);

    return () => clearInterval(interval);
  }, [pollingIntervalMs]);

  return { invoices, loading, error, refresh: fetchInvoices };
};
