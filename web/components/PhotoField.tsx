"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { PhotoError, preparePhoto } from "@/lib/prepare-photo";
import { FieldError, fieldProps } from "./RoomForm";
import styles from "./room.module.css";

type Props = {
  /** The photo already saved with this room, if there is one. */
  savedUrl?: string;
  error?: string;
  onPreparing: (preparing: boolean) => void;
  onChange: (photo: Blob) => void;
};

const TYPES = "image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif";

export function PhotoField({ savedUrl, error, onPreparing, onChange }: Props) {
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState<string>();
  const latest = useRef(0);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // So the same file can be chosen again.
    if (!file) return;

    const attempt = ++latest.current;
    const isCurrent = () => attempt === latest.current;
    setProblem(undefined);
    setStatus("Preparing your photo…");
    onPreparing(true);
    try {
      const photo = await preparePhoto(file);
      if (!isCurrent()) return;
      setPreviewUrl(URL.createObjectURL(photo));
      setStatus("Photo ready.");
      onChange(photo);
    } catch (failure) {
      if (!isCurrent()) return;
      setStatus("");
      setProblem(failure instanceof PhotoError ? failure.message : "We couldn't open this photo. Try another one.");
    } finally {
      if (isCurrent()) onPreparing(false);
    }
  }

  const shown = previewUrl ?? savedUrl;
  const message = problem ?? error;

  return (
    <div className={styles.field} role="group" aria-labelledby="photo-title">
      <p id="photo-title" className={styles.label}>
        Your room photo
      </p>
      <div className={styles.photo}>
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element -- a private photo must not go through the image optimiser
          <img src={shown} alt="Your room" />
        ) : (
          <p>One photo that shows as much of the room as possible. JPG, PNG, WebP or HEIC.</p>
        )}
        <div className={styles.photoButtons}>
          <label className={`${styles.secondary} ${styles.camera}`}>
            <input className={styles.hiddenInput} type="file" accept={TYPES} capture="environment" onChange={choose} />
            Take a photo
          </label>
          <label className={styles.secondary}>
            <input {...fieldProps("photo", message)} className={styles.hiddenInput} type="file" accept={TYPES} onChange={choose} />
            {shown ? "Replace photo" : "Choose a photo"}
          </label>
        </div>
        <p className={styles.status} role="status">
          {status}
        </p>
      </div>
      <FieldError id="photo" error={message} />
      <p className={styles.hint}>Anyone with your link can see this room. Choose a photo with nobody in it and no private details.</p>
    </div>
  );
}
