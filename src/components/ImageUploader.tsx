import React, { useCallback } from 'react';
import { Upload, Camera } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ImageUploaderProps {
  onImageSelect: (file: File) => void;
  onCameraClick: () => void;
}

export function ImageUploader({ onImageSelect, onCameraClick }: ImageUploaderProps) {
  const { t } = useTranslation();

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
      if (files.length > 0) {
        onImageSelect(files[0]);
      }
    },
    [onImageSelect]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files ? Array.from(e.target.files) : [];
      if (files.length > 0) {
        onImageSelect(files[0]);
      }
    },
    [onImageSelect]
  );

  return (
    <div
      className="min-h-[300px] border-2 border-dashed border-rose-200 rounded-3xl flex flex-col items-center justify-center p-6 sm:p-8 transition-all duration-300 hover:bg-rose-50/30"
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
    >
      <input
        type="file"
        accept="image/*"
        onChange={handleFileInput}
        className="hidden"
        id="file-upload"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8 w-full max-w-2xl mx-auto z-10 relative">
        <label
          htmlFor="file-upload"
          className="flex flex-col items-center justify-center p-8 border-2 border-rose-100 hover:border-rose-300 bg-white hover:bg-white/80 transition-all duration-300 cursor-pointer group shadow-sm hover:shadow-md rounded-2xl"
        >
          <Upload className="w-12 h-12 mb-4 text-rose-300 group-hover:text-rose-500 transition-colors duration-300" />
          <span className="text-lg tracking-tight text-center font-display text-gray-700">
            {t('uploadButton')}
          </span>
          <span className="mt-1 text-xs text-gray-400 group-hover:text-rose-400">
            Click to Browse
          </span>
        </label>

        <button
          onClick={onCameraClick}
          className="flex flex-col items-center justify-center p-8 border-2 border-rose-100 hover:border-rose-300 bg-white hover:bg-white/80 transition-all duration-300 group shadow-sm hover:shadow-md rounded-2xl"
        >
          <Camera className="w-12 h-12 mb-4 text-rose-300 group-hover:text-rose-500 transition-colors duration-300" />
          <span className="text-lg tracking-tight text-center font-display text-gray-700">
            {t('takePhotoButton')}
          </span>
          <span className="mt-1 text-xs text-gray-400 group-hover:text-rose-400">
            Use Webcam
          </span>
        </button>
      </div>

      <p className="text-caption mt-6 text-center max-w-lg text-gray-400">
        {t('dragDropText')}
      </p>
    </div>
  );
}