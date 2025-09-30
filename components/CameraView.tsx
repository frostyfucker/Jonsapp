import React, { useRef, useEffect, useCallback } from 'react';
import { CameraIcon } from './icons/CameraIcon';

interface CameraViewProps {
  onCapture: (imageDataUrl: string) => void;
  onError: (message: string) => void;
  promptText: string;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, onError, promptText }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    const startCamera = async () => {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
              facingMode: 'environment',
              width: { ideal: 1280 },
              height: { ideal: 720 } 
            } 
          });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } else {
            onError("Camera access is not supported by your browser.");
        }
      } catch (err) {
        console.error("Error accessing camera: ", err);
        onError("Could not access the camera. Please check permissions and try again.");
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [onError]);

  const handleCapture = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        onCapture(dataUrl);
      }
    }
  }, [onCapture]);

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center space-y-4">
      <p className="text-xl text-center text-teal-300 font-medium mb-2">{promptText}</p>
      <div className="relative w-full aspect-video bg-slate-800 rounded-lg overflow-hidden shadow-lg border-2 border-slate-700">
        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover"></video>
        <canvas ref={canvasRef} className="hidden"></canvas>
      </div>
      <button
        onClick={handleCapture}
        className="group flex items-center justify-center gap-3 px-8 py-4 bg-teal-500 text-white font-bold rounded-full hover:bg-teal-600 transition-all duration-300 shadow-lg transform hover:scale-105"
      >
        <CameraIcon className="w-8 h-8 text-white transition-transform group-hover:rotate-12"/>
        <span className="text-xl">Capture</span>
      </button>
    </div>
  );
};

export default CameraView;