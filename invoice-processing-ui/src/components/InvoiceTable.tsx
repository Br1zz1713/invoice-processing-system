import { Link } from 'react-router-dom';
import { type Invoice } from '../lib/api';
import { StatusBadge } from './StatusBadge';
import { Eye, Clock } from 'lucide-react';

export const InvoiceTable = ({ invoices, loading }: { invoices: Invoice[]; loading: boolean }) => {
  if (loading && invoices.length === 0) {
    return (
      <div className="w-full h-64 flex flex-col items-center justify-center space-y-4 bg-white border border-slate-200 rounded-xl">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        <p className="text-slate-500 font-medium">Loading invoices...</p>
      </div>
    );
  }

  if (invoices.length === 0) {
    return (
      <div className="w-full h-64 flex flex-col items-center justify-center bg-white border border-slate-200 rounded-xl">
        <p className="text-slate-500 font-medium">No invoices uploaded yet</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
            <tr>
              <th scope="col" className="px-6 py-4">File Name</th>
              <th scope="col" className="px-6 py-4">Upload Date</th>
              <th scope="col" className="px-6 py-4">Status</th>
              <th scope="col" className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-900">
                  {invoice.filename}
                </td>
                <td className="px-6 py-4 text-slate-500 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  {new Date(invoice.created_at).toLocaleString()}
                </td>
                <td className="px-6 py-4">
                  <StatusBadge status={invoice.status} />
                </td>
                <td className="px-6 py-4 text-right">
                  <Link
                    to={`/invoices/${invoice.id}`}
                    className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
