'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import NameEntry from '@/components/NameEntry';
import { useSession } from '@/hooks/useSession';

export default function Home() {
  const router = useRouter();
  const { name, ready, setName } = useSession();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (ready && name) {
      router.replace('/feed');
    } else if (ready) {
      setShow(true);
    }
  }, [ready, name, router]);

  if (!show) return <div className="fixed inset-0 gradient-bg" />;

  return <NameEntry onSubmit={(n) => { setName(n); router.push('/feed'); }} />;
}
