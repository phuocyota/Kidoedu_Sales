import { useEffect } from 'react';
import Icon from './Icon';

export default function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onDismiss, 2500);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss]);

  return (
    <div className="toast-region" role="status">
      {message && <div className="toast"><span className="toast-icon"><Icon name="check" /></span>{message}</div>}
    </div>
  );
}
