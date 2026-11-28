import React from 'react';
import { PhotoSource } from '../types/wedding';
import { getDriveThumbnailUrl } from '../data/initialWeddingData';

type DriveSize = 'w600' | 'w800' | 'w1000' | 'w1200' | 'w1600';

interface SmartImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  photo: PhotoSource;
  driveSize?: DriveSize;
}

/**
 * Menampilkan foto dari file lokal (public/images/...) lebih dulu.
 * Jika file lokal belum ada / gagal dimuat, otomatis beralih ke thumbnail Google Drive.
 */
export const SmartImage: React.FC<SmartImageProps> = ({
  photo,
  driveSize = 'w1000',
  onError,
  ...rest
}) => {
  const driveUrl = getDriveThumbnailUrl(photo.driveId, driveSize);
  return (
    <img
      {...rest}
      src={photo.local}
      referrerPolicy="no-referrer"
      onError={(e) => {
        const target = e.currentTarget;
        if (target.src !== driveUrl) {
          target.src = driveUrl;
        } else if (onError) {
          onError(e);
        }
      }}
    />
  );
};

/** Preload satu foto (lokal lalu Drive sebagai cadangan) tanpa menampilkannya. */
export function preloadPhoto(photo: PhotoSource, driveSize: DriveSize = 'w1000'): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve();
    img.onerror = () => {
      const fallback = new Image();
      fallback.onload = () => resolve();
      fallback.onerror = () => resolve();
      fallback.src = getDriveThumbnailUrl(photo.driveId, driveSize);
    };
    img.src = photo.local;
  });
}
