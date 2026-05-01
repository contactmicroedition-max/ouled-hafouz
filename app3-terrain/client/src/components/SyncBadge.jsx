export default function SyncBadge({ status }) {
  const map = {
    pending: { cls: 'bg-amber-100 text-amber-700', icon: '⏳', label: 'En attente' },
    syncing: { cls: 'bg-blue-100 text-blue-700',   icon: '↻',  label: 'Sync...' },
    synced:  { cls: 'bg-green-100 text-green-700', icon: '✅', label: 'Synchronisé' },
    error:   { cls: 'bg-red-100 text-red-700',     icon: '❌', label: 'Erreur' },
  };
  const s = map[status] || map.pending;
  return <span className={`chip ${s.cls}`}>{s.icon} {s.label}</span>;
}
