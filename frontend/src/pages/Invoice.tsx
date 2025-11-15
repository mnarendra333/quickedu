import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { API_URL } from '../lib/api';

export default function Invoice() {
  const { id } = useParams();
  const token = localStorage.getItem('token');
  const [invoice, setInvoice] = useState<any | null>(null);

  useEffect(() => {
    (async () => {
      if (!id || !token) return;
      const res = await fetch(`${API_URL}/api/invoices/me`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const list = await res.json();
        const inv = list.find((x: any) => String(x.id) === String(id));
        if (inv) setInvoice(inv);
      }
    })();
  }, [id, token]);

  if (!token) return <div className="container py-5"><p>Please login to view invoice.</p></div>;
  if (!invoice) return <div className="container py-5"><p>Loading invoice...</p></div>;

  const sum = (invoice.items || []).reduce((a: number, it: any) => a + Number(it.price || 0), 0);

  const onDownload = async () => {
    if (!id || !token) return;
    const res = await fetch(`${API_URL}/api/invoices/${id}/download`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${id}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="container-xxl py-5">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3 className="m-0">Invoice #{invoice.id}</h3>
          <button className="btn btn-outline-primary" onClick={onDownload}>Download</button>
        </div>
        <div className="border p-4 bg-white">
          <div className="row">
            <div className="col">
              <div className="fw-bold">Billed To</div>
              <div>{invoice.user?.fullName || 'You'}</div>
              <div>{invoice.user?.email}</div>
            </div>
            <div className="col text-end">
              <div>Payment: {invoice.gateway}</div>
              <div>Order: {invoice.orderId}</div>
              <div>Date: {new Date(invoice.createdAt).toLocaleString()}</div>
            </div>
          </div>
          <hr />
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr><th>Course</th><th className="text-end">Price</th></tr>
              </thead>
              <tbody>
                {(invoice.items || []).map((it: any) => (
                  <tr key={it.id}><td>{it.courseTitle}</td><td className="text-end">${Number(it.price||0).toFixed(2)}</td></tr>
                ))}
              </tbody>
              <tfoot>
                <tr><th>Total</th><th className="text-end">${Number(sum).toFixed(2)} {invoice.currency}</th></tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}


