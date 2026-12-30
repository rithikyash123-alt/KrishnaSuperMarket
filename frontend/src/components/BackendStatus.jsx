import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

export default function BackendStatus() {
  const [status, setStatus] = useState('checking');
  const [apiDetails, setApiDetails] = useState(null);

  const checkConnection = async () => {
    setStatus('checking');

    try {
      const res = await fetch('http://localhost:5000/');

      const data = await res.json();

      if (res.ok && (data?.status === 'healthy' || data?.message)) {
        setStatus('online');
        setApiDetails(data);
      } else {
        setStatus('offline');
      }
    } catch (error) {
      console.error('Backend connection error:', error);
      setStatus('offline');
    }
  };

  useEffect(() => {
    checkConnection();

    const interval = setInterval(checkConnection, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="backend-status-container">
      {status === 'checking' && (
        <div className="status-pill status-checking">
          <RefreshCw className="animate-spin icon-sm" />
          <span>Verifying backend connection...</span>
        </div>
      )}

      {status === 'online' && (
        <div className="status-pill status-online">
          <CheckCircle2 className="icon-sm text-green" />
          <span>
            <strong>Express Backend Connected:</strong>{' '}
            {apiDetails?.message || 'Sri Krishna Super Market API is live'}
          </span>
        </div>
      )}

      {status === 'offline' && (
        <div className="status-pill status-offline">
          <AlertCircle className="icon-sm text-amber" />
          <span>
            <strong>Backend Offline:</strong> Please start the backend with{' '}
            <code>npm start</code> in the <code>SUP 1</code> folder.
          </span>
          <button onClick={checkConnection} className="retry-btn">
            Retry
          </button>
        </div>
      )}
    </div>
  );
}