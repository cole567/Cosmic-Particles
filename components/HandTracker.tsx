import React, { useEffect, useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import * as handPoseDetection from '@tensorflow-models/hand-pose-detection';
import '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';
import { HandData } from '../types';
import { Camera, CameraOff, RefreshCw } from 'lucide-react';

interface HandTrackerProps {
  onHandUpdate: (data: HandData) => void;
}

const HandTracker: React.FC<HandTrackerProps> = ({ onHandUpdate }) => {
  const webcamRef = useRef<Webcam>(null);
  const [model, setModel] = useState<handPoseDetection.HandDetector | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const requestRef = useRef<number>();

  // Initialize TFJS model
  useEffect(() => {
    const loadModel = async () => {
      try {
        setIsLoading(true);
        const model = await handPoseDetection.createDetector(
          handPoseDetection.SupportedModels.MediaPipeHands,
          {
            runtime: 'tfjs', // or 'mediapipe' if available, but tfjs is more standard in bundles
            modelType: 'lite',
            maxHands: 1
          }
        );
        setModel(model);
        setIsLoading(false);
      } catch (err) {
        console.error("Failed to load hand detection model", err);
        setError("Failed to load AI model. Please check connection.");
        setIsLoading(false);
      }
    };

    loadModel();
  }, []);

  // Detection Loop
  const detect = useCallback(async () => {
    if (
      webcamRef.current &&
      webcamRef.current.video &&
      webcamRef.current.video.readyState === 4 &&
      model &&
      cameraEnabled
    ) {
      const video = webcamRef.current.video;
      
      try {
        const hands = await model.estimateHands(video);

        if (hands.length > 0) {
          const hand = hands[0];
          // Keypoints: 
          // 0: wrist
          // 4: thumb_tip
          // 8: index_finger_tip
          // 12: middle_finger_tip
          // 16: ring_finger_tip
          // 20: pinky_finger_tip

          const kp = hand.keypoints;
          const wrist = kp[0];
          
          // Calculate average distance from wrist to all fingertips
          const tips = [kp[4], kp[8], kp[12], kp[16], kp[20]];
          let totalDist = 0;
          
          tips.forEach(tip => {
            const dist = Math.sqrt(
              Math.pow(tip.x - wrist.x, 2) + 
              Math.pow(tip.y - wrist.y, 2)
            );
            totalDist += dist;
          });
          
          const avgDist = totalDist / 5;

          // Normalize based on hand size (approximate using wrist to middle finger base)
          // kp[9] is middle_finger_mcp
          const palmSize = Math.sqrt(
            Math.pow(kp[9].x - wrist.x, 2) + 
            Math.pow(kp[9].y - wrist.y, 2)
          );
          
          // If palmSize is 0 (error), avoid division by zero
          const safePalmSize = palmSize || 1; 

          // Ratio > 2.0 usually means open, < 1.0 means fist. 
          // We map this to 0..1 range
          const rawOpenness = avgDist / safePalmSize;
          
          // Empirically: Fist ~ 0.8-1.0, Open ~ 2.5-3.0
          const minOpen = 0.8;
          const maxOpen = 2.4;
          
          let openness = (rawOpenness - minOpen) / (maxOpen - minOpen);
          openness = Math.max(0, Math.min(1, openness)); // Clamp

          onHandUpdate({
            isDetected: true,
            isOpen: openness > 0.5,
            openness: openness
          });
        } else {
          onHandUpdate({
            isDetected: false,
            isOpen: false,
            openness: 0
          });
        }
      } catch (e) {
        console.warn("Detection error", e);
      }
    }
    requestRef.current = requestAnimationFrame(detect);
  }, [model, cameraEnabled, onHandUpdate]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(detect);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [detect]);

  const toggleCamera = () => {
    setCameraEnabled(!cameraEnabled);
    if (!cameraEnabled) {
        // Give it a moment to remount
        setTimeout(() => detect(), 500);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      <div className="relative rounded-xl overflow-hidden shadow-2xl border border-white/20 bg-black/80 w-48 h-36 transition-all duration-300 group">
        {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center text-white text-xs">
                Loading Model...
            </div>
        )}
        {error && (
            <div className="absolute inset-0 flex items-center justify-center text-red-400 text-xs p-2 text-center">
                {error}
            </div>
        )}
        
        {cameraEnabled ? (
            <Webcam
            ref={webcamRef}
            className="w-full h-full object-cover transform scale-x-[-1]" // Mirror
            width={192}
            height={144}
            videoConstraints={{ facingMode: "user" }}
            />
        ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-500">
                <CameraOff size={24} />
            </div>
        )}

        {/* Status Indicator */}
        <div className="absolute top-2 left-2 flex gap-1">
             <div className={`w-2 h-2 rounded-full ${isLoading ? 'bg-yellow-400 animate-pulse' : error ? 'bg-red-500' : 'bg-green-500'}`}></div>
        </div>
      </div>
      
      <button 
        onClick={toggleCamera}
        className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-full backdrop-blur-md transition-all"
        title="Toggle Camera"
      >
        {cameraEnabled ? <Camera size={20} /> : <RefreshCw size={20} />}
      </button>
    </div>
  );
};

export default HandTracker;