import { useEffect, useState } from 'react';

export default function NetworkIndicator() {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const on  = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  return (
    <span className={`chip ${online ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
      <span className={`w-2 h-2 rounded-full ${online ? 'bg-green-500' : 'bg-orange-500'}`} />
      {online ? 'En ligne' : 'Hors ligne'}
    </span>
  );
}
