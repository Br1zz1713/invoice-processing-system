import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, type Invoice } from '../lib/api';
import { StatusBadge } from '../components/StatusBadge';
import { ArrowLeft, RefreshCw, Database, Code } from 'lucide-react';
import toast from 'react-hot-toast';

export const InvoiceDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [showJson, setShowJson] = useState(false);

  const fetchInvoice = async () => {
    if (!id) return;
    try {
      const data = await api.getInvoice(id);
      setInvoice(data);
    } catch (error) {
      toast.error('Failed to load invoice details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoice();
    const interval = setInterval(() => {
      // Poll only if status is not final
      if (invoice?.status === 'uploaded' || invoice?.status === 'processing') {
        fetchInvoice();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [id, invoice?.status]);

  const handleRetry = async () => {
    if (!id) return;
    setRetrying(true);
    try {
      await api.retryInvoice(id);
      toast.success('Retry queued successfully');
      fetchInvoice();
    } catch (error: any) {
      toast.error(error.message || 'Failed to retry');
    } finally {
      setRetrying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-slate-800">Invoice not found</h2>
        <Link to="/" className="text-indigo-600 hover:underline mt-4 inline-block">
          Return to list
        </Link>
      </div>
    );
  }

  const isFinal = invoice.status === 'completed' || invoice.status === 'failed';
  const extData = invoice.extracted_data;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <Link to="/" className="flex items-center text-slate-500 hover:text-slate-900 transition-colors font-medium">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Invoices
        </Link>
        <StatusBadge status={invoice.status} />
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 break-all">{invoice.filename}</h1>
            <p className="text-slate-500 mt-1 flex items-center gap-2">
              <span className="font-medium text-xs bg-slate-100 px-2 py-1 rounded text-slate-600">ID: {invoice.id}</span>
              Uploaded on {new Date(invoice.created_at).toLocaleString()}
            </p>
          </div>

          {invoice.status === 'failed' && (
            <button
              onClick={handleRetry}
              disabled={retrying}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium shadow-sm transition-colors disabled:opacity-70"
            >
              <RefreshCw className={`w-4 h-4 ${retrying ? 'animate-spin' : ''}`} />
              {retrying ? 'Retrying...' : 'Retry Processing'}
            </button>
          )}
          
          {invoice.status === 'processing' && (
             <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg font-medium border border-blue-100">
               <RefreshCw className="w-4 h-4 animate-spin" />
               Processing...
             </div>
          )}
        </div>

        {invoice.status === 'failed' && invoice.error_message && (
          <div className="mt-6 bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl flex items-start gap-3">
            <RefreshCw className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
            <div>
              <h3 className="text-sm font-semibold text-red-900">Processing Failed</h3>
              <p className="text-sm mt-1">{invoice.error_message}</p>
            </div>
          </div>
        )}

        {isFinal && (
          <div className="mt-8 border-t border-slate-200 pt-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
                <Database className="w-5 h-5 text-indigo-600" />
                Extracted Data
              </h2>
              <button
                onClick={() => setShowJson(!showJson)}
                className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-md transition-colors"
              >
                <Code className="w-4 h-4" />
                {showJson ? 'View UI' : 'View Raw JSON'}
              </button>
            </div>

            {showJson ? (
              <pre className="bg-slate-900 text-slate-50 p-6 rounded-xl overflow-x-auto text-sm shadow-inner">
                <code>{JSON.stringify(extData, null, 2) || 'null'}</code>
              </pre>
            ) : invoice.status === 'completed' && extData ? (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <p className="text-sm text-slate-500 font-medium">Vendor</p>
                    <p className="text-lg font-semibold text-slate-900 mt-1">{extData.vendor_name || 'N/A'}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <p className="text-sm text-slate-500 font-medium">Date</p>
                    <p className="text-lg font-semibold text-slate-900 mt-1">{extData.date || 'N/A'}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <p className="text-sm text-slate-500 font-medium">Total</p>
                    <p className="text-lg font-semibold text-emerald-600 mt-1">${extData.total_amount ?? '0.00'}</p>
                  </div>
                </div>

                {extData.line_items && extData.line_items.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">Line Items</h3>
                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                      <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                          <tr>
                            <th className="px-6 py-3">Description</th>
                            <th className="px-6 py-3 text-right">Qty</th>
                            <th className="px-6 py-3 text-right">Unit Price</th>
                            <th className="px-6 py-3 text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {extData.line_items.map((item: any, i: number) => (
                            <tr key={i} className="hover:bg-slate-50">
                              <td className="px-6 py-4 text-slate-900">{item.description || 'N/A'}</td>
                              <td className="px-6 py-4 text-right text-slate-700">{item.qty || 1}</td>
                              <td className="px-6 py-4 text-right text-slate-700">${Number(item.unit_price || 0).toFixed(2)}</td>
                              <td className="px-6 py-4 text-right font-medium text-slate-700">${(Number(item.qty || 1) * Number(item.unit_price || 0)).toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-100 border-dashed">
                <p className="text-slate-500">No data could be extracted.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
