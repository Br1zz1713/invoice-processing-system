import { UploadZone } from '../components/UploadZone';
import { InvoiceTable } from '../components/InvoiceTable';
import { useInvoices } from '../hooks/useInvoices';
import { FileSearch } from 'lucide-react';

export const InvoicesPage = () => {
  const { invoices, loading, refresh } = useInvoices(3000);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Invoices</h1>
        <p className="text-slate-500 mt-2 text-lg">Upload and process your documents.</p>
      </header>

      <section>
        <UploadZone onUploadSuccess={refresh} />
      </section>

      <section>
        <div className="flex items-center gap-2 mb-4 text-slate-800">
          <FileSearch className="w-5 h-5" />
          <h2 className="text-xl font-semibold">Recent Invoices</h2>
        </div>
        <InvoiceTable invoices={invoices} loading={loading} />
      </section>
    </div>
  );
};
