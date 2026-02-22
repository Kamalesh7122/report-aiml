'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { Loader2, UserMinus } from 'lucide-react';

interface RemoveMemberButtonProps {
  memberId: string; // team_members.id
  memberName: string;
  onRemoved: () => void;
}

export default function RemoveMemberButton({ memberId, memberName, onRemoved }: RemoveMemberButtonProps) {
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const handleRemove = async () => {
    setLoading(true);
    const { error } = await supabase.from('team_members').delete().eq('id', memberId);
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`${memberName} removed from team.`);
    onRemoved();
  };

  if (!confirming) {
    return (
      <button onClick={() => setConfirming(true)} className="btn-ghost text-xs flex items-center gap-1 text-red-400 hover:text-red-300">
        <UserMinus className="w-3.5 h-3.5" /> Remove
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-red-400">Remove {memberName}?</span>
      <button onClick={handleRemove} disabled={loading} className="text-xs btn-danger py-1 px-2 flex items-center gap-1">
        {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
        {loading ? 'Removing…' : 'Yes'}
      </button>
      <button onClick={() => setConfirming(false)} className="text-xs btn-ghost py-1 px-2">No</button>
    </div>
  );
}
