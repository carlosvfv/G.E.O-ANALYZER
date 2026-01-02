import React, { useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import { X, Camera } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface CameraCaptureProps {
  onCapture: (imageSrc: string) => void;
  onClose: () => void;
}

export function CameraCapture({ onCapture, onClose }: CameraCaptureProps) {
  const { t } = useTranslation();
  const webcamRef = React.useRef<Webcam>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      const userAgent = navigator.userAgent || navigator.vendor;
      return /android|iphone|ipad|ipod/i.test(userAgent.toLowerCase());
    };
    setIsMobile(checkMobile());
  }, []);

  const videoConstraints = {
    width: { ideal: 1920 },
    height: { ideal: 1080 },
    facingMode: isMobile ? { exact: "environment" } : "user"
  };

  const capture = React.useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      onCapture(imageSrc);
    }
  }, [onCapture]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-4xl">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h2 className="text-2xl tracking-tight">
            {t('takePhotoButton')}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <X className="w-8 h-8" />
          </button>
        </div>
        
        <div className="relative">
          <Webcam
            audio={false}
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            videoConstraints={videoConstraints}
            className="w-full aspect-[4/3] object-cover"
            onUserMediaError={(error) => {
              console.error('Camera error:', error);
              alert('Error accessing camera. Please make sure you have granted camera permissions.');
            }}
          />
          <button
            onClick={capture}
            className="absolute bottom-8 left-1/2 transform -translate-x-1/2 button-minimal-inverse flex items-center justify-center min-w-[200px]"
          >
            <Camera className="w-6 h-6 mr-3" />
            {t('takePhotoButton')}
          </button>
        </div>
      </div>
    </div>
  );
}