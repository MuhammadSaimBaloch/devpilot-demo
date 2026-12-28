import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { price } from './catalogue.js';
import './style.css';

function Store() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  async function refresh(sku) {
    setError(false);
    setBusy(true);
    try {
      if (sku) {
        const result = await fetch('/api/votes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sku }),
        });
        if (!result.ok) throw Error();
      }
      const response = await fetch('/api/products');
      if (!response.ok) throw Error();
      setProducts(await response.json());
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void refresh();
  }, []);
  return (
    <>
      <header>
        <strong>Studio Supply</strong>
        <span>Sample catalogue</span>
      </header>
      <h1>On the desk</h1>
      <p>Vote for the piece you’d choose for your workspace.</p>
      {error && (
        <p role="alert">
          We couldn’t refresh the catalogue. <button onClick={() => refresh()}>Refresh</button>
        </p>
      )}
      <section aria-busy={busy}>
        {products.map((p) => (
          <article key={p.sku}>
            <div className={p.sku} aria-hidden="true">
              <i />
            </div>
            <h2>{p.name}</h2>
            <p>{price(p.price)}</p>
            <button
              disabled={busy}
              onClick={() => refresh(p.sku)}
              aria-label={'Vote for ' + p.name}
            >
              Vote <span aria-live="polite">{p.votes}</span>
            </button>
          </article>
        ))}
      </section>
    </>
  );
}
createRoot(document.getElementById('root')).render(<Store />);
