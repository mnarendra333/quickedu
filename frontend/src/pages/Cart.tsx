import { useEffect, useState } from 'react';
import { API_URL } from '../lib/api';
import { useToast } from '../context/ToastContext';

export default function Cart() {
  const [cart, setCart] = useState<any | null>(null);
  const token = localStorage.getItem('token');
  const { show } = useToast();

  useEffect(() => {
    (async () => {
      if (!token) return;
      const res = await fetch(`${API_URL}/api/cart`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setCart(await res.json());
    })();
  }, [token]);

  const onCheckout = async () => {
    const res = await fetch(`${API_URL}/api/checkout`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } });
    const data = await res.json();
    if (data.mock) alert(`Mock payment success for amount ${data.amount/100} ${data.currency}`);
    else alert(`Stripe client secret created. In a real app, render Stripe Elements with clientSecret: ${data.clientSecret}`);
  };

  const loadScript = (src: string) => new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

  const onRazorpay = async () => {
    if (!token) return;
    const ok = await loadScript('https://checkout.razorpay.com/v1/checkout.js');
    if (!ok) { alert('Razorpay SDK failed to load'); return; }
    const res = await fetch(`${API_URL}/api/checkout/razorpay`, {
      method:'POST',
      headers:{ Authorization:`Bearer ${token}`, 'Content-Type':'application/json' },
      body: JSON.stringify({ amountCents: Math.round(sum * 100), currency: 'INR' })
    });
    const data = await res.json();
    const options: any = {
      key: data.keyId,
      amount: data.amount,
      currency: data.currency || 'INR',
      name: 'eLEARNING',
      description: 'Course purchase',
      order_id: data.orderId,
      handler: async function (response: any) {
        try {
          const conf = await fetch(`${API_URL}/api/checkout/razorpay/confirm`, {
            method:'POST',
            headers:{ Authorization:`Bearer ${token}`, 'Content-Type':'application/json' },
            body: JSON.stringify({ orderId: data.orderId, paymentId: response.razorpay_payment_id })
          });
          if (conf.ok) {
            const { invoiceId } = await conf.json();
            window.dispatchEvent(new CustomEvent('cart:updated'));
            show('Payment successful. Invoice generated.', 'success');
            window.location.assign(`/invoice/${invoiceId}`);
          } else {
            show('Payment captured but invoice creation failed', 'danger');
          }
        } catch (e) {
          show('Error confirming payment', 'danger');
        }
      },
      prefill: {},
      notes: {},
      theme: { color: '#06BBCC' }
    };
    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  };

  if (!token) return <div className="container py-5"><p>Please login to view your cart.</p></div>;
  if (!cart) return <div className="container py-5"><p>Loading cart...</p></div>;
  const items = cart.items || [];
  const sum = items.reduce((acc: number, it: any) => acc + Number(it.price ?? 0), 0);

  return (
    <div className="container-xxl py-5">
      <div className="container">
        <h3 className="mb-4">Your Cart</h3>
        {items.length === 0 ? <p>No items in cart.</p> : (
          <>
            <div className="row g-3">
              {items.map((it: any) => (
                <div key={it.id} className="col-12 d-flex align-items-center border p-3">
                  <img src={it.thumbnailUrl} alt="" width={80} height={60} className="me-3" />
                  <div className="flex-fill">
                    <div className="fw-bold">{it.title}</div>
                    <div>${Number(it.price ?? 0).toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="d-flex justify-content-between align-items-center mt-4">
              <h5>Total: ${sum.toFixed(2)}</h5>
              <div className="d-flex gap-2">
                <button className="btn btn-outline-primary" onClick={onCheckout}>Stripe Checkout</button>
                <button className="btn btn-primary" onClick={onRazorpay}>Pay with Razorpay</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

