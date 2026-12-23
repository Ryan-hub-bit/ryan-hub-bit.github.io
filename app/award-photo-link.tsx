"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { isBackdropClick, type PreviewImage } from "./image-preview";

export default function AwardPhotoLink({ photo, label, closeLabel }: {
  photo: PreviewImage;
  label: string;
  closeLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (open) dialogRef.current?.showModal();
  }, [open]);

  return (
    <>
      <a
        href={photo.src}
        target="_blank"
        rel="noreferrer"
        aria-haspopup="dialog"
        onClick={(event) => {
          // Keep the browser's own behavior for opening the photo in a new tab or window.
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          setOpen(true);
        }}
      >
        <span aria-hidden="true">🏆</span>
        {label}
      </a>
      {open && <dialog
        ref={dialogRef}
        className="image-dialog award-dialog"
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (isBackdropClick(event)) event.currentTarget.close();
        }}
      >
        <div className="image-dialog-toolbar">
          <h3 id={titleId} className="image-dialog-title">{photo.alt}</h3>
          <button className="image-dialog-close" type="button" onClick={() => dialogRef.current?.close()}>
            {closeLabel}
          </button>
        </div>
        <div className="image-dialog-viewport">
          <Image className="image-dialog-full" src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} unoptimized />
        </div>
      </dialog>}
    </>
  );
}
