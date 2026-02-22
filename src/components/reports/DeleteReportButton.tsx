'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Trash2, Loader2 } from 'lucide-react';

interface DeleteReportButtonProps {
  reportId: string;
}

export default function DeleteReportButton({ reportId }: DeleteReportButtonProps) {
  const router = useRouter();
  const supabase = createClient();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    const { error } = await supabase.from('daily_reports').delete().eq('id', reportId);
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success('Report deleted.');
    router.push('/dashboard/reports');
    router.refresh();
  };

  if (!confirming) {
    return (
      <button onClick={() => setConfirming(true)} className="btn-danger flex items-center gap-2">
        <Trash2 className="w-4 h-4" />
        Delete
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-red-400">Confirm delete?</span>
      <button onClick={handleDelete} disabled={loading} className="btn-danger flex items-center gap-1.5 py-1.5 text-xs">
        {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
        {loading ? 'Deleting…' : 'Yes, delete'}
      </button>
      <button onClick={() => setConfirming(false)} className="btn-ghost py-1.5 text-xs">
        Cancel
      </button>
    </div>
  );
}
