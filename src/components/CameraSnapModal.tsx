import React, { useState, useEffect, useRef } from 'react';
import { Camera, X, RefreshCw, Upload, AlertCircle } from 'lucide-react';
import { compressImageBase64 } from '../utils';

interface CameraSnapModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (dataUrl: string) => void;
}

export function CameraSnapModal({ isOpen, onClose, onCapture }: CameraSnapModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return;
    }

    startCamera();

    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const startCamera = async () => {
    setIsInitializing(true);
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access is not supported on this browser or device.');
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        },
        audio: false
      });

      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setIsInitializing(false);
    } catch (err: any) {
      console.warn('Camera stream error:', err);
      setCameraError('Camera access unavailable or permission denied. You can upload a photo from your computer instead.');
      setIsInitializing(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const handleSnap = async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const rawDataUrl = canvas.toDataURL('image/jpeg', 0.85);
    const compressed = await compressImageBase64(rawDataUrl, 320);

    stopCamera();
    onCapture(compressed);
    onClose();
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const raw = evt.target?.result as string;
      if (!raw) return;
      const compressed = await compressImageBase64(raw, 320);
      stopCamera();
      onCapture(compressed);
      onClose();
    };
    reader.readAsDataURL(file);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/70 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl border border-stone-200 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col select-none">
        {/* Header */}
        <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
          <div className="flex items-center gap-2">
            <Camera size={18} className="text-amber-600" />
            <h3 className="text-sm font-bold font-serif text-stone-900">Take Photo with Camera</h3>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Camera Viewport / Error Fallback */}
        <div className="relative bg-stone-950 aspect-video flex items-center justify-center overflow-hidden">
          {cameraError ? (
            <div className="p-6 text-center text-white space-y-3 max-w-xs">
              <AlertCircle size={32} className="mx-auto text-amber-400" />
              <p className="text-xs text-stone-300 font-light">{cameraError}</p>
              <label className="inline-flex items-center gap-2 px-4 py-2 bg-amber-400 hover:bg-amber-500 text-stone-950 text-xs font-bold rounded-xl cursor-pointer transition shadow-xs active:scale-95">
                <Upload size={14} />
                <span>Upload Photo from Device</span>
                <input type="file" accept="image/*" onChange={handleFileInput} className="hidden" />
              </label>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover transform -scale-x-100"
              />
              {isInitializing && (
                <div className="absolute inset-0 flex items-center justify-center bg-stone-900 text-white text-xs font-medium gap-2">
                  <RefreshCw size={16} className="animate-spin text-amber-400" />
                  <span>Connecting to camera...</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-stone-50 border-t border-stone-100 flex items-center justify-between gap-3">
          <label className="px-3.5 py-2 rounded-xl bg-white border border-stone-200 hover:bg-stone-100 text-stone-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition">
            <Upload size={14} />
            <span>Upload File</span>
            <input type="file" accept="image/*" onChange={handleFileInput} className="hidden" />
          </label>

          {!cameraError && (
            <button
              onClick={handleSnap}
              disabled={isInitializing}
              className="px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-500 disabled:opacity-50 text-stone-950 font-bold text-xs flex items-center gap-2 shadow-sm transition active:scale-95 cursor-pointer"
            >
              <Camera size={16} />
              <span>Snap Photo Now</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
