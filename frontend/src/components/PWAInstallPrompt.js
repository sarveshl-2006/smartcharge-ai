import { useState, useEffect } from 'react';
import { MdInstallMobile, MdClose } from 'react-icons/md';

export default function PWAInstallPrompt() {
  const [prompt, setPrompt] = useState(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/service-worker.js').catch(() => {});
    }

    const handler = (e) => {
      e.preventDefault();
      setPrompt(e);
      setShow(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const install = async () => {
    if (!prompt) return;
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === 'accepted') setShow(false);
  };

  if (!show) return null;

  return (
    <div style={{
      position: 'fixed', bottom: 20, left: '50%', transform: 'translateX(-50%)',
      background: '#162033', border: '1px solid rgba(0,191,255,0.3)',
      borderRadius: 14, padding: '14px 20px', zIndex: 9999,
      display: 'flex', alignItems: 'center', gap: 14,
      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
      animation: 'fadeInUp 0.4s ease',
      maxWidth: 420, width: '90%'
    }}>
      <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg, #00BFFF, #0080ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <MdInstallMobile size={22} color="white" />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>Install SmartCharge App</div>
        <div style={{ fontSize: 11, color: '#B0BEC5', marginTop: 2 }}>Add to home screen for quick access</div>
      </div>
      <button onClick={install} className="btn-primary" style={{ padding: '7px 14px', fontSize: 12, flexShrink: 0 }}>
        Install
      </button>
      <button onClick={() => setShow(false)} style={{ background: 'none', border: 'none', color: '#B0BEC5', cursor: 'pointer', flexShrink: 0 }}>
        <MdClose size={18} />
      </button>
    </div>
  );
}
