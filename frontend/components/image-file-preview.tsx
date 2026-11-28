'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

export function ImageFilePreview({
  file,
  onRemove,
}: {
  file: File;
  onRemove: () => void;
}) {
  const t = useTranslations('common');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="flex items-center gap-3 rounded-lg border border-border p-2">
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
        {previewUrl && (
          <Image src={previewUrl} alt="" fill unoptimized className="object-cover" />
        )}
      </div>
      <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{file.name}</p>
      <Button type="button" variant="outline" size="sm" onClick={onRemove}>
        {t('remove')}
      </Button>
    </div>
  );
}
