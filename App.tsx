import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, Environment } from '@react-three/drei';
import HandTracker from './components/HandTracker';
import Particles from './components/Particles';
import UIOverlay from './components/UIOverlay';
import { ParticleShape, HandData } from './types';

const App: React.FC = () => {
  const [currentShape, setShape] = useState<ParticleShape>(ParticleShape.GALAXY);
  const [color, setColor] = useState<string>('#A78BFA');
  const [handData, setHandData] = useState<HandData>({
    isDetected: false,
    isOpen: false,
    openness: 0
  });

  return (
    <div className="relative w-full h-full bg-black">
      
      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 12], fov: 60 }} dpr={[1, 2]}>
          <color attach="background" args={['#050505']} />
          <Suspense fallback={null}>
             <Environment preset="city" />
             <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
             <ambientLight intensity={0.5} />
             <pointLight position={[10, 10, 10]} intensity={1} />
             
             <Particles 
                shape={currentShape} 
                color={color} 
                count={6000}
                interactionValue={handData.openness}
                isHandDetected={handData.isDetected}
             />
             
             <OrbitControls 
                enableZoom={true} 
                enablePan={false} 
                autoRotate={!handData.isDetected} // Stop rotation when user is interacting
                autoRotateSpeed={0.5}
                maxDistance={20}
                minDistance={5}
             />
          </Suspense>
        </Canvas>
      </div>

      {/* UI & Logic */}
      <HandTracker onHandUpdate={setHandData} />
      <UIOverlay 
        currentShape={currentShape} 
        setShape={setShape} 
        color={color} 
        setColor={setColor}
        handData={handData}
      />
      
    </div>
  );
};

export default App;