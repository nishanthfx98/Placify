export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="glass-card p-10 text-center flex flex-col items-center justify-center">
      {Icon && (
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-800 border border-slate-700/80 text-blue-400 mb-4">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-slate-100">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-400">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
