import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = 'Loading your preparation workspace...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/25 mb-4">
        <Loader2 className="h-6 w-6 animate-spin text-blue-400" />
      </div>
      <p className="text-sm font-medium text-slate-300">{message}</p>
    </div>
  );
}
