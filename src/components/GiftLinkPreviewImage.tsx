"use client";

import React, { useEffect, useState } from "react";
import { Gift } from "lucide-react";
import { cn, sanitizeHttpUrl } from "@/lib/utils";

interface GiftLinkPreviewImageProps {
  url?: string;
  alt: string;
  className?: string;
}

const previewCache = new Map<string, string | null>();

export function GiftLinkPreviewImage({
  url,
  alt,
  className,
}: GiftLinkPreviewImageProps) {
  const safeUrl = sanitizeHttpUrl(url);
  const [imageUrl, setImageUrl] = useState<string | null>(() =>
    safeUrl && previewCache.has(safeUrl)
      ? (previewCache.get(safeUrl) ?? null)
      : null,
  );
  const [loading, setLoading] = useState<boolean>(() =>
    Boolean(safeUrl && !previewCache.has(safeUrl)),
  );
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!safeUrl) {
      setImageUrl(null);
      setLoading(false);
      return;
    }

    if (previewCache.has(safeUrl)) {
      setImageUrl(previewCache.get(safeUrl) ?? null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setImgError(false);

    fetch(`/api/link-preview?url=${encodeURIComponent(safeUrl)}`)
      .then((res) => (res.ok ? res.json() : { imageUrl: null }))
      .then((data: { imageUrl?: string | null }) => {
        if (cancelled) return;
        const resolved = sanitizeHttpUrl(data.imageUrl) || null;
        previewCache.set(safeUrl, resolved);
        setImageUrl(resolved);
      })
      .catch(() => {
        if (cancelled) return;
        previewCache.set(safeUrl, null);
        setImageUrl(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [safeUrl]);

  const boxClass = cn(
    "relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-surface-muted sm:h-28 sm:w-28",
    className,
  );

  if (loading) {
    return <div className={cn(boxClass, "animate-pulse")} />;
  }

  if (!safeUrl || !imageUrl || imgError) {
    return (
      <div className={boxClass} aria-hidden="true">
        <Gift className="h-8 w-8 text-primary/45" strokeWidth={1.6} />
      </div>
    );
  }

  return (
    <a
      href={safeUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(boxClass, "group bg-surface")}
      title="Abrir link de exemplo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
    </a>
  );
}
