'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AiAssistantModal } from '@/components/ai/AiAssistantModal';

export default function AiPage() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="min-h-screen w-full bg-slate-900 flex items-center justify-center">
      <AiAssistantModal
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          router.push('/dashboard');
        }}
      />
    </div>
  );
}
