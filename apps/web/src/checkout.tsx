import React, { useEffect, useRef, useState } from 'react';

declare global {
  interface Window { acceptUIResponseHandler?: (resp: any) => void; }
}

export default function Checkout() {
  const [loaded, setLoaded] = useState(false);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [apiLoginID, setApiLoginID] = useState<string>(import.meta.env.VITE_API_LOGIN_ID || '');
  const [clientKey, setClientKey] = useState<string>(import.meta.env.VITE_CLIENT_KEY || '');
  const [backendUrl, setBackendUrl] = useState<string>('/process-payment');
  const [status, setStatus] = useState<'idle' | 'opening' | 'tokenized' | 'posting' | 'success' | 'error'>('idle');
  const [opaqueData, setOpaqueData] = useState<{ dataDescriptor?: string; dataValue?: string }>({});
  const acceptBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://jstest.authorize.net/v3/AcceptUI.js';
    script.async = true;
    script.onload = () => setLoaded(true);
    script.onerror = () => setLoadingError('Failed to load AcceptUI script');
    document.head.appendChild(script);

    // Register global handler required by AcceptUI v3
    (window as any).acceptUIResponseHandler = (response: any) => {
      if (!response) return;
      const op = response.opaqueData || response;
      setOpaqueData({ dataDescriptor: op?.dataDescriptor, dataValue: op?.dataValue });
      setStatus('tokenized');
    };

    return () => {
      try { document.head.removeChild(script); } catch (e) { /* ignore */ }
      try { delete (window as any).acceptUIResponseHandler; } catch (e) { /* ignore */ }
    };
  }, []);

  function openAcceptUI() {
    setStatus('opening');
    acceptBtnRef.current?.click();
  }

  async function postToBackend() {
    if (!opaqueData.dataValue) return;
    setStatus('posting');
    try {
      const res = await fetch(backendUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ opaqueData, idempotencyKey: crypto.randomUUID() }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus('success');
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  }

  return (
    <div className="p-4 max-w-2xl">
      <h2 className="text-2xl font-bold">AcceptUI Minimal Checkout</h2>

      <div className="space-y-3 mt-4">
        <div>
          <label className="block text-sm">API Login ID</label>
          <input value={apiLoginID} onChange={e => setApiLoginID(e.target.value)} className="w-full p-2 border rounded" />
        </div>
        <div>
          <label className="block text-sm">Client Key</label>
          <input value={clientKey} onChange={e => setClientKey(e.target.value)} className="w-full p-2 border rounded" />
        </div>
        <div>
          <label className="block text-sm">Backend URL</label>
          <input value={backendUrl} onChange={e => setBackendUrl(e.target.value)} className="w-full p-2 border rounded" />
        </div>

        {/* Hidden AcceptUI button — AcceptUI reads data attributes on click */}
        <button
          ref={acceptBtnRef}
          className="AcceptUI"
          data-apiLoginID={apiLoginID}
          data-clientKey={clientKey}
          data-acceptUIResponseHandler="acceptUIResponseHandler"
          style={{ display: 'none' }}
        >
          AcceptUI hidden button
        </button>

        <div className="flex gap-2">
          <button onClick={openAcceptUI} className="px-4 py-2 rounded bg-blue-600 text-white">Open AcceptUI</button>
          <button onClick={postToBackend} disabled={!opaqueData.dataValue} className="px-4 py-2 rounded border">
            Post to Backend
          </button>
        </div>

        <div>
          <strong>Status:</strong> {status}
        </div>

        <div>
          <strong>Opaque data:</strong>
          <pre className="mt-2 p-2 bg-slate-100 rounded">{JSON.stringify(opaqueData, null, 2)}</pre>
        </div>
        {loadingError && <p className="text-red-600">{loadingError}</p>}
      </div>
    </div>
  );
}
