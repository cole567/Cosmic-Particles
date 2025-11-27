import React from 'react';
import { ParticleShape, HandData } from '../types';
import { Palette, Hand, Maximize2, Minimize2, Sparkles, Orbit, Heart, Flower, Box, Atom } from 'lucide-react';

interface UIOverlayProps {
  currentShape: ParticleShape;
  setShape: (s: ParticleShape) => void;
  color: string;
  setColor: (c: string) => void;
  handData: HandData;
}

const SHAPES = [
  { id: ParticleShape.GALAXY, icon: Orbit, label: 'Galaxy' },
  { id: ParticleShape.SATURN, icon: Atom, label: 'Saturn' },
  { id: ParticleShape.HEART, icon: Heart, label: 'Heart' },
  { id: ParticleShape.FLOWER, icon: Flower, label: 'Flower' },
  { id: ParticleShape.FIREWORKS, icon: Sparkles, label: 'Fireworks' },
  { id: ParticleShape.SPHERE, icon: Box, label: 'Sphere' },
];

const COLORS = [
  '#60A5FA', // Blue
  '#F472B6', // Pink
  '#A78BFA', // Purple
  '#34D399', // Green
  '#FBBF24', // Yellow
  '#F87171', // Red
  '#FFFFFF', // White
];

const UIOverlay: React.FC<UIOverlayProps> = ({ currentShape, setShape, color, setColor, handData }) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">
      
      {/* Header */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-purple-400 drop-shadow-md">
            Cosmic Particles
          </h1>
          <p className="text-white/60 text-sm mt-1 max-w-xs">
            Control the universe with your hands. Open hand to expand, close to contract.
          </p>
        </div>
        
        {/* Hand Status Indicator */}
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md border transition-colors duration-500 ${
          handData.isDetected 
            ? 'bg-green-500/20 border-green-500/50 text-green-200' 
            : 'bg-red-500/20 border-red-500/50 text-red-200'
        }`}>
          <Hand size={18} className={handData.isOpen ? "scale-110" : "scale-90"} />
          <span className="text-xs font-semibold tracking-wider uppercase">
            {handData.isDetected 
              ? (handData.isOpen ? 'Expanding' : 'Contracting') 
              : 'No Hand Detected'}
          </span>
          {handData.isDetected && (
             <div className="w-16 h-1 bg-white/20 rounded-full ml-2 overflow-hidden">
                <div 
                    className="h-full bg-current transition-all duration-100"
                    style={{ width: `${handData.openness * 100}%` }}
                />
             </div>
          )}
        </div>
      </div>

      {/* Main Controls - Right Side */}
      <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col gap-4 pointer-events-auto">
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-2xl flex flex-col gap-4 w-16 items-center">
            {SHAPES.map((shape) => (
                <button
                    key={shape.id}
                    onClick={() => setShape(shape.id)}
                    className={`p-3 rounded-xl transition-all duration-200 group relative ${
                        currentShape === shape.id 
                        ? 'bg-white/20 text-white shadow-lg scale-110' 
                        : 'text-white/40 hover:text-white hover:bg-white/10'
                    }`}
                    title={shape.label}
                >
                    <shape.icon size={20} />
                    {/* Tooltip */}
                    <span className="absolute right-full mr-4 top-1/2 -translate-y-1/2 px-2 py-1 bg-black/80 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                        {shape.label}
                    </span>
                </button>
            ))}
        </div>
      </div>

      {/* Footer / Color Picker */}
      <div className="flex justify-center pointer-events-auto">
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 px-6 py-4 rounded-full shadow-2xl flex items-center gap-4">
          <Palette size={18} className="text-white/60" />
          <div className="h-6 w-[1px] bg-white/10 mx-1" />
          <div className="flex gap-3">
            {COLORS.map((c) => (
                <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`w-6 h-6 rounded-full transition-transform duration-200 hover:scale-125 focus:outline-none ring-2 ring-offset-2 ring-offset-black/50 ${
                        color === c ? 'ring-white scale-110' : 'ring-transparent'
                    }`}
                    style={{ backgroundColor: c, boxShadow: `0 0 10px ${c}40` }}
                />
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};

export default UIOverlay;