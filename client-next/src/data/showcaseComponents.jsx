import React, { useState, useRef, useEffect } from 'react';
import { Menu, X, Eye, EyeOff, ChevronRight, Bed, Mic, Footprints, Bell, Home, Search, User, Settings, Mail, Lock, Phone, MessageSquare, Heart, MapPin, Clock, Users, Star, TrendingUp, Zap, Award, MoreVertical, ShoppingCart, Compass, MessageCircle, Plus, Grid, Bookmark, Camera, Map, Music, PlayCircle, Radio, Target, Activity, Play, Pause, Volume2, SkipForward, SkipBack, Apple, Chrome, Facebook, Twitter, ArrowRight, Check, Sun, CloudRain, Cloud, Wind, Wifi, Battery, Bluetooth, Power, RotateCcw, Sliders, Cpu, Circle, Square, Hexagon, Triangle, Layers, Box, Headphones, Speaker, Gauge, BarChart3, PieChart, Download, Upload, RefreshCw, Terminal, Code, Coffee, Sparkles, Mountain, Wallet, Fingerprint, Globe, Shield } from 'lucide-react';


// Card 1: TE-01 Modular Synth Card
const ModularSynthCard = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [knobValues, setKnobValues] = useState([75, 45, 60, 30]);
  // State to track dragging: { index, centerX, centerY }
  const [dragState, setDragState] = useState(null);

  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => setActiveStep((s) => (s + 1) % 16), 150);
      return () => clearInterval(interval);
    }
  }, [isPlaying]);

  // Global drag handler
  useEffect(() => {
    if (dragState) {
      const handleMouseMove = (e) => {
        // Calculate angle from center of knob
        const angle = Math.atan2(e.clientY - dragState.centerY, e.clientX - dragState.centerX);

        // Convert to degrees where 0 is up (-90 in atan2 is up)
        let degrees = (angle * 180 / Math.PI) + 90;
        degrees = (degrees + 360) % 360;

        // Map to 0-100 range
        // Knob range: -135deg (Bottom Left) to +135deg (Bottom Right)
        // -135deg = 225deg (0=Up)
        // +135deg = 135deg (0=Up)
        // Path: 225 -> 360 -> 0 -> 135

        // Shift input so 225 becomes 0
        let val = (degrees - 225 + 360) % 360;

        // Handle dead zone at bottom
        if (val > 270) {
          // If closer to start (360/0), snap to 0. If closer to end (270), snap to 100.
          if (val > 315) val = 0;
          else val = 270;
        }

        const newValue = (val / 270) * 100;

        setKnobValues(prev => {
          const next = [...prev];
          next[dragState.index] = Math.max(0, Math.min(100, newValue));
          return next;
        });
      };

      const handleMouseUp = () => {
        setDragState(null);
      };

      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [dragState]);

  const handleMouseDown = (e, index) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    setDragState({ index, centerX, centerY });
  };

  const resetKnobs = (e) => {
    e.stopPropagation();
    setKnobValues([75, 45, 60, 30]);
    setActiveStep(0);
    setIsPlaying(false);
  };

  return (
    <div className="w-full max-w-md bg-[#0a0a0a] rounded-[4px] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.8)] border border-zinc-800 break-inside-avoid mb-8 font-mono">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-zinc-500 uppercase tracking-[0.3em]">saga-3000</span>
        </div>
        <div className="text-[10px] text-orange-500 font-bold tracking-widest">MODULAR</div>
      </div>
      <div className="bg-[#1a1f1a] border border-zinc-700 rounded-[2px] p-4 mb-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-green-900/20 to-transparent pointer-events-none" />
        <div className="flex items-center justify-between text-green-400 text-xs mb-3">
          <span>FREQ: {Math.round(220 + knobValues[0] * 4.4)}Hz</span>
          <span>BPM: {Math.round(60 + knobValues[1] * 1.4)}</span>
        </div>
        <div className="flex gap-[3px]">
          {[...Array(16)].map((_, i) => (
            <div key={i} className={`flex-1 h-8 rounded-[1px] transition-all duration-75 ${i === activeStep && isPlaying ? 'bg-green-400' : i % 4 === 0 ? 'bg-green-900/60' : 'bg-green-950/40'}`} />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-4 gap-4 mb-6">
        {['OSC', 'FILT', 'ENV', 'LFO'].map((label, i) => (
          <div key={label} className="flex flex-col items-center">
            <div
              className="relative w-12 h-12 mb-2 cursor-grab active:cursor-grabbing select-none"
              onMouseDown={(e) => handleMouseDown(e, i)}
            >
              <div className="absolute inset-0 rounded-full bg-zinc-900 border-2 border-zinc-700 shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]" />
              <div className="absolute inset-1 rounded-full bg-gradient-to-b from-zinc-600 to-zinc-800 shadow-lg" />
              <div className="absolute top-1/2 left-1/2 w-1 h-4 bg-orange-500 rounded-full origin-bottom" style={{ transform: `translate(-50%, -100%) rotate(${(knobValues[i] / 100) * 270 - 135}deg)` }} />
            </div>
            <span className="text-[9px] text-zinc-500 tracking-wider">{label}</span>
            <span className="text-[8px] text-zinc-600">{Math.round(knobValues[i])}%</span>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <button onClick={(e) => { e.stopPropagation(); setIsPlaying(!isPlaying); }} className="flex-1 h-12 bg-zinc-900 border border-zinc-700 rounded-[2px] flex items-center justify-center gap-2 hover:bg-zinc-800 active:scale-[0.98] transition-all group">
          {isPlaying ? <Square className="w-4 h-4 text-orange-500" /> : <Play className="w-4 h-4 text-orange-500" />}
          <span className="text-[10px] text-zinc-400 tracking-widest group-hover:text-white transition-colors">{isPlaying ? 'STOP' : 'PLAY'}</span>
        </button>
        <button onClick={resetKnobs} className="w-12 h-12 bg-orange-500 rounded-[2px] flex items-center justify-center hover:bg-orange-400 active:scale-[0.98] transition-all">
          <RotateCcw className="w-4 h-4 text-black" />
        </button>
      </div>
    </div>
  );
};
const ModularSynthCardCode = `import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, PanResponder } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const ModularSynthCard = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [knobValues, setKnobValues] = useState([75, 45, 60, 30]);

  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => setActiveStep((s) => (s + 1) % 16), 150);
      return () => clearInterval(interval);
    }
  }, [isPlaying]);

  const updateKnob = (index, change) => {
    setKnobValues(prev => {
      const next = [...prev];
      next[index] = Math.max(0, Math.min(100, next[index] + change));
      return next;
    });
  };

  const getPanResponder = (index) => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gestureState) => {
      // Sensitivity factor - adjust to control how fast the knob turns
      const sensitivity = 0.5;
      // Using -dy because dragging up should increase value
      updateKnob(index, -gestureState.dy * sensitivity);
    },
  });

  const resetKnobs = () => {
    setKnobValues([75, 45, 60, 30]);
    setActiveStep(0);
    setIsPlaying(false);
  };

  return (
    <View className="bg-[#0a0a0a] rounded-[4px] p-6 border border-zinc-800 shadow-2xl">
      <View className="flex-row items-center justify-between mb-6">
        <View className="flex-row items-center gap-2">
          <View className={\`w-2 h-2 rounded-full bg-orange-500 \${isPlaying ? 'opacity-100' : 'opacity-50'}\`} />
          <Text className="text-[10px] text-zinc-500 uppercase tracking-[3px]">SAGA-3000</Text>
        </View>
        <Text className="text-[10px] text-orange-500 font-bold tracking-widest">MODULAR</Text>
      </View>
      
      <View className="bg-[#1a1f1a] border border-zinc-700 rounded-[2px] p-4 mb-6 overflow-hidden relative">
        <LinearGradient 
          colors={['rgba(20, 83, 45, 0.2)', 'transparent']} 
          className="absolute inset-0"
          pointerEvents="none"
        />
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-green-400 text-xs font-mono">FREQ: {Math.round(220 + knobValues[0] * 4.4)}Hz</Text>
          <Text className="text-green-400 text-xs font-mono">BPM: {Math.round(60 + knobValues[1] * 1.4)}</Text>
        </View>
        <View className="flex-row gap-[3px]">
          {[...Array(16)].map((_, i) => (
            <View 
              key={i} 
              className={\`flex-1 h-8 rounded-[1px] \${i === activeStep && isPlaying ? 'bg-green-400' : i % 4 === 0 ? 'bg-green-900/60' : 'bg-green-950/40'}\`} 
            />
          ))}
        </View>
      </View>
      
      <View className="flex-row justify-between mb-6">
        {['OSC', 'FILT', 'ENV', 'LFO'].map((label, i) => {
          const panResponder = useRef(getPanResponder(i)).current;
          return (
            <View key={label} className="items-center">
              <View 
                {...panResponder.panHandlers}
                className="relative w-12 h-12 mb-2 items-center justify-center"
              >
                <View className="absolute w-12 h-12 rounded-full bg-zinc-900 border-2 border-zinc-700" />
                <LinearGradient 
                  colors={['#52525b', '#27272a']} 
                  className="absolute w-10 h-10 rounded-full shadow-lg"
                />
                <View 
                  className="absolute w-1 h-4 bg-orange-500 rounded-full" 
                  style={{ 
                    top: '50%',
                    left: '50%',
                    transform: [
                      { translateX: -0.5 },
                      { translateY: -16 }, // Move origin to bottom of stick
                      { rotate: \`\${(knobValues[i] / 100) * 270 - 135}deg\` },
                      { translateY: 16 } // Move back
                    ] 
                  }} 
                />
              </View>
              <Text className="text-[9px] text-zinc-500 tracking-wider font-mono">{label}</Text>
              <Text className="text-[8px] text-zinc-600 font-mono">{Math.round(knobValues[i])}%</Text>
            </View>
          );
        })}
      </View>
      
      <View className="flex-row gap-3">
        <TouchableOpacity 
          onPress={() => setIsPlaying(!isPlaying)} 
          className="flex-1 h-12 bg-zinc-900 border border-zinc-700 rounded-[2px] flex-row items-center justify-center gap-2 active:bg-zinc-800"
        >
          <Ionicons name={isPlaying ? "square" : "play"} size={14} color="#f97316" />
          <Text className="text-[10px] text-zinc-400 tracking-widest font-bold">{isPlaying ? 'STOP' : 'PLAY'}</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={resetKnobs} 
          className="w-12 h-12 bg-orange-500 rounded-[2px] items-center justify-center active:bg-orange-400"
        >
          <Ionicons name="refresh" size={16} color="black" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ModularSynthCard;`;

// Card 2: Brutalist Product Card
const BrutalistProductCard = () => {
  const [isHovered, setIsHovered] = useState(false);
  return (
    <div
      className="w-full max-w-sm bg-white border-2 border-black rounded-none p-0 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] break-inside-avoid mb-8 overflow-hidden transition-all duration-300 hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] hover:-translate-x-1 hover:-translate-y-1"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="h-48 bg-gradient-to-br from-zinc-100 to-zinc-200 relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={`w-24 h-24 border-4 border-black flex items-center justify-center transition-transform duration-500 ${isHovered ? 'rotate-45 scale-110' : ''}`}>
            <Headphones className="w-12 h-12" />
          </div>
        </div>
        <div className="absolute top-3 left-3 bg-black text-white px-2 py-1 text-[10px] font-bold tracking-widest">NEW</div>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-black" />
      </div>
      <div className="p-5 border-t-2 border-black">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="text-lg font-black uppercase tracking-tight">OD-11</h3>
            <p className="text-xs text-zinc-500 tracking-wider">WIRELESS SPEAKER</p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-black">$499</span>
          </div>
        </div>
        <p className="text-xs text-zinc-600 leading-relaxed mb-4">Ortho-directional speaker system with uncompromised sound quality.</p>
        <button onClick={(e) => e.stopPropagation()} className="w-full h-12 bg-black text-white font-bold text-sm tracking-widest hover:bg-zinc-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
          ADD TO CART <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
const BrutalistProductCardCode = `import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const BrutalistProductCard = () => {
  return (
    <View className="bg-white border-2 border-black rounded-none overflow-hidden" style={{ shadowColor: '#000', shadowOffset: { width: 8, height: 8 }, shadowOpacity: 1, shadowRadius: 0 }}>
      {/* Product Image Area */}
      <View className="h-48 bg-zinc-100 items-center justify-center relative">
        <View className="w-24 h-24 border-4 border-black items-center justify-center">
          <Ionicons name="headset" size={48} color="black" />
        </View>
        <View className="absolute top-3 left-3 bg-black px-2 py-1">
          <Text className="text-white text-[10px] font-bold tracking-widest">NEW</Text>
        </View>
        <View className="absolute bottom-0 left-0 right-0 h-1 bg-black" />
      </View>
      
      {/* Product Info */}
      <View className="p-5 border-t-2 border-black">
        <View className="flex-row justify-between items-start mb-3">
          <View>
            <Text className="text-lg font-black uppercase tracking-tight">OD-11</Text>
            <Text className="text-xs text-zinc-500 tracking-wider">WIRELESS SPEAKER</Text>
          </View>
          <Text className="text-2xl font-black">$499</Text>
        </View>
        <Text className="text-xs text-zinc-600 leading-relaxed mb-4">
          Ortho-directional speaker system with uncompromised sound quality.
        </Text>
        <TouchableOpacity className="h-12 bg-black flex-row items-center justify-center gap-2">
          <Text className="text-white font-bold text-sm tracking-widest">ADD TO CART</Text>
          <Ionicons name="arrow-forward" size={16} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default BrutalistProductCard;`;

// Card 3: Metric Dashboard Card
const MetricDashboardCard = () => {
  const metrics = [
    { label: 'CPU', value: 67, color: 'from-cyan-400 to-cyan-600' },
    { label: 'MEM', value: 45, color: 'from-fuchsia-400 to-fuchsia-600' },
    { label: 'GPU', value: 89, color: 'from-orange-400 to-orange-600' },
  ];
  return (
    <div className="w-full max-w-sm bg-zinc-950 rounded-lg p-6 shadow-[0_0_40px_rgba(0,0,0,0.5)] border border-zinc-800 break-inside-avoid mb-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-cyan-400" />
          <span className="text-xs text-zinc-400 font-mono tracking-wider">SYSTEM MONITOR</span>
        </div>
        <div className="flex gap-1">
          {[...Array(3)].map((_, i) => (
            <div key={i} className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-green-400 animate-pulse' : 'bg-zinc-700'}`} />
          ))}
        </div>
      </div>
      <div className="space-y-5">
        {metrics.map((m) => (
          <div key={m.label}>
            <div className="flex justify-between mb-2">
              <span className="text-[10px] font-mono text-zinc-500 tracking-widest">{m.label}</span>
              <span className="text-xs font-mono text-white font-bold">{m.value}%</span>
            </div>
            <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
              <div className={`h-full bg-gradient-to-r ${m.color} rounded-full transition-all duration-500`} style={{ width: `${m.value}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 pt-4 border-t border-zinc-800 grid grid-cols-3 gap-3">
        {[{ icon: BarChart3, label: 'STATS' }, { icon: Terminal, label: 'LOGS' }, { icon: Settings, label: 'CONFIG' }].map((item) => (
          <button key={item.label} onClick={(e) => e.stopPropagation()} className="h-10 bg-zinc-900 border border-zinc-800 rounded flex items-center justify-center gap-1 text-zinc-500 hover:text-white hover:border-zinc-600 transition-all text-[9px] font-mono tracking-wider">
            <item.icon className="w-3 h-3" />{item.label}
          </button>
        ))}
      </div>
    </div>
  );
};
const MetricDashboardCardCode = `import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const MetricDashboardCard = () => {
  const metrics = [
    { label: 'CPU', value: 67, color: 'bg-cyan-400' },
    { label: 'MEM', value: 45, color: 'bg-fuchsia-400' },
    { label: 'GPU', value: 89, color: 'bg-orange-400' },
  ];
  
  return (
    <View className="bg-zinc-950 rounded-lg p-6 border border-zinc-800">
      <View className="flex-row items-center justify-between mb-6">
        <View className="flex-row items-center gap-2">
          <Ionicons name="hardware-chip" size={16} color="#22d3ee" />
          <Text className="text-xs text-zinc-400 tracking-wider">SYSTEM MONITOR</Text>
        </View>
        <View className="flex-row gap-1">
          <View className="w-2 h-2 rounded-full bg-green-400" />
          <View className="w-2 h-2 rounded-full bg-zinc-700" />
          <View className="w-2 h-2 rounded-full bg-zinc-700" />
        </View>
      </View>
      
      <View className="gap-5">
        {metrics.map((m) => (
          <View key={m.label}>
            <View className="flex-row justify-between mb-2">
              <Text className="text-[10px] text-zinc-500 tracking-widest">{m.label}</Text>
              <Text className="text-xs text-white font-bold">{m.value}%</Text>
            </View>
            <View className="h-2 bg-zinc-800 rounded-full overflow-hidden">
              <View className={\`h-full \${m.color} rounded-full\`} style={{ width: \`\${m.value}%\` }} />
            </View>
          </View>
        ))}
      </View>
      
      <View className="mt-6 pt-4 border-t border-zinc-800 flex-row gap-3">
        <TouchableOpacity className="flex-1 h-10 bg-zinc-900 border border-zinc-800 rounded flex-row items-center justify-center gap-1">
          <Ionicons name="stats-chart" size={12} color="#71717a" />
          <Text className="text-[9px] text-zinc-500 tracking-wider">STATS</Text>
        </TouchableOpacity>
        <TouchableOpacity className="flex-1 h-10 bg-zinc-900 border border-zinc-800 rounded flex-row items-center justify-center gap-1">
          <Ionicons name="terminal" size={12} color="#71717a" />
          <Text className="text-[9px] text-zinc-500 tracking-wider">LOGS</Text>
        </TouchableOpacity>
        <TouchableOpacity className="flex-1 h-10 bg-zinc-900 border border-zinc-800 rounded flex-row items-center justify-center gap-1">
          <Ionicons name="settings" size={12} color="#71717a" />
          <Text className="text-[9px] text-zinc-500 tracking-wider">CONFIG</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default MetricDashboardCard;`;

// Card 4: Bento Grid Feature Card
const BentoGridCard = () => {
  return (
    <div className="w-full max-w-md break-inside-avoid mb-8">
      <div className="grid grid-cols-4 grid-rows-3 gap-2 h-[280px]">
        {/* Main Feature */}
        <div className="col-span-2 row-span-2 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
          <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-white/60 text-[10px] uppercase tracking-widest mb-1">Platform</p>
            <h3 className="text-white text-lg font-bold">Build anything</h3>
          </div>
        </div>
        {/* Top Right */}
        <div className="col-span-2 bg-zinc-900 rounded-2xl p-4 flex flex-col justify-between border border-zinc-800">
          <div className="flex justify-between items-start">
            <span className="text-2xl font-black text-white">847</span>
            <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <TrendingUp className="w-3 h-3 text-emerald-400" />
            </div>
          </div>
          <p className="text-zinc-500 text-[10px] uppercase tracking-wider">Components</p>
        </div>
        {/* Middle Right */}
        <div className="bg-amber-400 rounded-2xl p-3 flex items-center justify-center">
          <Zap className="w-6 h-6 text-amber-900" />
        </div>
        <div className="bg-zinc-100 rounded-2xl p-3 flex flex-col justify-center items-center">
          <span className="text-xl font-black text-zinc-900">99%</span>
          <span className="text-[8px] text-zinc-500 uppercase">Uptime</span>
        </div>
        {/* Bottom Row */}
        <div className="col-span-2 bg-black rounded-2xl p-4 flex items-center gap-3 border border-zinc-800">
          <div className="flex -space-x-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="w-7 h-7 rounded-full bg-gradient-to-br from-zinc-600 to-zinc-800 border-2 border-black" />
            ))}
          </div>
          <span className="text-[11px] text-zinc-400">+2.4k developers</span>
        </div>
        <div className="col-span-2 bg-gradient-to-r from-rose-500 to-orange-500 rounded-2xl p-4 flex items-center justify-center">
          <button onClick={(e) => e.stopPropagation()} className="text-white text-sm font-bold flex items-center gap-2 hover:gap-3 transition-all">
            Get Started <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
const BentoGridCardCode = `import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const BentoGridCard = () => {
  return (
    <View className="gap-2">
      {/* Row 1 */}
      <View className="flex-row gap-2 h-32">
        <View className="flex-1 bg-indigo-600 rounded-2xl p-4 justify-between">
          <View className="w-10 h-10 rounded-xl bg-white/20 items-center justify-center">
            <Ionicons name="layers" size={20} color="white" />
          </View>
          <View>
            <Text className="text-white/60 text-[10px] uppercase tracking-widest mb-1">Platform</Text>
            <Text className="text-white text-lg font-bold">Build anything</Text>
          </View>
        </View>
        <View className="w-32 bg-zinc-900 rounded-2xl p-4 justify-between border border-zinc-800">
          <View className="flex-row justify-between items-start">
            <Text className="text-2xl font-black text-white">847</Text>
            <View className="w-6 h-6 rounded-full bg-emerald-500/20 items-center justify-center">
              <Ionicons name="trending-up" size={12} color="#34d399" />
            </View>
          </View>
          <Text className="text-zinc-500 text-[10px] uppercase tracking-wider">Components</Text>
        </View>
      </View>
      
      {/* Row 2 */}
      <View className="flex-row gap-2">
        <View className="flex-1 bg-indigo-600 rounded-2xl p-4 h-20 justify-between">
          <Text className="text-white/60 text-[10px]">Features</Text>
          <Text className="text-white font-bold">Unlimited</Text>
        </View>
        <View className="w-16 h-20 bg-amber-400 rounded-2xl items-center justify-center">
          <Ionicons name="flash" size={24} color="#78350f" />
        </View>
        <View className="w-16 h-20 bg-zinc-100 rounded-2xl items-center justify-center">
          <Text className="text-xl font-black text-zinc-900">99%</Text>
          <Text className="text-[8px] text-zinc-500">Uptime</Text>
        </View>
      </View>
      
      {/* Row 3 */}
      <View className="flex-row gap-2">
        <View className="flex-1 bg-black rounded-2xl p-4 flex-row items-center gap-3 border border-zinc-800">
          <View className="flex-row">
            {[0, 1, 2, 3].map((i) => (
              <View key={i} className="w-7 h-7 rounded-full bg-zinc-700 border-2 border-black -ml-2" style={i === 0 ? { marginLeft: 0 } : {}} />
            ))}
          </View>
          <Text className="text-[11px] text-zinc-400">+2.4k devs</Text>
        </View>
        <TouchableOpacity className="flex-1 bg-rose-500 rounded-2xl p-4 items-center justify-center">
          <Text className="text-white text-sm font-bold">Get Started →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default BentoGridCard;`;

// Card 5: Kinetic Typography Card
const KineticTypographyCard = () => {
  const [hover, setHover] = useState(false);
  return (
    <div
      className="w-full max-w-sm break-inside-avoid mb-8 cursor-pointer"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="bg-black rounded-3xl p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_-20%,#1a1a2e_0%,transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_120%,#16213e_0%,transparent_50%)]" />
        <div className="relative">
          <div className="flex items-baseline gap-1 mb-6">
            <span className={`text-6xl font-black text-white transition-all duration-500 ${hover ? 'tracking-tight' : 'tracking-normal'}`}>
              DE
            </span>
            <span className={`text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-700 ${hover ? 'tracking-widest' : 'tracking-normal'}`}>
              SIGN
            </span>
          </div>
          <div className={`flex gap-4 mb-6 transition-all duration-500 ${hover ? 'translate-x-2' : ''}`}>
            <div className="h-1 w-16 bg-gradient-to-r from-cyan-500 to-transparent rounded-full" />
            <div className={`h-1 w-8 bg-white/20 rounded-full transition-all duration-700 ${hover ? 'w-20' : 'w-8'}`} />
          </div>
          <p className="text-zinc-500 text-sm leading-relaxed mb-6">
            Where form meets function.<br />
            <span className="text-zinc-400">Every pixel intentional.</span>
          </p>
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              {['#00D9FF', '#3B82F6', '#8B5CF6'].map((color, i) => (
                <div key={i} className="w-4 h-4 rounded-full" style={{ backgroundColor: color }} />
              ))}
            </div>
            <button onClick={(e) => e.stopPropagation()} className="text-xs text-zinc-500 hover:text-white transition-colors uppercase tracking-widest">
              Explore →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
const KineticTypographyCardCode = `import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

const KineticTypographyCard = () => {
  return (
    <View className="bg-black rounded-3xl p-8">
      <View className="flex-row items-baseline gap-1 mb-6">
        <Text className="text-6xl font-black text-white">DE</Text>
        <Text className="text-6xl font-black text-cyan-400">SIGN</Text>
      </View>
      
      <View className="flex-row gap-4 mb-6">
        <View className="h-1 w-16 bg-cyan-500 rounded-full" />
        <View className="h-1 w-8 bg-white/20 rounded-full" />
      </View>
      
      <Text className="text-zinc-500 text-sm leading-relaxed mb-1">Where form meets function.</Text>
      <Text className="text-zinc-400 text-sm mb-6">Every pixel intentional.</Text>
      
      <View className="flex-row items-center justify-between">
        <View className="flex-row gap-2">
          <View className="w-4 h-4 rounded-full bg-[#00D9FF]" />
          <View className="w-4 h-4 rounded-full bg-[#3B82F6]" />
          <View className="w-4 h-4 rounded-full bg-[#8B5CF6]" />
        </View>
        <TouchableOpacity>
          <Text className="text-xs text-zinc-500 uppercase tracking-widest">Explore →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default KineticTypographyCard;`;

// Card 6: Swiss Design Stats Card
const SwissStatsCard = () => {
  return (
    <div className="w-full max-w-sm bg-white rounded-none p-8 shadow-lg break-inside-avoid mb-8 border-l-8 border-black">
      <div className="mb-8">
        <span className="text-[10px] font-bold tracking-[0.4em] text-zinc-400">ANALYTICS</span>
        <h2 className="text-5xl font-black text-black mt-1 tracking-tight">42.8K</h2>
        <p className="text-sm text-zinc-500 mt-1">Monthly active users</p>
      </div>
      <div className="grid grid-cols-3 gap-0 border-t border-b border-zinc-200">
        {[{ value: '+18%', label: 'GROWTH' }, { value: '2.4s', label: 'AVG TIME' }, { value: '89%', label: 'RETENTION' }].map((stat, i) => (
          <div key={stat.label} className={`py-4 ${i !== 2 ? 'border-r border-zinc-200' : ''}`}>
            <div className="text-lg font-black">{stat.value}</div>
            <div className="text-[9px] font-bold tracking-widest text-zinc-400">{stat.label}</div>
          </div>
        ))}
      </div>
      <div className="mt-6 flex gap-2">
        <button onClick={(e) => e.stopPropagation()} className="flex-1 h-12 bg-black text-white text-xs font-bold tracking-widest hover:bg-zinc-800 transition-all">
          VIEW DETAILS
        </button>
        <button onClick={(e) => e.stopPropagation()} className="w-12 h-12 border-2 border-black flex items-center justify-center hover:bg-black hover:text-white transition-all">
          <Download className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
const SwissStatsCardCode = `import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const SwissStatsCard = () => {
  const stats = [
    { value: '+18%', label: 'GROWTH' },
    { value: '2.4s', label: 'AVG TIME' },
    { value: '89%', label: 'RETENTION' },
  ];

  return (
    <View className="bg-white p-8 border-l-8 border-black shadow-lg">
      <View className="mb-8">
        <Text className="text-[10px] font-bold tracking-widest text-zinc-400">ANALYTICS</Text>
        <Text className="text-5xl font-black text-black mt-1 tracking-tight">42.8K</Text>
        <Text className="text-sm text-zinc-500 mt-1">Monthly active users</Text>
      </View>
      
      <View className="flex-row border-t border-b border-zinc-200">
        {stats.map((stat, i) => (
          <View key={stat.label} className={\`flex-1 py-4 \${i !== 2 ? 'border-r border-zinc-200' : ''}\`}>
            <Text className="text-lg font-black">{stat.value}</Text>
            <Text className="text-[9px] font-bold tracking-widest text-zinc-400">{stat.label}</Text>
          </View>
        ))}
      </View>
      
      <View className="mt-6 flex-row gap-2">
        <TouchableOpacity className="flex-1 h-12 bg-black items-center justify-center">
          <Text className="text-white text-xs font-bold tracking-widest">VIEW DETAILS</Text>
        </TouchableOpacity>
        <TouchableOpacity className="w-12 h-12 border-2 border-black items-center justify-center">
          <Ionicons name="download" size={16} color="black" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default SwissStatsCard;`;

// Card 7: Neomorphic Control Panel
const NeomorphicControlCard = () => {
  const [value1, setValue1] = useState(true);
  const [value2, setValue2] = useState(false);
  return (
    <div className="w-full max-w-sm bg-[#e0e5ec] rounded-3xl p-8 shadow-[20px_20px_60px_#bec3c9,-20px_-20px_60px_#ffffff] break-inside-avoid mb-8">
      <h3 className="text-lg font-bold text-zinc-700 mb-1">Smart Home</h3>
      <p className="text-sm text-zinc-500 mb-6">Control your devices</p>
      <div className="space-y-4">
        {[{ label: 'Living Room', icon: Home, active: value1, toggle: () => setValue1(!value1) },
        { label: 'Bedroom', icon: Bed, active: value2, toggle: () => setValue2(!value2) }].map((item) => (
          <div key={item.label} className="flex items-center justify-between p-4 rounded-2xl bg-[#e0e5ec] shadow-[inset_5px_5px_10px_#bec3c9,inset_-5px_-5px_10px_#ffffff]">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-[5px_5px_10px_#bec3c9,-5px_-5px_10px_#ffffff] ${item.active ? 'bg-gradient-to-br from-blue-400 to-blue-600 text-white' : 'bg-[#e0e5ec] text-zinc-400'}`}>
                <item.icon className="w-5 h-5" />
              </div>
              <span className="font-medium text-zinc-700">{item.label}</span>
            </div>
            <button onClick={(e) => { e.stopPropagation(); item.toggle(); }} className={`w-14 h-8 rounded-full relative transition-all shadow-[inset_3px_3px_6px_#bec3c9,inset_-3px_-3px_6px_#ffffff] ${item.active ? 'bg-blue-500' : 'bg-[#e0e5ec]'}`}>
              <div className={`absolute top-1 w-6 h-6 rounded-full transition-all shadow-md ${item.active ? 'right-1 bg-white' : 'left-1 bg-zinc-400'}`} />
            </button>
          </div>
        ))}
      </div>
      <button onClick={(e) => e.stopPropagation()} className="w-full mt-6 h-14 rounded-2xl bg-[#e0e5ec] shadow-[5px_5px_10px_#bec3c9,-5px_-5px_10px_#ffffff] font-bold text-zinc-600 hover:shadow-[inset_5px_5px_10px_#bec3c9,inset_-5px_-5px_10px_#ffffff] active:shadow-[inset_5px_5px_10px_#bec3c9,inset_-5px_-5px_10px_#ffffff] transition-all">
        All Devices
      </button>
    </div>
  );
};
const NeomorphicControlCardCode = `import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const NeomorphicControlCard = () => {
  const [livingRoom, setLivingRoom] = useState(true);
  const [bedroom, setBedroom] = useState(false);

  const devices = [
    { label: 'Living Room', icon: 'home', active: livingRoom, toggle: () => setLivingRoom(!livingRoom) },
    { label: 'Bedroom', icon: 'bed', active: bedroom, toggle: () => setBedroom(!bedroom) },
  ];

  return (
    <View className="bg-[#e0e5ec] rounded-3xl p-8" style={{ shadowColor: '#bec3c9', shadowOffset: { width: 20, height: 20 }, shadowOpacity: 1, shadowRadius: 60 }}>
      <Text className="text-lg font-bold text-zinc-700 mb-1">Smart Home</Text>
      <Text className="text-sm text-zinc-500 mb-6">Control your devices</Text>
      
      <View className="gap-4">
        {devices.map((item) => (
          <View key={item.label} className="flex-row items-center justify-between p-4 rounded-2xl bg-[#e0e5ec]" style={{ shadowColor: '#bec3c9', shadowOffset: { width: 5, height: 5 }, shadowOpacity: 0.5, shadowRadius: 10 }}>
            <View className="flex-row items-center gap-3">
              <View className={\`w-10 h-10 rounded-xl items-center justify-center \${item.active ? 'bg-blue-500' : 'bg-[#e0e5ec]'}\`}>
                <Ionicons name={item.icon} size={20} color={item.active ? 'white' : '#a1a1aa'} />
              </View>
              <Text className="font-medium text-zinc-700">{item.label}</Text>
            </View>
            <TouchableOpacity onPress={item.toggle} className={\`w-14 h-8 rounded-full justify-center \${item.active ? 'bg-blue-500' : 'bg-[#e0e5ec]'}\`}>
              <View className={\`w-6 h-6 rounded-full bg-white shadow-md \${item.active ? 'self-end mr-1' : 'self-start ml-1'}\`} />
            </TouchableOpacity>
          </View>
        ))}
      </View>
      
      <TouchableOpacity className="mt-6 h-14 rounded-2xl bg-[#e0e5ec] items-center justify-center" style={{ shadowColor: '#bec3c9', shadowOffset: { width: 5, height: 5 }, shadowOpacity: 0.5, shadowRadius: 10 }}>
        <Text className="font-bold text-zinc-600">All Devices</Text>
      </TouchableOpacity>
    </View>
  );
};

export default NeomorphicControlCard;`;

// Card 8: Elegant Membership Card (Redesigned - Refined & Minimal)
const MembershipCard = () => {
  return (
    <div className="w-full max-w-sm break-inside-avoid mb-8">
      <div className="bg-white rounded-3xl p-8 shadow-xl shadow-zinc-200/50 border border-zinc-100 relative overflow-hidden">
        {/* Subtle corner accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-zinc-50 to-transparent" />

        <div className="relative">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-zinc-900 rounded-full mb-6">
            <span className="text-[10px] text-white font-medium tracking-wide">PREMIUM</span>
          </div>

          {/* Price */}
          <div className="mb-8">
            <div className="flex items-baseline gap-1">
              <span className="text-xs text-zinc-400 font-medium">$</span>
              <span className="text-6xl font-extralight text-zinc-900 tracking-tight">49</span>
              <span className="text-zinc-400 text-sm font-medium ml-1">/year</span>
            </div>
            <p className="text-zinc-500 text-sm mt-3">Everything you need, nothing you don't.</p>
          </div>

          {/* Divider */}
          <div className="h-px bg-zinc-100 mb-6" />

          {/* Features - Minimal style */}
          <div className="space-y-4 mb-8">
            {['Unlimited access', 'Priority support', 'Early features', 'No ads, ever'].map((feature, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-1 h-1 rounded-full bg-zinc-900" />
                <span className="text-sm text-zinc-600">{feature}</span>
              </div>
            ))}
          </div>

          {/* CTA */}
          <button onClick={(e) => e.stopPropagation()} className="w-full h-14 bg-zinc-900 rounded-2xl font-medium text-white hover:bg-zinc-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
            Get Started
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Footer note */}
          <p className="text-center text-[11px] text-zinc-400 mt-4">Cancel anytime · No commitment</p>
        </div>
      </div>
    </div>
  );
};
const MembershipCardCode = `import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const MembershipCard = () => {
  const features = ['Unlimited access', 'Priority support', 'Early features', 'No ads, ever'];
  
  return (
    <View className="bg-white rounded-3xl p-8 shadow-xl border border-zinc-100">
      {/* Badge */}
      <View className="self-start px-3 py-1.5 bg-zinc-900 rounded-full mb-6">
        <Text className="text-[10px] text-white font-medium tracking-wide">PREMIUM</Text>
      </View>
      
      {/* Price */}
      <View className="mb-8">
        <View className="flex-row items-baseline gap-1">
          <Text className="text-xs text-zinc-400 font-medium">$</Text>
          <Text className="text-6xl font-extralight text-zinc-900">49</Text>
          <Text className="text-zinc-400 text-sm font-medium ml-1">/year</Text>
        </View>
        <Text className="text-zinc-500 text-sm mt-3">Everything you need, nothing you don't.</Text>
      </View>
      
      {/* Divider */}
      <View className="h-px bg-zinc-100 mb-6" />
      
      {/* Features */}
      <View className="gap-4 mb-8">
        {features.map((feature, i) => (
          <View key={i} className="flex-row items-center gap-3">
            <View className="w-1 h-1 rounded-full bg-zinc-900" />
            <Text className="text-sm text-zinc-600">{feature}</Text>
          </View>
        ))}
      </View>
      
      {/* CTA */}
      <TouchableOpacity className="h-14 bg-zinc-900 rounded-2xl flex-row items-center justify-center gap-2">
        <Text className="font-medium text-white">Get Started</Text>
        <Ionicons name="arrow-forward" size={16} color="white" />
      </TouchableOpacity>
      
      {/* Footer */}
      <Text className="text-center text-[11px] text-zinc-400 mt-4">Cancel anytime · No commitment</Text>
    </View>
  );
};

export default MembershipCard;`;


// Card 7: Event Ticket Card
const EventTicketCard = () => {
  return (
    <div className="w-full max-w-sm break-inside-avoid mb-8">
      <div className="relative">
        {/* Ticket with cutouts */}
        <div className="bg-gradient-to-br from-orange-500 via-rose-500 to-fuchsia-600 rounded-2xl p-6 relative">
          {/* Left cutout */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 bg-zinc-50 rounded-full" />
          {/* Right cutout */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-6 h-6 bg-zinc-50 rounded-full" />

          {/* Dashed line */}
          <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-white/30" />

          <div className="relative">
            {/* Top section */}
            <div className="pb-8">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-white/60 text-[10px] uppercase tracking-widest mb-1">Design Week</p>
                  <h3 className="text-white text-xl font-bold">Config 2024</h3>
                </div>
                <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                  <Star className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="flex gap-6">
                <div>
                  <p className="text-white/60 text-[10px] uppercase">Date</p>
                  <p className="text-white font-semibold">Mar 15</p>
                </div>
                <div>
                  <p className="text-white/60 text-[10px] uppercase">Time</p>
                  <p className="text-white font-semibold">9:00 AM</p>
                </div>
                <div>
                  <p className="text-white/60 text-[10px] uppercase">Seat</p>
                  <p className="text-white font-semibold">A-24</p>
                </div>
              </div>
            </div>

            {/* Bottom section */}
            <div className="pt-8 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center">
                  <div className="w-6 h-6 bg-gradient-to-br from-orange-500 to-rose-500 rounded" />
                </div>
                <div>
                  <p className="text-[10px] text-white/60">TICKET ID</p>
                  <p className="text-xs text-white font-mono">#CFG-2024-8847</p>
                </div>
              </div>
              <div className="grid grid-cols-6 gap-[2px]">
                {[...Array(24)].map((_, i) => (
                  <div key={i} className={`w-1.5 h-6 rounded-full ${i % 3 === 0 ? 'bg-white' : 'bg-white/40'}`} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
const EventTicketCardCode = `import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const EventTicketCard = () => {
  return (
    <LinearGradient colors={['#f97316', '#f43f5e', '#d946ef']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} className="rounded-2xl p-6">
      {/* Top section */}
      <View className="pb-8 border-b border-dashed border-white/30">
        <View className="flex-row justify-between items-start mb-4">
          <View>
            <Text className="text-white/60 text-[10px] uppercase tracking-widest mb-1">Design Week</Text>
            <Text className="text-white text-xl font-bold">Config 2024</Text>
          </View>
          <View className="w-12 h-12 bg-white/20 rounded-xl items-center justify-center">
            <Ionicons name="star" size={24} color="white" />
          </View>
        </View>
        <View className="flex-row gap-6">
          <View>
            <Text className="text-white/60 text-[10px] uppercase">Date</Text>
            <Text className="text-white font-semibold">Mar 15</Text>
          </View>
          <View>
            <Text className="text-white/60 text-[10px] uppercase">Time</Text>
            <Text className="text-white font-semibold">9:00 AM</Text>
          </View>
          <View>
            <Text className="text-white/60 text-[10px] uppercase">Seat</Text>
            <Text className="text-white font-semibold">A-24</Text>
          </View>
        </View>
      </View>
      
      {/* Bottom section */}
      <View className="pt-8 flex-row items-center justify-between">
        <View className="flex-row items-center gap-3">
          <View className="w-10 h-10 rounded-lg bg-white items-center justify-center">
            <View className="w-6 h-6 bg-orange-500 rounded" />
          </View>
          <View>
            <Text className="text-[10px] text-white/60">TICKET ID</Text>
            <Text className="text-xs text-white font-mono">#CFG-2024-8847</Text>
          </View>
        </View>
        {/* Barcode */}
        <View className="flex-row gap-[2px]">
          {[...Array(12)].map((_, i) => (
            <View key={i} className={\`w-1.5 h-6 rounded-full \${i % 3 === 0 ? 'bg-white' : 'bg-white/40'}\`} />
          ))}
        </View>
      </View>
    </LinearGradient>
  );
};

export default EventTicketCard;`;

// Card 8: Weather Dashboard Card
const WeatherDashboardCard = () => {
  return (
    <div className="w-full max-w-sm break-inside-avoid mb-8">
      <div className="bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 rounded-3xl p-6 relative overflow-hidden">
        {/* Background elements */}
        <div className="absolute top-10 right-10 w-24 h-24 bg-yellow-300 rounded-full blur-sm opacity-80" />
        <div className="absolute top-6 right-0 w-32 h-20 bg-white/30 rounded-full blur-xl" />

        <div className="relative">
          <div className="flex justify-between items-start mb-8">
            <div>
              <p className="text-white/70 text-sm">San Francisco</p>
              <p className="text-white/50 text-xs">Monday, 3:42 PM</p>
            </div>
            <Cloud className="w-8 h-8 text-white/80" />
          </div>

          <div className="mb-8">
            <div className="flex items-start">
              <span className="text-7xl font-light text-white">24</span>
              <span className="text-2xl text-white/70 mt-2">°C</span>
            </div>
            <p className="text-white/70 text-sm">Partly Cloudy</p>
          </div>

          <div className="grid grid-cols-4 gap-2 bg-white/10 backdrop-blur-md rounded-2xl p-3">
            {[
              { icon: Wind, label: 'Wind', value: '12km/h' },
              { icon: CloudRain, label: 'Rain', value: '24%' },
              { icon: Sun, label: 'UV', value: 'Low' },
              { icon: Activity, label: 'AQI', value: '42' },
            ].map((item, i) => (
              <div key={i} className="text-center">
                <item.icon className="w-4 h-4 text-white/60 mx-auto mb-1" />
                <p className="text-[10px] text-white/50">{item.label}</p>
                <p className="text-xs text-white font-medium">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
const WeatherDashboardCardCode = `import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const WeatherDashboardCard = () => {
  const metrics = [
    { icon: 'water', label: 'Wind', value: '12km/h' },
    { icon: 'rainy', label: 'Rain', value: '24%' },
    { icon: 'sunny', label: 'UV', value: 'Low' },
    { icon: 'leaf', label: 'AQI', value: '42' },
  ];

  return (
    <LinearGradient colors={['#38bdf8', '#3b82f6', '#4f46e5']} className="rounded-3xl p-6 overflow-hidden">
      {/* Sun background element */}
      <View className="absolute top-10 right-10 w-24 h-24 bg-yellow-300 rounded-full opacity-80" style={{ filter: 'blur(4px)' }} />
      
      <View className="flex-row justify-between items-start mb-8">
        <View>
          <Text className="text-white/70 text-sm">San Francisco</Text>
          <Text className="text-white text-xs">Tuesday, Mar 15</Text>
        </View>
        <Ionicons name="location" size={16} color="rgba(255,255,255,0.7)" />
      </View>
      
      <View className="mb-8">
        <View className="flex-row items-start">
          <Text className="text-7xl font-light text-white">24</Text>
          <Text className="text-2xl text-white/70 mt-2">°C</Text>
        </View>
        <Text className="text-white/70 text-sm">Partly Cloudy</Text>
      </View>
      
      <View className="flex-row bg-white/10 rounded-2xl p-3">
        {metrics.map((item, i) => (
          <View key={i} className="flex-1 items-center">
            <Ionicons name={item.icon} size={16} color="rgba(255,255,255,0.6)" />
            <Text className="text-[10px] text-white/50 mt-1">{item.label}</Text>
            <Text className="text-xs text-white font-medium">{item.value}</Text>
          </View>
        ))}
      </View>
    </LinearGradient>
  );
};

export default WeatherDashboardCard;`;

// Card 9: Podcast Player Card
const PodcastPlayerCard = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(35);
  const [currentTime, setCurrentTime] = useState(754); // 12:34 in seconds
  const totalDuration = 2148; // 35:48 in seconds

  // Format seconds to mm:ss
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Animate progress when playing
  useEffect(() => {
    if (isPlaying && progress < 100) {
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            setIsPlaying(false);
            return 100;
          }
          return prev + 0.5;
        });
        setCurrentTime(prev => {
          if (prev >= totalDuration) return totalDuration;
          return prev + (totalDuration * 0.005);
        });
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isPlaying, progress]);

  return (
    <div className="w-full max-w-sm break-inside-avoid mb-8">
      <div className="bg-zinc-950 rounded-3xl p-5 border border-zinc-800/50">
        <div className="flex gap-4 mb-4">
          <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-400 via-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-cyan-500/20 transition-all duration-300 ${isPlaying ? 'scale-105 shadow-cyan-500/40' : ''}`}>
            <Mic className={`w-8 h-8 text-white transition-transform duration-300 ${isPlaying ? 'animate-pulse' : ''}`} />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <p className={`text-[10px] uppercase tracking-widest mb-1 transition-colors ${isPlaying ? 'text-emerald-400' : 'text-zinc-500'}`}>
              {isPlaying ? 'Now Playing' : 'Paused'}
            </p>
            <h4 className="text-white font-semibold text-sm truncate">Design Systems at Scale</h4>
            <p className="text-zinc-500 text-xs truncate">The Design Podcast • Ep. 142</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-4">
          <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r from-emerald-400 to-cyan-500 rounded-full transition-all duration-100 ${isPlaying ? 'shadow-[0_0_8px_rgba(52,211,153,0.5)]' : ''}`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-[10px] text-zinc-500 font-mono">{formatTime(currentTime)}</span>
            <span className="text-[10px] text-zinc-600 font-mono">{formatTime(totalDuration)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6">
          <button
            onClick={(e) => { e.stopPropagation(); setProgress(Math.max(0, progress - 10)); setCurrentTime(prev => Math.max(0, prev - 214)); }}
            className="text-zinc-500 hover:text-white transition-colors hover:scale-110 active:scale-95"
          >
            <SkipBack className="w-5 h-5" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setIsPlaying(!isPlaying); }}
            className={`w-12 h-12 rounded-full bg-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-200 ${isPlaying ? 'shadow-lg shadow-white/30' : ''}`}
          >
            {isPlaying ? <Pause className="w-5 h-5 text-black" /> : <Play className="w-5 h-5 text-black ml-0.5" />}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setProgress(Math.min(100, progress + 10)); setCurrentTime(prev => Math.min(totalDuration, prev + 214)); }}
            className="text-zinc-500 hover:text-white transition-colors hover:scale-110 active:scale-95"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
const PodcastPlayerCardCode = `import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const PodcastPlayerCard = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(35);
  const [currentTime, setCurrentTime] = useState(754);
  const totalDuration = 2148;

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return \`\${mins}:\${secs.toString().padStart(2, '0')}\`;
  };

  useEffect(() => {
    if (isPlaying && progress < 100) {
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            setIsPlaying(false);
            return 100;
          }
          return prev + 0.5;
        });
        setCurrentTime(prev => {
          if (prev >= totalDuration) return totalDuration;
          return prev + (totalDuration * 0.005);
        });
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isPlaying, progress]);

  const skipBack = () => {
    setProgress(Math.max(0, progress - 10));
    setCurrentTime(prev => Math.max(0, prev - 214));
  };

  const skipForward = () => {
    setProgress(Math.min(100, progress + 10));
    setCurrentTime(prev => Math.min(totalDuration, prev + 214));
  };

  return (
    <View className="bg-zinc-950 rounded-3xl p-5 border border-zinc-800/50">
      <View className="flex-row gap-4 mb-4">
        <LinearGradient 
          colors={['#34d399', '#22d3ee', '#3b82f6']} 
          className={\`w-20 h-20 rounded-2xl items-center justify-center \${isPlaying ? 'scale-105' : ''}\`}
          style={isPlaying ? { transform: [{ scale: 1.05 }] } : {}}
        >
          <Ionicons name="mic" size={32} color="white" />
        </LinearGradient>
        <View className="flex-1 justify-center">
          <Text className={\`text-[10px] uppercase tracking-widest mb-1 \${isPlaying ? 'text-emerald-400' : 'text-zinc-500'}\`}>
            {isPlaying ? 'Now Playing' : 'Paused'}
          </Text>
          <Text className="text-white font-semibold text-sm" numberOfLines={1}>Design Systems at Scale</Text>
          <Text className="text-zinc-500 text-xs" numberOfLines={1}>The Design Podcast • Ep. 142</Text>
        </View>
      </View>
      
      {/* Progress bar */}
      <View className="mb-4">
        <View className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
          <View className="h-full bg-emerald-400 rounded-full" style={{ width: \`\${progress}%\` }} />
        </View>
        <View className="flex-row justify-between mt-2">
          <Text className="text-[10px] text-zinc-500 font-mono">{formatTime(currentTime)}</Text>
          <Text className="text-[10px] text-zinc-600 font-mono">{formatTime(totalDuration)}</Text>
        </View>
      </View>
      
      {/* Controls */}
      <View className="flex-row items-center justify-center gap-6">
        <TouchableOpacity onPress={skipBack}>
          <Ionicons name="play-skip-back" size={20} color="#71717a" />
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => setIsPlaying(!isPlaying)} 
          className={\`w-12 h-12 rounded-full bg-white items-center justify-center \${isPlaying ? 'shadow-lg' : ''}\`}
        >
          <Ionicons name={isPlaying ? "pause" : "play"} size={20} color="black" />
        </TouchableOpacity>
        <TouchableOpacity onPress={skipForward}>
          <Ionicons name="play-skip-forward" size={20} color="#71717a" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default PodcastPlayerCard;`;

// Card 12: Vinyl Record Player Card
const VinylPlayerCard = () => {
  const [isSpinning, setIsSpinning] = useState(true);
  return (
    <div className="w-full max-w-sm break-inside-avoid mb-8">
      <div className="bg-zinc-950 rounded-3xl p-6 relative overflow-hidden">
        {/* Ambient glow */}
        <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-40 h-40 bg-rose-500/20 rounded-full blur-3xl" />

        <div className="relative">
          {/* Record */}
          <div className="relative w-48 h-48 mx-auto mb-6">
            <div className={`absolute inset-0 rounded-full bg-zinc-900 border border-zinc-800 ${isSpinning ? 'animate-[spin_3s_linear_infinite]' : ''}`}>
              {/* Vinyl grooves */}
              {[...Array(8)].map((_, i) => (
                <div key={i} className="absolute inset-0 rounded-full border border-zinc-800/50" style={{ margin: `${12 + i * 8}px` }} />
              ))}
              {/* Center label */}
              <div className="absolute inset-0 m-16 rounded-full bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-zinc-900" />
              </div>
            </div>
            {/* Tonearm */}
            <div className={`absolute top-2 right-4 w-1 h-20 bg-zinc-600 rounded-full origin-top transition-transform duration-500 ${isSpinning ? 'rotate-[25deg]' : 'rotate-[-15deg]'}`}>
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3 h-4 bg-zinc-500 rounded-sm" />
            </div>
          </div>

          {/* Track info */}
          <div className="text-center mb-4">
            <h4 className="text-white font-semibold truncate">Midnight Dreams</h4>
            <p className="text-zinc-500 text-sm">Luna Waves</p>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4">
            <button onClick={(e) => e.stopPropagation()} className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setIsSpinning(!isSpinning); }}
              className="w-14 h-14 rounded-full bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shadow-lg shadow-rose-500/30"
            >
              {isSpinning ? <Pause className="w-6 h-6 text-white" /> : <Play className="w-6 h-6 text-white ml-1" />}
            </button>
            <button onClick={(e) => e.stopPropagation()} className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
              <SkipForward className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
const VinylPlayerCardCode = `import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated, Easing } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const VinylPlayerCard = () => {
  const [isSpinning, setIsSpinning] = useState(true);
  const spinValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isSpinning) {
      Animated.loop(
        Animated.timing(spinValue, { toValue: 1, duration: 3000, easing: Easing.linear, useNativeDriver: true })
      ).start();
    } else {
      spinValue.stopAnimation();
    }
  }, [isSpinning]);

  const spin = spinValue.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View className="bg-zinc-950 rounded-3xl p-6">
      {/* Record */}
      <View className="items-center mb-6">
        <Animated.View style={{ transform: [{ rotate: spin }] }} className="w-48 h-48 rounded-full bg-zinc-900 border border-zinc-800 items-center justify-center">
          {/* Grooves */}
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} className="absolute rounded-full border border-zinc-800/50" style={{ width: 192 - i * 24, height: 192 - i * 24 }} />
          ))}
          {/* Center label */}
          <LinearGradient colors={['#f43f5e', '#f97316']} className="w-16 h-16 rounded-full items-center justify-center">
            <View className="w-3 h-3 rounded-full bg-zinc-900" />
          </LinearGradient>
        </Animated.View>
      </View>
      
      {/* Track info */}
      <View className="items-center mb-4">
        <Text className="text-white font-semibold">Midnight Dreams</Text>
        <Text className="text-zinc-500 text-sm">Luna Waves</Text>
      </View>
      
      {/* Controls */}
      <View className="flex-row items-center justify-center gap-4">
        <TouchableOpacity className="w-10 h-10 rounded-full bg-zinc-800 items-center justify-center">
          <Ionicons name="play-skip-back" size={16} color="#a1a1aa" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setIsSpinning(!isSpinning)} className="w-14 h-14 rounded-full bg-rose-500 items-center justify-center">
          <Ionicons name={isSpinning ? "pause" : "play"} size={24} color="white" />
        </TouchableOpacity>
        <TouchableOpacity className="w-10 h-10 rounded-full bg-zinc-800 items-center justify-center">
          <Ionicons name="play-skip-forward" size={16} color="#a1a1aa" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default VinylPlayerCard;`;

// Card 13: Gradient Mesh Testimonial Card
const GradientMeshCard = () => {
  return (
    <div className="w-full max-w-sm break-inside-avoid mb-8">
      <div className="relative rounded-3xl p-8 overflow-hidden" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)' }}>
        {/* Mesh overlay */}
        <div className="absolute inset-0 opacity-60" style={{
          backgroundImage: 'radial-gradient(at 40% 20%, hsla(28,100%,74%,0.3) 0px, transparent 50%), radial-gradient(at 80% 0%, hsla(189,100%,56%,0.3) 0px, transparent 50%), radial-gradient(at 0% 50%, hsla(355,85%,93%,0.3) 0px, transparent 50%)'
        }} />

        <div className="relative">
          {/* Quote */}
          <div className="text-6xl text-white/30 font-serif leading-none mb-4">"</div>
          <p className="text-white text-lg font-medium leading-relaxed mb-6">
            Design is not just what it looks like. Design is how it works.
          </p>

          {/* Author */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
              <span className="text-white font-bold text-lg">SJ</span>
            </div>
            <div>
              <p className="text-white font-semibold">Steve Jobs</p>
              <p className="text-white/70 text-sm">Apple Inc.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
const GradientMeshCardCode = `import React from 'react';
import { View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const GradientMeshCard = () => {
  return (
    <LinearGradient colors={['#667eea', '#764ba2', '#f093fb']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} className="rounded-3xl p-8">
      {/* Quote */}
      <Text className="text-6xl text-white/30 font-serif leading-none mb-4">"</Text>
      <Text className="text-white text-lg font-medium leading-relaxed mb-6">
        Design is not just what it looks like. Design is how it works.
      </Text>
      
      {/* Author */}
      <View className="flex-row items-center gap-3">
        <View className="w-12 h-12 rounded-full bg-white/20 items-center justify-center">
          <Text className="text-white font-bold text-lg">SJ</Text>
        </View>
        <View>
          <Text className="text-white font-semibold">Steve Jobs</Text>
          <Text className="text-white/70 text-sm">Apple Inc.</Text>
        </View>
      </View>
    </LinearGradient>
  );
};

export default GradientMeshCard;`;

// Card 14: Layered Stack Portfolio Card
const LayeredStackCard = () => {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="w-full max-w-sm break-inside-avoid mb-8">
      <div
        className="relative h-64 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        {/* Stacked layers */}
        {[2, 1, 0].map((i) => (
          <div
            key={i}
            className="absolute inset-0 rounded-2xl transition-all duration-500 ease-out"
            style={{
              transform: expanded
                ? `translateY(${i * -20}px) scale(${1 - i * 0.05})`
                : `translateY(${i * 8}px) scale(${1 - i * 0.03})`,
              zIndex: 3 - i,
              background: i === 0
                ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)'
                : i === 1
                  ? '#252547'
                  : '#2d2d5a',
            }}
          >
            {i === 0 && (
              <div className="absolute inset-0 p-6 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-zinc-500 text-xs uppercase tracking-widest mb-1">Portfolio</p>
                    <h3 className="text-white text-xl font-bold">Brand Identity</h3>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                    <Layers className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    {['#FF6B6B', '#4ECDC4', '#FFE66D'].map((color, idx) => (
                      <div key={idx} className="w-6 h-6 rounded-full shadow-lg" style={{ backgroundColor: color }} />
                    ))}
                  </div>
                  <p className="text-zinc-400 text-sm">Click to explore projects</p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
const LayeredStackCardCode = `import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const LayeredStackCard = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <TouchableOpacity onPress={() => setExpanded(!expanded)} className="h-64">
      {/* Stacked layers */}
      {[2, 1, 0].map((i) => (
        <View
          key={i}
          className="absolute inset-0 rounded-2xl"
          style={{
            transform: [
              { translateY: expanded ? i * -20 : i * 8 },
              { scale: 1 - i * (expanded ? 0.05 : 0.03) },
            ],
            zIndex: 3 - i,
            backgroundColor: i === 0 ? '#1a1a2e' : i === 1 ? '#252547' : '#2d2d5a',
          }}
        >
          {i === 0 && (
            <View className="absolute inset-0 p-6 justify-between">
              <View className="flex-row justify-between items-start">
                <View>
                  <Text className="text-zinc-500 text-xs uppercase tracking-widest mb-1">Portfolio</Text>
                  <Text className="text-white text-xl font-bold">Brand Identity</Text>
                </View>
                <View className="w-10 h-10 rounded-xl bg-white/10 items-center justify-center">
                  <Ionicons name="layers" size={20} color="white" />
                </View>
              </View>
              <View>
                <View className="flex-row gap-2 mb-3">
                  {['#FF6B6B', '#4ECDC4', '#FFE66D'].map((color, idx) => (
                    <View key={idx} className="w-6 h-6 rounded-full" style={{ backgroundColor: color }} />
                  ))}
                </View>
                <Text className="text-zinc-400 text-sm">Tap to explore projects</Text>
              </View>
            </View>
          )}
        </View>
      ))}
    </TouchableOpacity>
  );
};

export default LayeredStackCard;`;

// Card 15: Minimal Receipt Card
const ReceiptCard = () => {
  return (
    <div className="w-full max-w-xs break-inside-avoid mb-8 mx-auto">
      <div className="bg-white rounded-lg shadow-xl relative">
        {/* Torn edge effect */}
        <div className="absolute -top-2 left-0 right-0 h-4 bg-white" style={{
          clipPath: 'polygon(0% 100%, 5% 60%, 10% 100%, 15% 60%, 20% 100%, 25% 60%, 30% 100%, 35% 60%, 40% 100%, 45% 60%, 50% 100%, 55% 60%, 60% 100%, 65% 60%, 70% 100%, 75% 60%, 80% 100%, 85% 60%, 90% 100%, 95% 60%, 100% 100%)'
        }} />

        <div className="p-6 pt-4 font-mono text-xs">
          {/* Header */}
          <div className="text-center mb-4 pb-4 border-b border-dashed border-zinc-200">
            <h4 className="font-bold text-sm tracking-widest">STUDIO CO.</h4>
            <p className="text-zinc-400 mt-1">Order #2847</p>
          </div>

          {/* Items */}
          <div className="space-y-2 mb-4 pb-4 border-b border-dashed border-zinc-200">
            {[
              { name: 'Brand Package', price: 2400 },
              { name: 'Logo Design', price: 800 },
              { name: 'Guidelines', price: 400 },
            ].map((item, i) => (
              <div key={i} className="flex justify-between text-zinc-600">
                <span>{item.name}</span>
                <span>${item.price.toLocaleString()}</span>
              </div>
            ))}
          </div>

          {/* Total */}
          <div className="flex justify-between font-bold text-sm mb-4">
            <span>TOTAL</span>
            <span>$3,600</span>
          </div>

          {/* Barcode */}
          <div className="flex justify-center gap-[2px]">
            {[...Array(30)].map((_, i) => (
              <div key={i} className={`h-8 bg-zinc-900 ${i % 3 === 0 ? 'w-1' : 'w-0.5'}`} />
            ))}
          </div>

          <p className="text-center text-zinc-400 mt-3">Thank you!</p>
        </div>
      </div>
    </div>
  );
};
const ReceiptCardCode = `import React from 'react';
import { View, Text } from 'react-native';

const ReceiptCard = () => {
  const items = [
    { name: 'Brand Package', price: 2400 },
    { name: 'Logo Design', price: 800 },
    { name: 'Guidelines', price: 400 },
  ];

  return (
    <View className="bg-white rounded-lg shadow-xl p-6" style={{ fontFamily: 'monospace' }}>
      {/* Header */}
      <View className="items-center mb-4 pb-4 border-b border-dashed border-zinc-200">
        <Text className="font-bold text-sm tracking-widest">STUDIO CO.</Text>
        <Text className="text-zinc-400 text-xs mt-1">Order #2847</Text>
      </View>
      
      {/* Items */}
      <View className="gap-2 mb-4 pb-4 border-b border-dashed border-zinc-200">
        {items.map((item, i) => (
          <View key={i} className="flex-row justify-between">
            <Text className="text-zinc-600 text-xs">{item.name}</Text>
            <Text className="text-zinc-600 text-xs">\${item.price.toLocaleString()}</Text>
          </View>
        ))}
      </View>
      
      {/* Total */}
      <View className="flex-row justify-between mb-4">
        <Text className="font-bold text-sm">TOTAL</Text>
        <Text className="font-bold text-sm">$3,600</Text>
      </View>
      
      {/* Barcode */}
      <View className="flex-row justify-center gap-[2px]">
        {[...Array(20)].map((_, i) => (
          <View key={i} className={\`h-8 bg-zinc-900 \${i % 3 === 0 ? 'w-1' : 'w-0.5'}\`} />
        ))}
      </View>
      
      <Text className="text-center text-zinc-400 text-xs mt-3">Thank you!</Text>
    </View>
  );
};

export default ReceiptCard;`;

// Card 16: Split Compare Card
const SplitCompareCard = () => {
  const [splitPos, setSplitPos] = useState(50);
  return (
    <div className="w-full max-w-sm break-inside-avoid mb-8 group">
      <div className="relative h-64 rounded-3xl overflow-hidden cursor-ew-resize select-none border border-zinc-200 shadow-2xl"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          setSplitPos(Math.max(5, Math.min(95, x)));
        }}
      >
        {/* Blueprint Side (Left) */}
        <div className="absolute inset-0 bg-[#1a1a1a]">
          <img
            src="https://images.unsplash.com/photo-1581094794329-c8112c4e5190?q=80&w=1000&auto=format&fit=crop"
            alt="Blueprint"
            className="w-full h-full object-cover opacity-50 grayscale invert"
          />
          <div className="absolute top-4 left-4 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
            <span className="text-white text-[10px] font-mono tracking-widest uppercase">Concept</span>
          </div>
        </div>

        {/* Reality Side (Right) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
        >
          <img
            src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1000&auto=format&fit=crop"
            alt="Reality"
            className="w-full h-full object-cover"
          />
          <div className="absolute top-4 right-4 px-3 py-1 bg-black/40 backdrop-blur-md rounded-full border border-white/20">
            <span className="text-white text-[10px] font-mono tracking-widest uppercase">Production</span>
          </div>
        </div>

        {/* Divider Line & Handle */}
        <div
          className="absolute top-0 bottom-0 w-px bg-white/50 backdrop-blur-sm"
          style={{ left: `${splitPos}%`, transform: 'translateX(-50%)' }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white shadow-[0_0_30px_rgba(255,255,255,0.4)] flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
            <div className="flex gap-1">
              <ChevronRight className="w-4 h-4 text-zinc-900 rotate-180" />
              <ChevronRight className="w-4 h-4 text-zinc-900" />
            </div>
          </div>
          {/* Vertical Glowing Line */}
          <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px] bg-gradient-to-b from-transparent via-white to-transparent opacity-50" />
        </div>
      </div>
      <div className="mt-4 flex justify-between items-center px-2">
        <span className="text-zinc-500 text-[10px] font-mono uppercase tracking-tighter">A/B VISUALIZATION 01</span>
        <span className="text-zinc-400 text-[10px] animate-pulse">DRAG TO EXPLORE</span>
      </div>
    </div>
  );
};
const SplitCompareCardCode = `import React, { useState } from 'react';
import { View, Text, Image, PanResponder } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const SplitCompareCard = () => {
  const [splitPos, setSplitPos] = useState(50);

  return (
    <View className="mb-8">
      <View className="h-64 rounded-3xl overflow-hidden border border-zinc-200">
        {/* Concept Side */}
        <View className="absolute inset-0 bg-[#1a1a1a]">
          <Image 
            source={{ uri: 'https://images.unsplash.com/photo-1581094794329-c8112c4e5190?q=80&w=1000' }} 
            className="w-full h-full opacity-50"
            style={{ tintColor: 'white' }}
          />
          <View className="absolute top-4 left-4 px-3 py-1 bg-white/10 rounded-full border border-white/20">
            <Text className="text-white text-[10px] font-mono uppercase tracking-widest">Concept</Text>
          </View>
        </View>
        
        {/* Reality Side */}
        <View 
          className="absolute inset-0 overflow-hidden" 
          style={{ width: \`\${splitPos}%\` }}
        >
          <Image 
            source={{ uri: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1000' }} 
            className="w-full h-full"
            style={{ width: 100 / (splitPos/100) + '%' }} // Correct ratio for background fix
          />
          <View className="absolute top-4 right-4 px-3 py-1 bg-black/40 rounded-full border border-white/20">
            <Text className="text-white text-[10px] font-mono uppercase tracking-widest">Production</Text>
          </View>
        </View>
        
        {/* Divider */}
        <View 
          className="absolute top-0 bottom-0 w-[1px] bg-white/50" 
          style={{ left: \`\${splitPos}%\` }}
        >
          <View className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-white items-center justify-center">
            <Ionicons name="swap-horizontal" size={20} color="#18181b" />
          </View>
        </View>
      </View>
      <View className="mt-4 flex-row justify-between items-center px-1">
        <Text className="text-zinc-500 text-[10px] font-mono uppercase tracking-widest">A/B VISUALIZATION 01</Text>
        <Text className="text-zinc-400 text-[10px] font-mono">DRAG TO COMPARE</Text>
      </View>
    </View>
  );
};

export default SplitCompareCard;`;

// Card 17: Film Strip Gallery Card
const FilmStripCard = () => {
  return (
    <div className="w-full max-w-md break-inside-avoid mb-8">
      <div className="bg-zinc-900 rounded-2xl p-4 relative overflow-hidden">
        {/* Film strip container */}
        <div className="relative">
          {/* Perforations */}
          <div className="absolute left-0 top-0 bottom-0 w-6 flex flex-col justify-around py-2">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="w-4 h-3 bg-zinc-950 rounded-sm mx-auto" />
            ))}
          </div>
          <div className="absolute right-0 top-0 bottom-0 w-6 flex flex-col justify-around py-2">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="w-4 h-3 bg-zinc-950 rounded-sm mx-auto" />
            ))}
          </div>

          {/* Frames */}
          <div className="mx-8 flex gap-2">
            {[
              { color: 'from-amber-400 to-orange-500', icon: Sun },
              { color: 'from-emerald-400 to-teal-500', icon: Mountain },
              { color: 'from-rose-400 to-pink-500', icon: Heart },
            ].map((frame, i) => (
              <div key={i} className="flex-1 aspect-[3/4] rounded-md overflow-hidden relative group">
                <div className={`absolute inset-0 bg-gradient-to-br ${frame.color} opacity-80`} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <frame.icon className="w-8 h-8 text-white/80 group-hover:scale-110 transition-transform" />
                </div>
                <div className="absolute bottom-1 left-1 right-1 text-center">
                  <span className="text-[8px] text-white/60 font-mono">#{String(i + 1).padStart(3, '0')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between">
          <span className="text-zinc-500 text-xs font-mono">ROLL 24 • EXP 2024</span>
          <button onClick={(e) => e.stopPropagation()} className="text-xs text-zinc-400 hover:text-white transition-colors flex items-center gap-1">
            <Camera className="w-3 h-3" />
            View Gallery
          </button>
        </div>
      </div>
    </div>
  );
};
const FilmStripCardCode = `import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const FilmStripCard = () => {
  const frames = [
    { colors: ['#fbbf24', '#f97316'], icon: 'sunny' },
    { colors: ['#34d399', '#14b8a6'], icon: 'leaf' },
    { colors: ['#fb7185', '#ec4899'], icon: 'heart' },
  ];

  return (
    <View className="bg-zinc-900 rounded-2xl p-4">
      {/* Film strip */}
      <View className="flex-row">
        {/* Left perforations */}
        <View className="w-6 justify-around py-2">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <View key={i} className="w-4 h-3 bg-zinc-950 rounded-sm mx-auto" />
          ))}
        </View>
        
        {/* Frames */}
        <View className="flex-1 flex-row gap-2">
          {frames.map((frame, i) => (
            <LinearGradient key={i} colors={frame.colors} className="flex-1 aspect-[3/4] rounded-md items-center justify-center">
              <Ionicons name={frame.icon} size={32} color="rgba(255,255,255,0.8)" />
              <Text className="text-[8px] text-white/60 font-mono mt-2">#{String(i + 1).padStart(3, '0')}</Text>
            </LinearGradient>
          ))}
        </View>
        
        {/* Right perforations */}
        <View className="w-6 justify-around py-2">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <View key={i} className="w-4 h-3 bg-zinc-950 rounded-sm mx-auto" />
          ))}
        </View>
      </View>
      
      {/* Footer */}
      <View className="mt-4 pt-3 border-t border-zinc-800 flex-row items-center justify-between">
        <Text className="text-zinc-500 text-xs font-mono">ROLL 24 • EXP 2024</Text>
        <TouchableOpacity className="flex-row items-center gap-1">
          <Ionicons name="camera" size={12} color="#a1a1aa" />
          <Text className="text-xs text-zinc-400">View Gallery</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default FilmStripCard;`;

// Card 18: Glassmorphism Wallet Card
const GlassWalletCard = () => {
  return (
    <div className="w-full max-w-sm break-inside-avoid mb-8 group">
      <div className="relative h-56 rounded-[32px] overflow-hidden p-8 border border-white/20 shadow-2xl transition-all duration-500 hover:scale-[1.02]">
        {/* Dynamic Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-pink-500/20 backdrop-blur-3xl" />
        <div className="absolute top-[-10%] left-[-10%] w-1/2 h-1/2 bg-blue-400/30 rounded-full blur-[80px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-1/2 h-1/2 bg-purple-400/30 rounded-full blur-[80px] animate-pulse delay-700" />

        <div className="relative h-full flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <div className="text-right">
              <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest">Balance</p>
              <p className="text-white text-2xl font-bold">$12,450.00</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex gap-1">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex gap-1 mr-2">
                  {[...Array(4)].map((_, j) => (
                    <div key={j} className="w-1 h-1 rounded-full bg-white/40" />
                  ))}
                </div>
              ))}
              <span className="text-white text-sm font-mono ml-2">8842</span>
            </div>

            <div className="flex justify-between items-end">
              <div>
                <p className="text-white/40 text-[10px] uppercase tracking-tighter mb-1">Card Holder</p>
                <p className="text-white/90 text-sm font-medium tracking-wide">ALEXANDER RIVERA</p>
              </div>
              <div className="flex -space-x-3">
                <div className="w-8 h-8 rounded-full bg-red-500/80 mix-blend-screen" />
                <div className="w-8 h-8 rounded-full bg-yellow-500/80 mix-blend-screen" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
const GlassWalletCardCode = `import React from 'react';
import { View, Text } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const GlassWalletCard = () => {
  return (
    <View className="h-56 rounded-[32px] overflow-hidden border border-white/20 shadow-2xl">
      <LinearGradient
        colors={['rgba(99, 102, 241, 0.2)', 'rgba(168, 85, 247, 0.2)', 'rgba(236, 72, 153, 0.2)']}
        className="absolute inset-0"
      />
      <BlurView intensity={40} className="absolute inset-0" />
      
      <View className="p-8 h-full justify-between">
        <View className="flex-row justify-between items-start">
          <View className="w-12 h-12 rounded-2xl bg-white/10 items-center justify-center border border-white/20">
            <Ionicons name="wallet-outline" size={24} color="white" />
          </View>
          <View className="items-end">
            <Text className="text-white/50 text-[10px] font-bold uppercase tracking-widest">Balance</Text>
            <Text className="text-white text-2xl font-bold">$12,450.00</Text>
          </View>
        </View>
        
        <View>
          <View className="flex-row gap-4 mb-4">
            <Text className="text-white/40 text-sm font-mono">••••  ••••  ••••  8842</Text>
          </View>
          
          <View className="flex-row justify-between items-end">
            <View>
              <Text className="text-white/40 text-[10px] uppercase mb-1">Card Holder</Text>
              <Text className="text-white/90 text-sm font-medium">ALEXANDER RIVERA</Text>
            </View>
            <View className="flex-row">
              <View className="w-8 h-8 rounded-full bg-red-500/60 -mr-3" />
              <View className="w-8 h-8 rounded-full bg-yellow-500/60" />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default GlassWalletCard;`;

// Card 19: Minimalist Architectural Profile Card
const ArchitectProfileCard = () => {
  return (
    <div className="w-full max-w-sm break-inside-avoid mb-8 group">
      <div className="bg-white rounded-[40px] overflow-hidden border border-zinc-100 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] transition-all duration-700 hover:shadow-[0_48px_96px_-24px_rgba(0,0,0,0.15)]">
        <div className="aspect-[4/5] relative overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=1000&auto=format&fit=crop"
            alt="Architect"
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Badge */}
          <div className="absolute top-6 left-6 px-4 py-2 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20">
            <span className="text-white text-[10px] font-bold uppercase tracking-[0.2em]">Partner</span>
          </div>

          <div className="absolute inset-0 flex flex-col justify-end p-8">
            <p className="text-white/60 text-[10px] uppercase tracking-[0.3em] mb-2 font-bold font-mono">Senior Architect</p>
            <h3 className="text-white text-4xl font-light tracking-tight leading-none mb-2">Julian V. Rossi</h3>
            <div className="flex items-center gap-2">
              <MapPin className="w-3 h-3 text-emerald-400" />
              <p className="text-white/70 text-xs font-medium tracking-wide">Milan, Italy</p>
            </div>
          </div>
        </div>
        <div className="p-8">
          {/* Bio Section */}
          <p className="text-zinc-500 text-sm leading-relaxed mb-6 font-medium">
            Focusing on structural honesty and organic integration. Redefining urban silhouettes through sustainable timber and glass.
          </p>

          <div className="flex justify-between items-center mb-8">
            <div className="flex gap-6">
              <div className="text-left">
                <p className="text-2xl font-light text-zinc-900 leading-none">12</p>
                <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-widest mt-1">Exhibitions</p>
              </div>
              <div className="w-px h-10 bg-zinc-100" />
              <div className="text-left">
                <p className="text-2xl font-light text-zinc-900 leading-none">84</p>
                <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-widest mt-1">Concepts</p>
              </div>
            </div>
            <button className="w-14 h-14 rounded-full bg-zinc-900 text-white flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-xl shadow-zinc-900/20">
              <Plus className="w-6 h-6" />
            </button>
          </div>

          <div className="flex items-center justify-between pt-6 border-t border-zinc-50">
            <div className="flex -space-x-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-zinc-100 overflow-hidden">
                  <div className={`w-full h-full bg-gradient-to-br ${i === 0 ? 'from-amber-200 to-orange-300' : i === 1 ? 'from-emerald-200 to-teal-300' : 'from-indigo-200 to-purple-300'}`} />
                </div>
              ))}
            </div>
            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">View Portfolio</span>
          </div>
        </div>
      </div>
    </div>
  );
};
const ArchitectProfileCardCode = `import React from 'react';
import { View, Text, TouchableOpacity, Image, ImageBackground } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const ArchitectProfileCard = () => {
  return (
    <View className="bg-white rounded-[40px] overflow-hidden border border-zinc-100 shadow-2xl">
      <View className="aspect-[4/5] bg-zinc-200 overflow-hidden">
        <Image 
          source={{ uri: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=1000' }} 
          className="w-full h-full"
        />
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} className="absolute inset-0 z-10" />
        <View className="absolute inset-0 p-8 justify-end z-20">
          <Text className="text-white/60 text-[10px] uppercase tracking-[3px] mb-2 font-bold">Senior Architect</Text>
          <Text className="text-white text-4xl font-light tracking-tight leading-none mb-2">Julian V. Rossi</Text>
          <View className="flex-row items-center gap-1">
            <Ionicons name="location" size={12} color="#34d399" />
            <Text className="text-white/70 text-xs font-medium">Milan, Italy</Text>
          </View>
        </View>
      </View>
      
      <View className="p-8">
        <Text className="text-zinc-500 text-sm leading-relaxed mb-6 font-medium">
          Focusing on structural honesty and organic integration. Redefining urban silhouettes through sustainable timber and glass.
        </Text>
        
        <View className="flex-row justify-between items-center mb-8">
          <View className="flex-row items-center gap-6">
            <View>
              <Text className="text-2xl font-light text-zinc-900">12</Text>
              <Text className="text-[10px] text-zinc-400 font-bold uppercase">Exhibitions</Text>
            </View>
            <View className="w-[1px] h-10 bg-zinc-100" />
            <View>
              <Text className="text-2xl font-light text-zinc-900">84</Text>
              <Text className="text-[10px] text-zinc-400 font-bold uppercase">Concepts</Text>
            </View>
          </View>
          <TouchableOpacity className="w-14 h-14 rounded-full bg-zinc-900 items-center justify-center shadow-lg shadow-black/20">
            <Ionicons name="add" size={32} color="white" />
          </TouchableOpacity>
        </View>
        
        <View className="pt-6 border-t border-zinc-50 flex-row items-center justify-between">
          <View className="flex-row -space-x-2">
            {[0, 1, 2].map(i => <View key={i} className="w-8 h-8 rounded-full border-2 border-white bg-zinc-100" />)}
          </View>
          <Text className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">View Portfolio</Text>
        </View>
      </View>
    </View>
  );
};

export default ArchitectProfileCard;`;

// Card 20: Cyberpunk Biometric Scan Card
const BiometricScanCard = () => {
  const [scanning, setScanning] = useState(false);
  return (
    <div className="w-full max-w-sm break-inside-avoid mb-8 group">
      <div className="bg-black rounded-3xl p-8 border border-emerald-500/30 overflow-hidden relative shadow-[0_0_50px_rgba(16,185,129,0.1)]">
        {/* Scan Grid Overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'linear-gradient(#10b981 1px, transparent 1px), linear-gradient(90deg, #10b981 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }} />

        <div className="relative">
          <div className="flex justify-between items-center mb-8">
            <div>
              <p className="text-emerald-500 text-[10px] font-mono tracking-[0.3em] uppercase">Security Status</p>
              <h4 className="text-white text-lg font-bold">SYSTEM ACTIVE</h4>
            </div>

          </div>

          <div className="relative mb-8 group-hover:scale-105 transition-transform duration-500">
            <div className="w-32 h-32 mx-auto rounded-full border-2 border-emerald-500/20 flex items-center justify-center relative overflow-hidden">
              <Fingerprint className={`w-16 h-16 transition-all duration-500 ${scanning ? 'text-emerald-400 scale-110' : 'text-emerald-500/40'}`} />
              {scanning && (
                <div className="absolute inset-0 bg-emerald-500/10 animate-[scan_2s_ease-in-out_infinite]" />
              )}
            </div>
            {/* Scanning Bar */}
            {scanning && (
              <div className="absolute left-1/2 -translate-x-1/2 w-40 h-px bg-emerald-400 shadow-[0_0_15px_#10b981] animate-[scanBar_2s_ease-in-out_infinite]" />
            )}
          </div>

          <div className="space-y-4">
            <div className="flex justify-between text-[10px] font-mono">
              <span className="text-zinc-500">BIOMETRIC DATA</span>
              <span className="text-emerald-400">98.4% MATCH</span>
            </div>
            <div className="h-1 bg-zinc-900 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 w-[98%] shadow-[0_0_10px_#10b981]" />
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); setScanning(!scanning); }}
              className="w-full py-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono tracking-widest uppercase hover:bg-emerald-500 hover:text-black transition-all rounded-xl"
            >
              {scanning ? 'Abort Scan' : 'Initialize Scan'}
            </button>
          </div>
        </div>

        <style dangerouslySetInnerHTML={{
          __html: `
                    @keyframes scanBar {
                        0%, 100% { top: 0% }
                        50% { top: 100% }
                    }
                `}} />
      </div>
    </div>

  );
};
const BiometricScanCardCode = `import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const BiometricScanCard = () => {
  const [scanning, setScanning] = useState(false);
  const scanAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (scanning) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanAnim, { toValue: 1, duration: 2000, useNativeDriver: false }),
          Animated.timing(scanAnim, { toValue: 0, duration: 2000, useNativeDriver: false })
        ])
      ).start();
    } else {
      scanAnim.setValue(0);
    }
  }, [scanning]);

  return (
    <View className="bg-black rounded-3xl p-8 border border-emerald-500/30">
      <View className="flex-row justify-between items-center mb-8">
        <View>
          <Text className="text-emerald-500 text-[10px] font-mono tracking-[4px] uppercase">Security Status</Text>
          <Text className="text-white text-lg font-bold">SYSTEM ACTIVE</Text>
        </View>
        <View className={\`w-3 h-3 rounded-full bg-emerald-500 \${scanning ? 'opacity-100' : 'opacity-40'}\`} />
      </View>
      
      <View className="mb-8 items-center justify-center relative h-32">
        <View className="w-32 h-32 rounded-full border-2 border-emerald-500/20 items-center justify-center">
          <Ionicons name="finger-print" size={64} color={scanning ? '#34d399' : 'rgba(52, 211, 153, 0.2)'} />
        </View>
        {scanning && (
          <Animated.View 
            style={{ 
              position: 'absolute',
              left: -20,
              right: -20,
              height: 1,
              backgroundColor: '#34d399',
              top: scanAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
              shadowColor: '#10b981',
              shadowOpacity: 0.8,
              shadowRadius: 10,
              elevation: 5
            }} 
          />
        )}
      </View>
      
      <View className="gap-4">
        <View className="flex-row justify-between">
          <Text className="text-zinc-500 text-[10px] font-mono">BIOMETRIC DATA</Text>
          <Text className="text-emerald-400 text-[10px] font-mono">98.4% MATCH</Text>
        </View>
        <View className="h-1 bg-zinc-900 rounded-full overflow-hidden">
          <View className="h-full bg-emerald-500 w-[98%]" />
        </View>
        <TouchableOpacity 
          onPress={() => setScanning(!scanning)}
          className="w-full py-3 bg-emerald-500/10 border border-emerald-500/20 items-center rounded-xl"
        >
          <Text className="text-emerald-400 text-[10px] font-mono uppercase tracking-widest font-bold">
            {scanning ? 'Abort Scan' : 'Initialize Scan'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default BiometricScanCard;`;

export const cardComponents = [
  { name: 'ModularSynthCard', component: <ModularSynthCard />, code: ModularSynthCardCode },
  { name: 'NeomorphicControlCard', component: <NeomorphicControlCard />, code: NeomorphicControlCardCode },
  { name: 'BrutalistProductCard', component: <BrutalistProductCard />, code: BrutalistProductCardCode },
  { name: 'MetricDashboardCard', component: <MetricDashboardCard />, code: MetricDashboardCardCode },
  { name: 'BentoGridCard', component: <BentoGridCard />, code: BentoGridCardCode },
  { name: 'SwissStatsCard', component: <SwissStatsCard />, code: SwissStatsCardCode },
  { name: 'KineticTypographyCard', component: <KineticTypographyCard />, code: KineticTypographyCardCode },
  { name: 'MembershipCard', component: <MembershipCard />, code: MembershipCardCode },
  { name: 'EventTicketCard', component: <EventTicketCard />, code: EventTicketCardCode },
  { name: 'WeatherDashboardCard', component: <WeatherDashboardCard />, code: WeatherDashboardCardCode },
  { name: 'PodcastPlayerCard', component: <PodcastPlayerCard />, code: PodcastPlayerCardCode },
  { name: 'VinylPlayerCard', component: <VinylPlayerCard />, code: VinylPlayerCardCode },
  { name: 'GradientMeshCard', component: <GradientMeshCard />, code: GradientMeshCardCode },
  { name: 'LayeredStackCard', component: <LayeredStackCard />, code: LayeredStackCardCode },
  { name: 'ReceiptCard', component: <ReceiptCard />, code: ReceiptCardCode },
  { name: 'SplitCompareCard', component: <SplitCompareCard />, code: SplitCompareCardCode },
  { name: 'FilmStripCard', component: <FilmStripCard />, code: FilmStripCardCode },
  { name: 'GlassWalletCard', component: <GlassWalletCard />, code: GlassWalletCardCode },
  { name: 'ArchitectProfileCard', component: <ArchitectProfileCard />, code: ArchitectProfileCardCode },
  { name: 'BiometricScanCard', component: <BiometricScanCard />, code: BiometricScanCardCode },
];

// =====================================================
// BUTTONS
// =====================================================

export const buttonGroups = [
  // Row 1: Industrial & Terminal
  [
    {
      title: "Industrial / Terminal",
      buttons: [
        { label: "EXECUTE", color: "bg-orange-500 text-black font-mono font-bold text-xs tracking-widest rounded-[2px] uppercase hover:bg-orange-400 transition-all" },
        { label: "SYNC", color: "bg-zinc-900 text-green-400 font-mono text-xs tracking-widest rounded-[2px] border border-green-900 hover:border-green-500 transition-all" },
        { label: "STATUS", color: "bg-black text-white font-mono text-xs tracking-widest rounded-none border-l-4 border-cyan-500" },
        { label: "◼ STOP", color: "bg-red-600 text-white font-bold rounded-[2px] tracking-wider hover:bg-red-500 transition-all" },
        { label: "▶ RUN", color: "bg-green-600 text-white font-bold rounded-[2px] tracking-wider hover:bg-green-500 transition-all" },
        { label: "CONFIG", color: "bg-zinc-800 text-zinc-300 font-mono text-xs tracking-widest rounded-[2px] hover:bg-zinc-700 transition-all" },
        { label: "▶▶ FAST", color: "bg-cyan-600 text-white font-bold rounded-[2px] tracking-wider hover:bg-cyan-500 transition-all" },
        { label: "PAUSE", color: "bg-amber-500 text-black font-mono font-bold text-xs tracking-widest rounded-[2px]" },
        { label: "LOG", color: "bg-zinc-950 text-green-300 font-mono text-xs tracking-widest rounded-[2px] border border-green-800" },
      ],
    },
    {
      title: "Terminal Extended",
      buttons: [
        { label: "RESET", color: "border-2 border-orange-500 text-orange-500 font-mono text-xs tracking-widest rounded-[2px] bg-transparent hover:bg-orange-500 hover:text-black transition-all" },
        { label: "MODE: AUTO", color: "bg-blue-900 text-blue-300 font-mono text-xs tracking-wider rounded-[2px] hover:bg-blue-800 transition-all" },
        { label: "DEPLOY", color: "bg-gradient-to-r from-green-600 to-emerald-600 text-white font-mono text-xs tracking-widest rounded-[2px] shadow-lg shadow-green-500/30" },
        { label: "DEBUG", color: "bg-yellow-500 text-black font-mono font-bold text-xs tracking-widest rounded-[2px]" },
        { label: "CONSOLE", color: "bg-zinc-950 text-zinc-400 font-mono text-xs tracking-widest rounded-[2px] border border-zinc-700 hover:text-white transition-all" },
        { label: "⚙", color: "bg-zinc-700 text-white rounded-[2px] text-lg hover:bg-zinc-600 transition-all flex items-center justify-center" },
        { label: "BUILD", color: "bg-gradient-to-r from-violet-600 to-purple-600 text-white font-mono text-xs tracking-widest rounded-[2px] shadow-lg" },
        { label: "TEST", color: "bg-teal-600 text-white font-mono font-bold text-xs tracking-widest rounded-[2px] hover:bg-teal-500 transition-all" },
        { label: "COMMIT", color: "bg-zinc-800 text-emerald-400 font-mono text-xs tracking-widest rounded-[2px] border border-emerald-800 hover:border-emerald-500 transition-all" },
      ],
    },
  ],
  // Row 2: Icon Buttons & Auth
  [
    {
      title: "Icon Buttons",
      buttons: [
        { label: "→", color: "border-2 border-black text-black bg-transparent rounded-full hover:bg-black hover:text-white transition-all flex items-center justify-center" },
        { label: "←", color: "border-2 border-black text-black bg-transparent rounded-full hover:bg-black hover:text-white transition-all flex items-center justify-center" },
        { label: "+", color: "bg-gradient-to-r from-violet-600 to-pink-600 text-white rounded-full shadow-lg text-xl flex items-center justify-center" },
        { label: "✓", color: "bg-green-500 text-white rounded-full shadow-lg flex items-center justify-center" },
        { label: "✕", color: "bg-red-500 text-white rounded-full shadow-lg flex items-center justify-center" },
        { label: "⋯", color: "bg-zinc-100 text-zinc-700 rounded-full hover:bg-zinc-200 transition-all flex items-center justify-center" },
        { label: "↑", color: "bg-zinc-900 text-white rounded-full shadow-lg flex items-center justify-center" },
        { label: "↓", color: "bg-zinc-900 text-white rounded-full shadow-lg flex items-center justify-center" },
        { label: "♡", color: "border-2 border-red-400 text-red-500 bg-transparent rounded-full hover:bg-red-500 hover:text-white transition-all flex items-center justify-center" },
      ],
    },
    {
      title: "Auth Buttons",
      layout: "auth",
      authButtons: [
        { label: "Sign in with Google", icon: "google", color: "bg-white text-zinc-700 border border-zinc-300 rounded-lg shadow-sm hover:shadow-md hover:bg-zinc-50 transition-all" },
        { label: "Continue with Apple", icon: "apple", color: "bg-black text-white rounded-lg hover:bg-zinc-800 transition-all" },
        { label: "Continue with Facebook", icon: "facebook", color: "bg-[#1877F2] text-white rounded-lg hover:bg-[#166FE5] transition-all" },
      ],
    },
  ],
  // Row 3: Ghost & Outlined
  [
    {
      title: "Ghost & Text Buttons",
      buttons: [
        { label: "See more →", color: "text-zinc-600 hover:text-black transition-all bg-transparent" },
        { label: "Skip", color: "text-zinc-400 hover:text-zinc-600 transition-all bg-transparent" },
        { label: "Learn more", color: "text-blue-600 hover:text-blue-800 transition-all bg-transparent underline underline-offset-4" },
        { label: "View all", color: "text-violet-600 hover:text-violet-800 transition-all bg-transparent font-medium" },
        { label: "Dismiss", color: "text-zinc-500 hover:text-zinc-700 transition-all bg-transparent hover:bg-zinc-100 rounded-md" },
        { label: "Details", color: "text-zinc-700 bg-transparent hover:bg-zinc-100 rounded-lg transition-all" },
        { label: "Back ←", color: "text-zinc-500 hover:text-black transition-all bg-transparent" },
        { label: "Not now", color: "text-zinc-400 hover:text-zinc-500 transition-all bg-transparent text-sm" },
        { label: "Read article", color: "text-emerald-600 hover:text-emerald-800 transition-all bg-transparent underline underline-offset-4" },
      ],
    },
    {
      title: "Outlined Buttons",
      buttons: [
        { label: "Explore", color: "border-2 border-zinc-900 text-zinc-900 bg-transparent rounded-lg hover:bg-zinc-900 hover:text-white transition-all" },
        { label: "Add", color: "border border-zinc-300 text-zinc-700 bg-transparent rounded-md hover:bg-zinc-100 transition-all" },
        { label: "Delete", color: "border border-red-500 text-red-500 bg-transparent rounded-md hover:bg-red-500 hover:text-white transition-all" },
        { label: "Confirm", color: "border border-green-500 text-green-600 bg-transparent rounded-md hover:bg-green-500 hover:text-white transition-all" },
        { label: "Cancel", color: "border border-zinc-300 text-zinc-500 bg-transparent rounded-md hover:bg-zinc-100 transition-all" },
        { label: "Edit", color: "border border-blue-400 text-blue-600 bg-transparent rounded-md hover:bg-blue-500 hover:text-white transition-all" },
        { label: "Preview", color: "border-2 border-violet-500 text-violet-600 bg-transparent rounded-lg hover:bg-violet-500 hover:text-white transition-all" },
        { label: "Duplicate", color: "border border-amber-500 text-amber-600 bg-transparent rounded-md hover:bg-amber-500 hover:text-white transition-all" },
        { label: "Archive", color: "border border-zinc-400 text-zinc-600 bg-transparent rounded-md hover:bg-zinc-800 hover:text-white transition-all" },
      ],
    },
  ],
  // Row 4: Primary & Secondary Actions
  [
    {
      title: "Primary Actions",
      buttons: [
        { label: "Get Started", color: "bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl shadow-lg shadow-violet-500/30 hover:shadow-xl hover:shadow-violet-500/40 hover:-translate-y-0.5 transition-all" },
        { label: "Subscribe", color: "bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-lg shadow-lg shadow-orange-500/30 hover:shadow-xl hover:shadow-orange-500/40 transition-all" },
        { label: "Buy Now", color: "bg-black text-white rounded-lg border-2 border-black hover:bg-white hover:text-black transition-all" },
        { label: "Join Free", color: "bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-full shadow-lg hover:-translate-y-0.5 transition-all" },
        { label: "Download", color: "bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl shadow-lg shadow-blue-500/30" },
        { label: "Continue", color: "bg-zinc-900 text-white rounded-lg hover:bg-black transition-all" },
        { label: "Sign Up Now", color: "bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl shadow-lg shadow-pink-500/30 hover:shadow-xl transition-all" },
        { label: "Upgrade Pro", color: "bg-gradient-to-r from-amber-400 to-orange-500 text-black font-bold rounded-lg hover:from-amber-300 hover:to-orange-400 transition-all" },
        { label: "Start Trial", color: "bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-full shadow-lg hover:-translate-y-0.5 transition-all" },
      ],
    },
    {
      title: "Secondary Actions",
      buttons: [
        { label: "Learn More", color: "bg-zinc-100 text-zinc-900 rounded-lg hover:bg-zinc-200 transition-all" },
        { label: "View Demo", color: "bg-white text-black border-2 border-zinc-200 rounded-lg shadow-sm hover:border-black transition-all" },
        { label: "Contact Us", color: "bg-zinc-50 text-zinc-700 rounded-xl border border-zinc-200 hover:bg-zinc-100 transition-all" },
        { label: "Browse All", color: "bg-gradient-to-r from-zinc-100 to-zinc-200 text-zinc-800 rounded-lg hover:from-zinc-200 hover:to-zinc-300 transition-all" },
        { label: "Schedule", color: "bg-white text-zinc-900 rounded-full border border-zinc-300 shadow-sm hover:shadow-md transition-all" },
        { label: "Read More", color: "bg-zinc-800 text-zinc-100 rounded-lg hover:bg-zinc-700 transition-all" },
        { label: "View Docs", color: "bg-slate-100 text-slate-700 rounded-lg border border-slate-200 hover:bg-slate-200 transition-all" },
        { label: "Watch Video", color: "bg-white text-zinc-800 rounded-xl border-2 border-zinc-100 shadow-sm hover:shadow-lg transition-all" },
        { label: "Get Quote", color: "bg-zinc-900 text-white rounded-lg hover:bg-zinc-700 transition-all" },
      ],
    },
  ],
  // Row 5: Luxury & VIP
  [
    {
      title: "Luxury & Premium",
      buttons: [
        { label: "Explore Collection", color: "bg-gradient-to-r from-amber-200 via-amber-100 to-amber-200 text-amber-900 font-medium rounded-full shadow-lg hover:shadow-xl transition-all" },
        { label: "Book Now", color: "bg-black text-white rounded-none border border-white hover:bg-white hover:text-black hover:border-black transition-all" },
        { label: "Discover", color: "bg-transparent text-black border-b-2 border-black pb-1 rounded-none hover:border-amber-500 hover:text-amber-600 transition-all" },
        { label: "Reserve", color: "bg-gradient-to-r from-stone-800 to-stone-900 text-stone-100 rounded-lg hover:from-stone-700 hover:to-stone-800 transition-all" },
        { label: "Concierge", color: "bg-gradient-to-r from-zinc-800 via-zinc-700 to-zinc-800 text-white rounded-lg border border-zinc-600" },
        { label: "View Suites", color: "bg-white text-zinc-900 rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all" },
        { label: "Private Tour", color: "bg-gradient-to-r from-rose-100 via-pink-100 to-rose-100 text-rose-800 font-medium rounded-full shadow-md" },
        { label: "Inquire", color: "bg-white text-zinc-800 rounded-none border-2 border-zinc-900 hover:bg-zinc-900 hover:text-white transition-all" },
        { label: "Schedule Visit", color: "bg-gradient-to-r from-zinc-200 to-zinc-300 text-zinc-800 rounded-lg shadow-sm hover:shadow-md transition-all" },
      ],
    },
    {
      title: "VIP & Exclusive",
      buttons: [
        { label: "Members Only", color: "bg-zinc-900 text-amber-400 font-medium rounded-full border border-amber-400/30 hover:border-amber-400 transition-all" },
        { label: "Elite", color: "bg-gradient-to-r from-yellow-600 via-yellow-500 to-yellow-600 text-black font-bold rounded-lg shadow-lg shadow-yellow-500/30" },
        { label: "VIP Access", color: "bg-black text-amber-400 font-bold uppercase tracking-widest rounded-full text-xs hover:text-amber-300 transition-all" },
        { label: "Exclusive", color: "border-2 border-amber-500 text-amber-600 bg-amber-50 rounded-full hover:bg-amber-100 transition-all" },
        { label: "Private", color: "bg-gradient-to-r from-violet-900 to-purple-900 text-violet-200 rounded-lg border border-violet-700" },
        { label: "Platinum", color: "bg-gradient-to-r from-zinc-300 via-zinc-100 to-zinc-300 text-zinc-800 font-bold rounded-lg shadow-lg" },
        { label: "Diamond", color: "bg-gradient-to-r from-cyan-100 via-white to-cyan-100 text-cyan-900 font-bold rounded-lg shadow-lg border border-cyan-200" },
        { label: "Black Card", color: "bg-black text-white font-bold rounded-none shadow-xl border border-zinc-700" },
        { label: "First Class", color: "bg-gradient-to-r from-amber-600 to-yellow-500 text-black font-bold rounded-lg shadow-lg shadow-amber-500/40" },
      ],
    },
  ],
];

export const ButtonComponentCode = `import React from 'react';
const Button = ({ label, color }) => (
  <button className={\`\${color} py-2 px-4 font-medium shadow-sm hover:shadow-md transition-all\`}>
    {label}
  </button>
);
export default Button;`;

// =====================================================
// TAB BARS - Premium Design Collection
// =====================================================

// Tab Bar 1: TE Knobs TabBar - Teenage Engineering Inspired with Rotary Selector
const TEKnobsTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = [
    { icon: Home, label: 'HOME', code: '01' },
    { icon: Compass, label: 'EXPLORE', code: '02' },
    { icon: Heart, label: 'SAVED', code: '03' },
    { icon: User, label: 'PROFILE', code: '04' },
  ];
  return (
    <div className="w-full">
      <div className="bg-[#0a0a0a] border-t-2 border-orange-500 pt-1 pb-5 font-mono">
        {/* Status bar */}
        <div className="flex justify-between items-center px-4 py-1 border-b border-zinc-800 mb-2">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
            <span className="text-[8px] text-zinc-600 tracking-[0.3em]">TE-NAV-400</span>
          </div>
          <span className="text-[8px] text-orange-500 tracking-widest">ACTIVE:{String(active + 1).padStart(2, '0')}</span>
        </div>
        {/* Tabs */}
        <div className="flex">
          {tabs.map((tab, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); setActive(i); }}
              className={`flex-1 flex flex-col items-center gap-1 py-2 transition-all duration-150 relative ${active === i ? '' : 'opacity-60 hover:opacity-80'}`}
            >
              {/* Knob indicator */}
              <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${active === i ? 'border-orange-500 bg-zinc-900' : 'border-zinc-700 bg-zinc-900'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${active === i ? 'bg-orange-500' : 'bg-zinc-800'}`}>
                  <tab.icon className={`w-3 h-3 ${active === i ? 'text-black' : 'text-zinc-500'}`} />
                </div>
                {/* Knob notch */}
                <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-2 rounded-full transition-colors ${active === i ? 'bg-orange-500' : 'bg-zinc-700'}`} />
              </div>
              <span className={`text-[8px] tracking-[0.2em] ${active === i ? 'text-orange-500 font-bold' : 'text-zinc-600'}`}>{tab.label}</span>
              <span className={`text-[7px] ${active === i ? 'text-zinc-400' : 'text-zinc-700'}`}>[{tab.code}]</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
const TEKnobsTabBarCode = `import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const TEKnobsTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = [
    { icon: 'home', label: 'HOME', code: '01' },
    { icon: 'compass', label: 'EXPLORE', code: '02' },
    { icon: 'heart', label: 'SAVED', code: '03' },
    { icon: 'person', label: 'PROFILE', code: '04' },
  ];

  return (
    <View className="bg-[#0a0a0a] border-t-2 border-orange-500 pt-1 pb-5">
      <View className="flex-row justify-between px-4 py-1 border-b border-zinc-800 mb-2">
        <View className="flex-row items-center gap-2">
          <View className="w-2 h-2 rounded-full bg-orange-500" />
          <Text className="text-[8px] text-zinc-600 tracking-widest">TE-NAV-400</Text>
        </View>
        <Text className="text-[8px] text-orange-500 tracking-widest">ACTIVE:{String(active + 1).padStart(2, '0')}</Text>
      </View>
      <View className="flex-row">
        {tabs.map((tab, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => setActive(i)}
            className={\`flex-1 items-center gap-1 py-2 \${active !== i ? 'opacity-60' : ''}\`}
          >
            <View className={\`w-10 h-10 rounded-full border-2 items-center justify-center \${active === i ? 'border-orange-500' : 'border-zinc-700'}\`}>
              <View className={\`w-6 h-6 rounded-full items-center justify-center \${active === i ? 'bg-orange-500' : 'bg-zinc-800'}\`}>
                <Ionicons name={tab.icon} size={12} color={active === i ? '#000' : '#71717a'} />
              </View>
            </View>
            <Text className={\`text-[8px] tracking-widest \${active === i ? 'text-orange-500 font-bold' : 'text-zinc-600'}\`}>{tab.label}</Text>
            <Text className={\`text-[7px] \${active === i ? 'text-zinc-400' : 'text-zinc-700'}\`}>[{tab.code}]</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default TEKnobsTabBar;`;

// Tab Bar 2: Neon Glow Cyberpunk Tab Bar
const NeonGlowTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = [
    { icon: Grid, label: 'GRID', color: 'cyan' },
    { icon: Zap, label: 'POWER', color: 'fuchsia' },
    { icon: Activity, label: 'PULSE', color: 'lime' },
    { icon: Radio, label: 'SYNC', color: 'orange' },
  ];
  const colorMap = {
    cyan: { bg: 'from-cyan-500 to-cyan-400', glow: 'shadow-cyan-500/50', text: 'text-cyan-400', border: 'border-cyan-500/50' },
    fuchsia: { bg: 'from-fuchsia-500 to-fuchsia-400', glow: 'shadow-fuchsia-500/50', text: 'text-fuchsia-400', border: 'border-fuchsia-500/50' },
    lime: { bg: 'from-lime-500 to-lime-400', glow: 'shadow-lime-500/50', text: 'text-lime-400', border: 'border-lime-500/50' },
    orange: { bg: 'from-orange-500 to-orange-400', glow: 'shadow-orange-500/50', text: 'text-orange-400', border: 'border-orange-500/50' },
  };
  return (
    <div className="w-full">
      <div className="bg-black border-t border-zinc-800 rounded-none p-0 pt-1 pb-5 flex gap-1 font-mono relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px] pointer-events-none opacity-20" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
        {tabs.map((tab, i) => {
          const colors = colorMap[tab.color];
          return (
            <button key={i} onClick={(e) => { e.stopPropagation(); setActive(i); }} className={`flex-1 py-3 flex flex-col items-center gap-1 transition-all duration-200 relative ${active === i ? `bg-gradient-to-b ${colors.bg} shadow-lg ${colors.glow}` : 'hover:bg-zinc-900'}`}>
              <tab.icon className={`w-5 h-5 ${active === i ? 'text-black' : colors.text}`} />
              <span className={`text-[9px] tracking-[0.2em] ${active === i ? 'text-black font-bold' : colors.text}`}>{tab.label}</span>
              {active === i && <div className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-gradient-to-r ${colors.bg} blur-sm`} />}
            </button>
          );
        })}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-fuchsia-500/50 to-transparent" />
      </div>
    </div>
  );
};
const NeonGlowTabBarCode = `import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const NeonGlowTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = [
    { icon: 'grid', label: 'GRID', colors: ['#06b6d4', '#22d3ee'] },
    { icon: 'flash', label: 'POWER', colors: ['#d946ef', '#f0abfc'] },
    { icon: 'pulse', label: 'PULSE', colors: ['#84cc16', '#a3e635'] },
    { icon: 'radio', label: 'SYNC', colors: ['#f97316', '#fb923c'] },
  ];

  return (
    <View className="bg-black border border-zinc-800 flex-row p-1 gap-1">
      {tabs.map((tab, i) => (
        <TouchableOpacity
          key={i}
          onPress={() => setActive(i)}
          className="flex-1 py-3 items-center gap-1"
        >
          {active === i ? (
            <LinearGradient colors={tab.colors} className="absolute inset-0" />
          ) : null}
          <Ionicons 
            name={tab.icon} 
            size={20} 
            color={active === i ? '#000' : tab.colors[0]} 
          />
          <Text className={\`text-[9px] tracking-widest \${active === i ? 'text-black font-bold' : ''}\`} style={{ color: active === i ? '#000' : tab.colors[0] }}>
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default NeonGlowTabBar;`;

// Tab Bar 3: Animated Pill Indicator Tab Bar
const PillIndicatorTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = ['For You', 'Trending', 'Following', 'Live'];
  return (
    <div className="w-full bg-zinc-50 pt-2 pb-5 border-t border-zinc-200">
      <div className="relative bg-zinc-200 rounded-full p-1.5 flex max-w-full mx-4">
        <div
          className="absolute top-1.5 bottom-1.5 bg-black rounded-full transition-all duration-300 ease-out shadow-lg"
          style={{
            width: `calc(${100 / tabs.length}% - 6px)`,
            left: `calc(${(100 / tabs.length) * active}% + 3px)`,
          }}
        />
        {tabs.map((tab, i) => (
          <button key={i} onClick={(e) => { e.stopPropagation(); setActive(i); }} className={`flex-1 py-2.5 text-sm font-medium rounded-full transition-colors duration-300 relative z-10 ${active === i ? 'text-white' : 'text-zinc-500 hover:text-zinc-700'}`}>
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
};
const PillIndicatorTabBarCode = `import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';

const PillIndicatorTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = ['For You', 'Trending', 'Following', 'Live'];
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(animatedValue, {
      toValue: active,
      useNativeDriver: false,
      tension: 68,
      friction: 10,
    }).start();
  }, [active]);

  const tabWidth = 100 / tabs.length;
  const translateX = animatedValue.interpolate({
    inputRange: tabs.map((_, i) => i),
    outputRange: tabs.map((_, i) => \`\${tabWidth * i}%\`),
  });

  return (
    <View className="bg-zinc-100 rounded-full p-1.5 flex-row relative">
      <Animated.View 
        className="absolute top-1.5 bottom-1.5 bg-black rounded-full"
        style={{ width: \`\${tabWidth - 2}%\`, left: translateX }}
      />
      {tabs.map((tab, i) => (
        <TouchableOpacity
          key={i}
          onPress={() => setActive(i)}
          className="flex-1 py-2.5 items-center z-10"
        >
          <Text className={\`text-sm font-medium \${active === i ? 'text-white' : 'text-zinc-500'}\`}>
            {tab}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default PillIndicatorTabBar;`;

// Tab Bar 4: Brutalist TE-Style Tab Bar
const BrutalistTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = [
    { icon: Layers, label: 'STACK' },
    { icon: Terminal, label: 'TERM' },
    { icon: Cpu, label: 'PROC' },
    { icon: Code, label: 'CODE' },
  ];
  return (
    <div className="w-full">
      <div className="bg-[#0a0a0a] border-t-2 border-zinc-800 p-0 pb-5 flex font-mono">
        {tabs.map((tab, i) => (
          <button key={i} onClick={(e) => { e.stopPropagation(); setActive(i); }} className={`flex-1 py-4 flex flex-col items-center gap-2 transition-all duration-100 border-r-2 last:border-r-0 ${active === i ? 'bg-orange-500 border-orange-500' : 'border-zinc-800 hover:bg-zinc-900'}`}>
            <tab.icon className={`w-5 h-5 ${active === i ? 'text-black' : 'text-zinc-500'}`} />
            <span className={`text-[10px] tracking-[0.3em] ${active === i ? 'text-black font-bold' : 'text-zinc-600'}`}>{tab.label}</span>
            {active === i && (
              <div className="absolute top-0 left-0 right-0 flex justify-center">
                <div className="w-2 h-2 bg-black rotate-45 -translate-y-1" />
              </div>
            )}
          </button>
        ))}
      </div>
      <div className="h-1 bg-gradient-to-r from-orange-500 via-orange-400 to-orange-500" />
    </div>
  );
};
const BrutalistTabBarCode = `import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const BrutalistTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = [
    { icon: 'layers', label: 'STACK' },
    { icon: 'terminal', label: 'TERM' },
    { icon: 'hardware-chip', label: 'PROC' },
    { icon: 'code-slash', label: 'CODE' },
  ];

  return (
    <View>
      <View className="bg-[#0a0a0a] border-2 border-zinc-800 flex-row">
        {tabs.map((tab, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => setActive(i)}
            className={\`flex-1 py-4 items-center gap-2 border-r-2 \${i === tabs.length - 1 ? 'border-r-0' : ''} \${active === i ? 'bg-orange-500 border-orange-500' : 'border-zinc-800'}\`}
          >
            <Ionicons name={tab.icon} size={20} color={active === i ? '#000' : '#71717a'} />
            <Text className={\`text-[10px] tracking-widest \${active === i ? 'text-black font-bold' : 'text-zinc-600'}\`}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <View className="h-1 bg-orange-500" />
    </View>
  );
};

export default BrutalistTabBar;`;

// Tab Bar 5: macOS Dock Style Tab Bar
const DockTabBar = () => {
  const [active, setActive] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const tabs = [
    { icon: Home, color: 'from-blue-500 to-blue-600' },
    { icon: MessageCircle, color: 'from-green-500 to-green-600' },
    { icon: Camera, color: 'from-purple-500 to-purple-600' },
    { icon: Music, color: 'from-pink-500 to-pink-600' },
    { icon: Settings, color: 'from-zinc-500 to-zinc-600' },
  ];
  const getScale = (index) => {
    if (hoveredIndex === null) return 1;
    const distance = Math.abs(hoveredIndex - index);
    if (distance === 0) return 1.4;
    if (distance === 1) return 1.15;
    return 1;
  };
  return (
    <div className="w-full flex justify-center pb-5 pt-2">
      <div className="inline-flex items-end gap-2 px-4 py-3 bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl shadow-black/10 border border-white/50">
        {tabs.map((tab, i) => (
          <button
            key={i}
            onClick={(e) => { e.stopPropagation(); setActive(i); }}
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            className="flex flex-col items-center gap-1 transition-all duration-200 ease-out"
            style={{ transform: `scale(${getScale(i)})`, transformOrigin: 'bottom center' }}
          >
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tab.color} flex items-center justify-center shadow-lg transition-shadow duration-200 ${active === i ? 'shadow-xl' : ''}`}>
              <tab.icon className="w-6 h-6 text-white" />
            </div>
            {active === i && <div className="w-1 h-1 rounded-full bg-zinc-400" />}
          </button>
        ))}
      </div>
    </div>
  );
};
const DockTabBarCode = `import React, { useState } from 'react';
import { View, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

const DockTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = [
    { icon: 'home', colors: ['#3b82f6', '#2563eb'] },
    { icon: 'chatbubble', colors: ['#22c55e', '#16a34a'] },
    { icon: 'camera', colors: ['#a855f7', '#9333ea'] },
    { icon: 'musical-notes', colors: ['#ec4899', '#db2777'] },
    { icon: 'settings', colors: ['#71717a', '#52525b'] },
  ];

  return (
    <BlurView intensity={80} tint="light" className="rounded-2xl overflow-hidden">
      <View className="flex-row items-end gap-2 px-4 py-3">
        {tabs.map((tab, i) => (
          <TouchableOpacity key={i} onPress={() => setActive(i)} className="items-center gap-1">
            <LinearGradient 
              colors={tab.colors} 
              className="w-12 h-12 rounded-xl items-center justify-center shadow-lg"
            >
              <Ionicons name={tab.icon} size={24} color="white" />
            </LinearGradient>
            {active === i && <View className="w-1 h-1 rounded-full bg-zinc-400" />}
          </TouchableOpacity>
        ))}
      </View>
    </BlurView>
  );
};

export default DockTabBar;`;

// Tab Bar 6: Elegant Underline Tab Bar
const UnderlineTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = ['Overview', 'Analytics', 'Reports', 'Settings'];
  return (
    <div className="w-full bg-white pb-5 pt-2 border-t border-zinc-100">
      <div className="relative flex">
        <div
          className="absolute bottom-0 h-0.5 bg-black transition-all duration-300 ease-out"
          style={{
            width: `${100 / tabs.length}%`,
            left: `${(100 / tabs.length) * active}%`,
          }}
        />
        {tabs.map((tab, i) => (
          <button key={i} onClick={(e) => { e.stopPropagation(); setActive(i); }} className={`flex-1 py-4 text-sm font-medium transition-colors duration-200 ${active === i ? 'text-black' : 'text-zinc-400 hover:text-zinc-600'}`}>
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
};
const UnderlineTabBarCode = `import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';

const UnderlineTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = ['Overview', 'Analytics', 'Reports', 'Settings'];
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(animatedValue, {
      toValue: active,
      useNativeDriver: false,
      tension: 68,
      friction: 10,
    }).start();
  }, [active]);

  return (
    <View className="border-b border-zinc-200 flex-row relative">
      <Animated.View 
        className="absolute bottom-0 h-0.5 bg-black"
        style={{ 
          width: \`\${100 / tabs.length}%\`,
          left: animatedValue.interpolate({
            inputRange: tabs.map((_, i) => i),
            outputRange: tabs.map((_, i) => \`\${(100 / tabs.length) * i}%\`),
          }),
        }}
      />
      {tabs.map((tab, i) => (
        <TouchableOpacity
          key={i}
          onPress={() => setActive(i)}
          className="flex-1 py-4 items-center"
        >
          <Text className={\`text-sm font-medium \${active === i ? 'text-black' : 'text-zinc-400'}\`}>
            {tab}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default UnderlineTabBar;`;



// Tab Bar 8: 3D Depth Layered Tab Bar
const DepthLayeredTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = [
    { icon: Home, label: 'Home' },
    { icon: Search, label: 'Search' },
    { icon: Bell, label: 'Alerts' },
    { icon: User, label: 'Profile' },
  ];
  return (
    <div className="w-full bg-zinc-50 pb-5 pt-2 px-4 border-t border-zinc-200">
      <div className="relative">
        {/* Shadow layer */}
        <div className="absolute inset-0 translate-y-2 bg-zinc-300 rounded-2xl" />
        {/* Middle layer */}
        <div className="absolute inset-0 translate-y-1 bg-zinc-200 rounded-2xl" />
        {/* Main layer */}
        <div className="relative bg-white rounded-2xl p-2 border border-zinc-100 shadow-sm">
          <div className="flex">
            {tabs.map((tab, i) => (
              <button key={i} onClick={(e) => { e.stopPropagation(); setActive(i); }} className={`flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl transition-all duration-200 ${active === i ? 'bg-black text-white shadow-lg -translate-y-0.5' : 'text-zinc-400 hover:text-zinc-600 hover:bg-zinc-50'}`}>
                <tab.icon className={`w-5 h-5 ${active === i ? 'text-white' : ''}`} />
                <span className="text-[10px] font-medium">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
const DepthLayeredTabBarCode = `import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const DepthLayeredTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = [
    { icon: 'home', label: 'Home' },
    { icon: 'search', label: 'Search' },
    { icon: 'notifications', label: 'Alerts' },
    { icon: 'person', label: 'Profile' },
  ];

  return (
    <View className="relative">
      <View className="absolute inset-0 translate-y-2 bg-zinc-300 rounded-2xl" />
      <View className="absolute inset-0 translate-y-1 bg-zinc-200 rounded-2xl" />
      <View className="relative bg-white rounded-2xl p-2 border border-zinc-100">
        <View className="flex-row">
          {tabs.map((tab, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => setActive(i)}
              className={\`flex-1 items-center py-3 rounded-xl \${active === i ? 'bg-black -translate-y-0.5' : ''}\`}
            >
              <Ionicons name={tab.icon} size={20} color={active === i ? '#fff' : '#a1a1aa'} />
              <Text className={\`text-[10px] font-medium mt-1.5 \${active === i ? 'text-white' : 'text-zinc-400'}\`}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
};

export default DepthLayeredTabBar;`;

// Tab Bar 9: Swiss Minimal Line Tab Bar
const SwissMinimalTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = ['HOME', 'ABOUT', 'WORK', 'CONTACT'];
  return (
    <div className="w-full">
      <div className="flex justify-around items-center px-4 py-4 pb-8 bg-white border-t-2 border-black">
        {tabs.map((tab, i) => (
          <button key={i} onClick={(e) => { e.stopPropagation(); setActive(i); }} className="relative group">
            <span className={`text-xs font-bold tracking-[0.3em] transition-colors duration-200 ${active === i ? 'text-black' : 'text-zinc-300 hover:text-zinc-500'}`}>{tab}</span>
            <div className={`absolute -bottom-2 left-0 h-0.5 bg-black transition-all duration-300 ${active === i ? 'w-full' : 'w-0 group-hover:w-1/2'}`} />
          </button>
        ))}
      </div>
    </div>
  );
};
const SwissMinimalTabBarCode = `import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';

const SwissMinimalTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = ['HOME', 'ABOUT', 'WORK', 'CONTACT'];

  return (
    <View className="flex-row items-center gap-8 px-4 py-6 bg-white border-t-2 border-b-2 border-black">
      {tabs.map((tab, i) => (
        <TouchableOpacity key={i} onPress={() => setActive(i)} className="relative">
          <Text className={\`text-xs font-bold tracking-widest \${active === i ? 'text-black' : 'text-zinc-300'}\`}>
            {tab}
          </Text>
          {active === i && (
            <View className="absolute -bottom-2 left-0 right-0 h-0.5 bg-black" />
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default SwissMinimalTabBar;`;

// Tab Bar 10: Retro Terminal CRT Tab Bar
const RetroTerminalTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = ['> Home', '> Search', '> Explore', '> Profile'];
  return (
    <div className="w-full">
      <div className="bg-[#0d1117] border-t border-green-900/50 p-0 pt-1 pb-5 font-mono relative overflow-hidden">
        {/* CRT scan line effect */}
        <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.3)_50%)] bg-[length:100%_4px] pointer-events-none" />
        {/* Green glow overlay */}
        <div className="absolute inset-0 bg-green-500/5 pointer-events-none" />
        <div className="relative flex">
          {tabs.map((tab, i) => (
            <button key={i} onClick={(e) => { e.stopPropagation(); setActive(i); }} className={`flex-1 py-3 text-xs tracking-wider transition-all duration-100 ${active === i ? 'bg-green-500/20 text-green-400 shadow-[0_0_10px_rgba(34,197,94,0.3)]' : 'text-green-700 hover:text-green-500 hover:bg-green-500/10'}`}>
              <span className={active === i ? 'animate-pulse' : ''}>{tab}</span>
              {active === i && <span className="ml-1 animate-[blink_1s_infinite]">_</span>}
            </button>
          ))}
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-green-500/50 to-transparent" />
      </div>
    </div>
  );
};
const RetroTerminalTabBarCode = `import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';

const RetroTerminalTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = ['> SYS', '> LOG', '> NET', '> CFG'];
  const blinkAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(blinkAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
        Animated.timing(blinkAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <View className="bg-[#0d1117] border border-green-900/50 p-1">
      <View className="flex-row">
        {tabs.map((tab, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => setActive(i)}
            className={\`flex-1 py-3 items-center flex-row justify-center \${active === i ? 'bg-green-500/20' : ''}\`}
          >
            <Text className={\`text-xs tracking-wider font-mono \${active === i ? 'text-green-400' : 'text-green-700'}\`}>
              {tab}
            </Text>
            {active === i && (
              <Animated.Text 
                className="text-green-400 ml-1 font-mono"
                style={{ opacity: blinkAnim }}
              >
                _
              </Animated.Text>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default RetroTerminalTabBar;`;

// Legacy Tab Bars (Keeping for backward compatibility)
const MinimalTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = [
    { icon: Home, label: 'Home' },
    { icon: Search, label: 'Search' },
    { icon: Heart, label: 'Favorites' },
    { icon: User, label: 'Profile' },
  ];
  return (
    <div className="w-full bg-white pb-5 pt-2 border-t border-zinc-100">
      <div className="flex justify-between">
        {tabs.map((tab, i) => (
          <button key={i} onClick={(e) => { e.stopPropagation(); setActive(i); }} className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-xl transition-all ${active === i ? 'text-black bg-zinc-100' : 'text-zinc-400 hover:text-zinc-600'}`}>
            <tab.icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
const MinimalTabBarCode = `import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const MinimalTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = [
    { icon: 'home', label: 'Home' },
    { icon: 'search', label: 'Search' },
    { icon: 'heart', label: 'Favorites' },
    { icon: 'person', label: 'Profile' },
  ];

  return (
    <View className="bg-white rounded-2xl shadow-lg border border-zinc-100 p-2">
      <View className="flex-row justify-between">
        {tabs.map((tab, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => setActive(i)}
            className={\`flex-1 items-center py-3 rounded-xl \${active === i ? 'bg-zinc-100' : ''}\`}
          >
            <Ionicons name={tab.icon} size={20} color={active === i ? '#000' : '#a1a1aa'} />
            <Text className={\`text-[10px] font-medium mt-1 \${active === i ? 'text-black' : 'text-zinc-400'}\`}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default MinimalTabBar;`;

const FloatingTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = [Home, Search, Plus, Heart, User];
  return (
    <div className="w-full flex justify-center pb-5 pt-2 pointer-events-none">
      <div className="p-3 bg-zinc-900 rounded-full shadow-2xl shadow-black/50 inline-flex gap-1 pointer-events-auto">
        {tabs.map((Icon, i) => (
          <button key={i} onClick={(e) => { e.stopPropagation(); setActive(i); }} className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all ${i === 2 ? 'bg-gradient-to-r from-violet-600 to-pink-600 text-white scale-110 shadow-lg shadow-violet-500/30' : active === i ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'}`}>
            <Icon className="w-5 h-5" />
          </button>
        ))}
      </div>
    </div>
  );
};
const FloatingTabBarCode = `import React, {useState} from 'react';
      import {View, TouchableOpacity} from 'react-native';
      import {Ionicons} from '@expo/vector-icons';
      import {LinearGradient} from 'expo-linear-gradient';

const FloatingTabBar = () => {
  const [active, setActive] = useState(0);
      const tabs = ['home', 'search', 'add', 'heart', 'person'];

      return (
      <View className="bg-zinc-900 rounded-full shadow-2xl p-3 flex-row gap-1">
        {tabs.map((icon, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => setActive(i)}
            className={\`w-12 h-12 rounded-full items-center justify-center \${i === 2 ? '' : active === i ? 'bg-white' : ''}\`}
        >
        {i === 2 ? (
          <LinearGradient
            colors={['#7c3aed', '#db2777']}
            className="w-12 h-12 rounded-full items-center justify-center"
            style={{ transform: [{ scale: 1.1 }] }}
          >
            <Ionicons name="add" size={20} color="white" />
          </LinearGradient>
        ) : (
          <Ionicons
            name={icon}
            size={20}
            color={active === i ? '#000' : '#71717a'}
          />
        )}
      </TouchableOpacity>
      ))}
    </View>
  );
};

export default FloatingTabBar; `;

const SegmentedTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = ['All', 'Active', 'Completed'];
  return (
    <div className="w-full bg-white pb-5 pt-2 border-t border-zinc-100 flex justify-center">
      <div className="p-1 bg-zinc-100 rounded-lg inline-flex gap-1">
        {tabs.map((tab, i) => (
          <button key={i} onClick={(e) => { e.stopPropagation(); setActive(i); }} className={`px-6 py-2.5 rounded-md text-sm font-medium transition-all ${active === i ? 'bg-white text-black shadow-sm' : 'text-zinc-500 hover:text-black'}`}>
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
};
const SegmentedTabBarCode = `import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

const SegmentedTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = ['All', 'Active', 'Completed'];

  return (
    <View className="bg-zinc-100 rounded-lg p-1 flex-row gap-1">
      {tabs.map((tab, i) => (
        <TouchableOpacity
          key={i}
          onPress={() => setActive(i)}
          className={\`px-6 py-2.5 rounded-md \${active === i ? 'bg-white shadow-sm' : ''}\`}
        >
      <Text className={\`text-sm font-medium \${active === i ? 'text-black' : 'text-zinc-500'}\`}>
      {tab}
    </Text>
        </TouchableOpacity >
      ))}
    </View >
  );
};

export default SegmentedTabBar; `;

const IndustrialTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = ['SYS', 'DATA', 'NET', 'SEC'];
  return (
    <div className="w-full bg-zinc-950 border-t border-zinc-800 pb-5 pt-1 font-mono flex justify-center gap-1">
      {tabs.map((tab, i) => (
        <button key={i} onClick={(e) => { e.stopPropagation(); setActive(i); }} className={`px-5 py-2.5 text-[11px] tracking-widest transition-all rounded-[2px] ${active === i ? 'bg-orange-500 text-black font-bold' : 'text-zinc-500 hover:text-orange-400'}`}>
          {tab}
        </button>
      ))}
    </div>
  );
};
const IndustrialTabBarCode = `import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

const IndustrialTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = ['SYS', 'DATA', 'NET', 'SEC'];

  return (
    <View className="bg-zinc-950 border border-zinc-800 rounded p-1 flex-row gap-1">
      {tabs.map((tab, i) => (
        <TouchableOpacity
          key={i}
          onPress={() => setActive(i)}
          className={\`px-5 py-2.5 rounded-sm \${active === i ? 'bg-orange-500' : ''}\`}
        >
      <Text className={\`text-[11px] tracking-widest font-mono \${active === i ? 'text-black font-bold' : 'text-zinc-500'}\`}>
      {tab}
    </Text>
        </TouchableOpacity >
      ))}
    </View >
  );
};

export default IndustrialTabBar; `;

// Tab Bar 15: OP-1 Field TabBar - Teenage Engineering Tape Deck Inspired
const OP1FieldTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = [
    { icon: Home, label: 'TAPE' },
    { icon: Music, label: 'SYNTH' },
    { icon: Mic, label: 'DRUM' },
    { icon: Radio, label: 'MIX' },
  ];
  return (
    <div className="w-full">
      <div className="bg-[#1a1a1a] border-t border-zinc-700 pt-1 pb-5 font-mono">
        {/* Reel animation bar */}
        <div className="flex justify-center gap-8 py-2 border-b border-zinc-800 mb-2">
          <div className="w-6 h-6 rounded-full border-2 border-zinc-600 flex items-center justify-center relative">
            <div className={`w-3 h-3 rounded-full bg-zinc-700 ${active === 0 ? 'animate-spin' : ''}`}>
              <div className="absolute top-1/2 left-1/2 w-1 h-1 rounded-full bg-zinc-500 -translate-x-1/2 -translate-y-1/2" />
            </div>
          </div>
          <div className="flex items-center gap-1">
            <div className={`w-1 h-3 ${active >= 0 ? 'bg-white' : 'bg-zinc-700'}`} />
            <div className={`w-1 h-3 ${active >= 1 ? 'bg-white' : 'bg-zinc-700'}`} />
            <div className={`w-1 h-3 ${active >= 2 ? 'bg-white' : 'bg-zinc-700'}`} />
            <div className={`w-1 h-3 ${active >= 3 ? 'bg-white' : 'bg-zinc-700'}`} />
          </div>
          <div className="w-6 h-6 rounded-full border-2 border-zinc-600 flex items-center justify-center relative">
            <div className={`w-3 h-3 rounded-full bg-zinc-700 ${active === 0 ? 'animate-spin' : ''}`}>
              <div className="absolute top-1/2 left-1/2 w-1 h-1 rounded-full bg-zinc-500 -translate-x-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>
        {/* Tabs */}
        <div className="flex px-1">
          {tabs.map((tab, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); setActive(i); }}
              className={`flex-1 flex flex-col items-center gap-1 py-2 mx-0.5 rounded-sm transition-all duration-100 ${active === i ? 'bg-white text-black' : 'text-zinc-500 hover:text-white hover:bg-zinc-800'}`}
            >
              <tab.icon className={`w-4 h-4 ${active === i ? 'text-black' : ''}`} />
              <span className="text-[8px] tracking-[0.15em] font-medium">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
const OP1FieldTabBarCode = `import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Animated, Easing, useEffect, useRef } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const OP1FieldTabBar = () => {
  const [active, setActive] = useState(0);
  const spinValue = useRef(new Animated.Value(0)).current;
  const tabs = [
    { icon: 'home', label: 'TAPE' },
    { icon: 'musical-notes', label: 'SYNTH' },
    { icon: 'mic', label: 'DRUM' },
    { icon: 'radio', label: 'MIX' },
  ];

  useEffect(() => {
    if (active === 0) {
      Animated.loop(
        Animated.timing(spinValue, { toValue: 1, duration: 2000, easing: Easing.linear, useNativeDriver: true })
      ).start();
    } else {
      spinValue.setValue(0);
    }
  }, [active]);

  return (
    <View className="bg-[#1a1a1a] border-t border-zinc-700 pt-1 pb-5">
      <View className="flex-row justify-center gap-8 py-2 border-b border-zinc-800 mb-2">
        <View className="w-6 h-6 rounded-full border-2 border-zinc-600 items-center justify-center">
          <Animated.View 
            className="w-3 h-3 rounded-full bg-zinc-700"
            style={{ transform: [{ rotate: spinValue.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}
          />
        </View>
        <View className="flex-row items-center gap-1">
          {[0, 1, 2, 3].map((i) => (
            <View key={i} className={\`w-1 h-3 \${active >= i ? 'bg-white' : 'bg-zinc-700'}\`} />
          ))}
        </View>
        <View className="w-6 h-6 rounded-full border-2 border-zinc-600 items-center justify-center">
          <Animated.View 
            className="w-3 h-3 rounded-full bg-zinc-700"
            style={{ transform: [{ rotate: spinValue.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}
          />
        </View>
      </View>
      <View className="flex-row px-1">
        {tabs.map((tab, i) => (
          <TouchableOpacity key={i} onPress={() => setActive(i)} className={\`flex-1 items-center gap-1 py-2 mx-0.5 rounded-sm \${active === i ? 'bg-white' : ''}\`}>
            <Ionicons name={tab.icon} size={16} color={active === i ? '#000' : '#71717a'} />
            <Text className={\`text-[8px] tracking-widest font-medium \${active === i ? 'text-black' : 'text-zinc-500'}\`}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default OP1FieldTabBar;`;

// Tab Bar 16: Aurora TabBar - Northern Lights Effect
const AuroraTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = [
    { icon: Home, label: 'Home' },
    { icon: Search, label: 'Discover' },
    { icon: Heart, label: 'Saved' },
    { icon: User, label: 'Profile' },
  ];
  return (
    <div className="w-full">
      <div className="bg-slate-950 pt-2 pb-5 relative overflow-hidden">
        {/* Aurora gradient layers */}
        <div className="absolute inset-0 bg-gradient-to-r from-violet-600/20 via-cyan-500/20 to-fuchsia-500/20 blur-xl animate-pulse" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />
        {/* Tabs */}
        <div className="relative flex">
          {tabs.map((tab, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); setActive(i); }}
              className={`flex-1 flex flex-col items-center gap-1.5 py-3 transition-all duration-300 relative ${active === i ? '' : 'opacity-50 hover:opacity-80'}`}
            >
              {active === i && (
                <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/20 via-violet-500/10 to-transparent" />
              )}
              <tab.icon className={`w-5 h-5 relative z-10 ${active === i ? 'text-cyan-300' : 'text-slate-400'}`} />
              <span className={`text-[10px] font-medium relative z-10 ${active === i ? 'text-cyan-200' : 'text-slate-500'}`}>{tab.label}</span>
              {active === i && (
                <div className="absolute bottom-2 w-6 h-0.5 rounded-full bg-gradient-to-r from-cyan-400 via-violet-400 to-fuchsia-400" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
const AuroraTabBarCode = `import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const AuroraTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = [
    { icon: 'home', label: 'Home' },
    { icon: 'search', label: 'Discover' },
    { icon: 'heart', label: 'Saved' },
    { icon: 'person', label: 'Profile' },
  ];

  return (
    <View className="bg-slate-950 pt-2 pb-5 relative overflow-hidden">
      <LinearGradient 
        colors={['rgba(139,92,246,0.2)', 'rgba(6,182,212,0.2)', 'rgba(217,70,239,0.2)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        className="absolute inset-0 blur-xl"
      />
      <View className="flex-row relative">
        {tabs.map((tab, i) => (
          <TouchableOpacity key={i} onPress={() => setActive(i)} className={\`flex-1 items-center py-3 \${active !== i ? 'opacity-50' : ''}\`}>
            {active === i && (
              <LinearGradient 
                colors={['rgba(6,182,212,0.2)', 'rgba(139,92,246,0.1)', 'transparent']}
                className="absolute inset-0"
              />
            )}
            <Ionicons name={tab.icon} size={20} color={active === i ? '#67e8f9' : '#64748b'} />
            <Text className={\`text-[10px] font-medium mt-1.5 \${active === i ? 'text-cyan-200' : 'text-slate-500'}\`}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default AuroraTabBar;`;

// Tab Bar 17: LCD Pixel TabBar - Retro LCD Segment Display
const LCDPixelTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = ['HOME', 'FIND', 'LIKE', 'USER'];
  return (
    <div className="w-full">
      <div className="bg-[#c4c89c] pt-2 pb-5 font-mono border-t-4 border-[#8a8d6a]">
        {/* LCD Screen effect */}
        <div className="mx-4 mb-2 bg-[#9a9e78] rounded-sm p-2 border border-[#7a7d5a]">
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-[#3a3c2a] tracking-wider">MODE:</span>
            <span className="text-[12px] text-[#2a2c1a] font-bold tracking-widest">{tabs[active]}</span>
            <span className="text-[10px] text-[#3a3c2a]">●{active + 1}/4</span>
          </div>
        </div>
        {/* Tabs */}
        <div className="flex px-2 gap-1">
          {tabs.map((tab, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); setActive(i); }}
              className={`flex-1 py-2 text-[11px] tracking-widest transition-all rounded-sm font-bold ${active === i ? 'bg-[#3a3c2a] text-[#c4c89c] shadow-inner' : 'bg-[#b4b89a] text-[#5a5c4a] hover:bg-[#a4a88a]'}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
const LCDPixelTabBarCode = `import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

const LCDPixelTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = ['HOME', 'FIND', 'LIKE', 'USER'];

  return (
    <View className="bg-[#c4c89c] pt-2 pb-5 border-t-4 border-[#8a8d6a]">
      <View className="mx-4 mb-2 bg-[#9a9e78] rounded-sm p-2 border border-[#7a7d5a]">
        <View className="flex-row justify-between items-center">
          <Text className="text-[10px] text-[#3a3c2a] tracking-wider">MODE:</Text>
          <Text className="text-[12px] text-[#2a2c1a] font-bold tracking-widest">{tabs[active]}</Text>
          <Text className="text-[10px] text-[#3a3c2a]">●{active + 1}/4</Text>
        </View>
      </View>
      <View className="flex-row px-2 gap-1">
        {tabs.map((tab, i) => (
          <TouchableOpacity key={i} onPress={() => setActive(i)} className={\`flex-1 py-2 rounded-sm items-center \${active === i ? 'bg-[#3a3c2a]' : 'bg-[#b4b89a]'}\`}>
            <Text className={\`text-[11px] tracking-widest font-bold \${active === i ? 'text-[#c4c89c]' : 'text-[#5a5c4a]'}\`}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default LCDPixelTabBar;`;

// Tab Bar 18: Magnetic Islands TabBar - Floating Pill Style
const MagneticIslandsTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = [
    { icon: Home, label: 'Home' },
    { icon: Search, label: 'Search' },
    { icon: Bell, label: 'Alerts' },
    { icon: User, label: 'Profile' },
  ];
  return (
    <div className="w-full bg-zinc-50 pt-2 pb-5 flex justify-center">
      <div className="flex items-center gap-2 bg-white rounded-2xl shadow-lg shadow-zinc-200/50 p-2 border border-zinc-100">
        {tabs.map((tab, i) => (
          <button
            key={i}
            onClick={(e) => { e.stopPropagation(); setActive(i); }}
            className={`flex items-center gap-2 transition-all duration-300 ${active === i ? 'bg-black text-white px-5 py-3 rounded-xl shadow-lg' : 'text-zinc-400 px-3 py-3 hover:text-zinc-700'}`}
          >
            <tab.icon className={`w-5 h-5 ${active === i ? 'text-white' : ''}`} />
            {active === i && (
              <span className="text-sm font-medium">{tab.label}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
const MagneticIslandsTabBarCode = `import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const MagneticIslandsTabBar = () => {
  const [active, setActive] = useState(0);
  const widthAnim = useRef(new Animated.Value(active === 0 ? 1 : 0)).current;
  const tabs = [
    { icon: 'home', label: 'Home' },
    { icon: 'search', label: 'Search' },
    { icon: 'notifications', label: 'Alerts' },
    { icon: 'person', label: 'Profile' },
  ];

  useEffect(() => {
    Animated.spring(widthAnim, { toValue: 1, useNativeDriver: false, tension: 80, friction: 10 }).start();
  }, [active]);

  return (
    <View className="bg-zinc-50 pt-2 pb-5 items-center">
      <View className="flex-row items-center gap-2 bg-white rounded-2xl shadow-lg p-2 border border-zinc-100">
        {tabs.map((tab, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => setActive(i)}
            className={\`flex-row items-center gap-2 py-3 \${active === i ? 'bg-black px-5 rounded-xl' : 'px-3'}\`}
          >
            <Ionicons name={tab.icon} size={20} color={active === i ? '#fff' : '#a1a1aa'} />
            {active === i && <Text className="text-sm font-medium text-white">{tab.label}</Text>}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default MagneticIslandsTabBar;`;

// Tab Bar 19: Tape Loop TabBar - Cassette Tape Aesthetic
const TapeLoopTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = [
    { label: 'A1', fullLabel: 'HOME' },
    { label: 'A2', fullLabel: 'EXPLORE' },
    { label: 'B1', fullLabel: 'SAVED' },
    { label: 'B2', fullLabel: 'PROFILE' },
  ];
  return (
    <div className="w-full">
      <div className="bg-[#2a1810] border-t-2 border-amber-800/50 pt-2 pb-5 font-mono">
        {/* Tape window */}
        <div className="mx-4 mb-3 bg-gradient-to-b from-amber-900/40 to-amber-950/60 rounded-sm p-2 border border-amber-800/30 flex justify-between items-center">
          <div className="flex gap-2 items-center">
            <div className="w-4 h-4 rounded-full border border-amber-700/50 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-amber-600/30" />
            </div>
            <div className="w-12 h-2 bg-amber-950/50 rounded-full overflow-hidden">
              <div className="h-full bg-amber-600/50" style={{ width: `${((active + 1) / 4) * 100}%` }} />
            </div>
            <div className="w-4 h-4 rounded-full border border-amber-700/50 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-amber-600/30" />
            </div>
          </div>
          <span className="text-[9px] text-amber-500/70 tracking-widest">SIDE {active < 2 ? 'A' : 'B'}</span>
        </div>
        {/* Track buttons */}
        <div className="flex px-2 gap-1">
          {tabs.map((tab, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); setActive(i); }}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2 rounded-sm border transition-all ${active === i ? 'bg-amber-500 border-amber-400 text-amber-950' : 'bg-amber-950/40 border-amber-900/30 text-amber-600/60 hover:bg-amber-900/40 hover:text-amber-500'}`}
            >
              <span className="text-[13px] font-bold">{tab.label}</span>
              <span className="text-[7px] tracking-wider">{tab.fullLabel}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
const TapeLoopTabBarCode = `import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

const TapeLoopTabBar = () => {
  const [active, setActive] = useState(0);
  const tabs = [
    { label: 'A1', fullLabel: 'HOME' },
    { label: 'A2', fullLabel: 'EXPLORE' },
    { label: 'B1', fullLabel: 'SAVED' },
    { label: 'B2', fullLabel: 'PROFILE' },
  ];

  return (
    <View className="bg-[#2a1810] border-t-2 border-amber-800/50 pt-2 pb-5">
      <View className="mx-4 mb-3 bg-amber-900/30 rounded-sm p-2 border border-amber-800/30 flex-row justify-between items-center">
        <View className="flex-row gap-2 items-center">
          <View className="w-4 h-4 rounded-full border border-amber-700/50 items-center justify-center">
            <View className="w-2 h-2 rounded-full bg-amber-600/30" />
          </View>
          <View className="w-12 h-2 bg-amber-950/50 rounded-full overflow-hidden">
            <View className="h-full bg-amber-600/50" style={{ width: \`\${((active + 1) / 4) * 100}%\` }} />
          </View>
          <View className="w-4 h-4 rounded-full border border-amber-700/50 items-center justify-center">
            <View className="w-2 h-2 rounded-full bg-amber-600/30" />
          </View>
        </View>
        <Text className="text-[9px] text-amber-500/70 tracking-widest">SIDE {active < 2 ? 'A' : 'B'}</Text>
      </View>
      <View className="flex-row px-2 gap-1">
        {tabs.map((tab, i) => (
          <TouchableOpacity key={i} onPress={() => setActive(i)} className={\`flex-1 items-center gap-0.5 py-2 rounded-sm border \${active === i ? 'bg-amber-500 border-amber-400' : 'bg-amber-950/40 border-amber-900/30'}\`}>
            <Text className={\`text-[13px] font-bold \${active === i ? 'text-amber-950' : 'text-amber-600/60'}\`}>{tab.label}</Text>
            <Text className={\`text-[7px] tracking-wider \${active === i ? 'text-amber-950' : 'text-amber-600/60'}\`}>{tab.fullLabel}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default TapeLoopTabBar;`;

export const tabBarComponents = [
  { name: 'TEKnobsTabBar', label: 'TE Knobs', component: <TEKnobsTabBar />, code: TEKnobsTabBarCode, theme: 'from-zinc-900 via-zinc-950 to-zinc-900' },
  { name: 'DepthLayeredTabBar', label: '3D Depth', component: <DepthLayeredTabBar />, code: DepthLayeredTabBarCode, theme: 'from-slate-100 via-gray-100 to-zinc-100' },

  { name: 'NeonGlowTabBar', label: 'Neon Glow', component: <NeonGlowTabBar />, code: NeonGlowTabBarCode, theme: 'from-slate-900 via-purple-900 to-slate-900' },
  { name: 'OP1FieldTabBar', label: 'OP-1 Field', component: <OP1FieldTabBar />, code: OP1FieldTabBarCode, theme: 'from-zinc-900 via-black to-zinc-900' },

  { name: 'PillIndicatorTabBar', label: 'Pill Indicator', component: <PillIndicatorTabBar />, code: PillIndicatorTabBarCode, theme: 'from-zinc-100 via-slate-100 to-zinc-100' },
  { name: 'BrutalistTabBar', label: 'Brutalist', component: <BrutalistTabBar />, code: BrutalistTabBarCode, theme: 'from-amber-50 via-orange-50 to-yellow-50' },
  { name: 'DockTabBar', label: 'macOS Dock', component: <DockTabBar />, code: DockTabBarCode, theme: 'from-indigo-100 via-blue-100 to-cyan-100' },
  { name: 'UnderlineTabBar', label: 'Underline', component: <UnderlineTabBar />, code: UnderlineTabBarCode, theme: 'from-rose-50 via-pink-50 to-fuchsia-50' },
  { name: 'SwissMinimalTabBar', label: 'Swiss Minimal', component: <SwissMinimalTabBar />, code: SwissMinimalTabBarCode, theme: 'from-red-50 via-white to-red-50' },
  { name: 'RetroTerminalTabBar', label: 'Retro Terminal', component: <RetroTerminalTabBar />, code: RetroTerminalTabBarCode, theme: 'from-emerald-900 via-green-900 to-teal-900' },
  { name: 'MinimalTabBar', label: 'Minimal Clean', component: <MinimalTabBar />, code: MinimalTabBarCode, theme: 'from-sky-50 via-blue-50 to-indigo-50' },
  { name: 'FloatingTabBar', label: 'Floating', component: <FloatingTabBar />, code: FloatingTabBarCode, theme: 'from-teal-100 via-emerald-100 to-green-100' },
  { name: 'SegmentedTabBar', label: 'Segmented Control', component: <SegmentedTabBar />, code: SegmentedTabBarCode, theme: 'from-green-100 via-emerald-100 to-teal-100' },
  { name: 'IndustrialTabBar', label: 'Industrial', component: <IndustrialTabBar />, code: IndustrialTabBarCode, theme: 'from-zinc-800 via-neutral-800 to-zinc-800' },
  { name: 'AuroraTabBar', label: 'Aurora', component: <AuroraTabBar />, code: AuroraTabBarCode, theme: 'from-violet-900 via-indigo-900 to-purple-900' },
  { name: 'LCDPixelTabBar', label: 'LCD Pixel', component: <LCDPixelTabBar />, code: LCDPixelTabBarCode, theme: 'from-lime-100 via-lime-50 to-lime-100' },
  { name: 'MagneticIslandsTabBar', label: 'Magnetic Islands', component: <MagneticIslandsTabBar />, code: MagneticIslandsTabBarCode, theme: 'from-zinc-100 via-slate-50 to-zinc-100' },
  { name: 'TapeLoopTabBar', label: 'Tape Loop', component: <TapeLoopTabBar />, code: TapeLoopTabBarCode, theme: 'from-amber-900 via-orange-900 to-amber-900' },
];

// =====================================================
// AUTH COMPONENTS - Full Screen Email/Password Designs
// Premium, designer-crafted authentication screens
// =====================================================

// Auth 1: Minimal Clean
const MinimalAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <div className="w-full h-full min-h-[580px] bg-[#fafafa] flex flex-col px-7 py-3">
      {/* Header */}
      <div className="mt-4 mb-8">
        <h1 className="text-2xl font-light text-zinc-900 mb-1">Welcome back</h1>
        <p className="text-sm text-zinc-400">Sign in to continue</p>
      </div>

      {/* Form */}
      <div className="space-y-5 flex-1">
        <div>
          <label className="text-[11px] text-zinc-400 uppercase tracking-wider mb-2 block">Email</label>
          <input type="email" placeholder="your@email.com" className="w-full py-3 border-b border-zinc-200 bg-transparent text-zinc-900 text-sm focus:outline-none focus:border-zinc-900 placeholder:text-zinc-300" onClick={(e) => e.stopPropagation()} />
        </div>
        <div>
          <label className="text-[11px] text-zinc-400 uppercase tracking-wider mb-2 block">Password</label>
          <div className="flex items-center border-b border-zinc-200 focus-within:border-zinc-900">
            <input type={showPw ? 'text' : 'password'} placeholder="••••••••" className="flex-1 py-3 bg-transparent text-zinc-900 text-sm focus:outline-none placeholder:text-zinc-300" onClick={(e) => e.stopPropagation()} />
            <button onClick={(e) => { e.stopPropagation(); setShowPw(!showPw); }} className="p-2 text-zinc-400 hover:text-zinc-600">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <div className="flex justify-end">
          <button className="text-xs text-zinc-500 hover:text-zinc-900" onClick={(e) => e.stopPropagation()}>Forgot password?</button>
        </div>
        <button onClick={(e) => e.stopPropagation()} className="w-full py-4 bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 active:scale-[0.98] transition-all">Sign in</button>

        {/* Divider */}
        <div className="flex items-center gap-4 py-2">
          <div className="flex-1 h-px bg-zinc-200" />
          <span className="text-xs text-zinc-400">or</span>
          <div className="flex-1 h-px bg-zinc-200" />
        </div>

        {/* Social buttons */}
        <div className="flex gap-3">
          <button onClick={(e) => e.stopPropagation()} className="flex-1 py-3 border border-zinc-200 rounded-lg flex items-center justify-center gap-2 hover:bg-zinc-50 transition-all">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#3f3f46">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
          </button>
          <button onClick={(e) => e.stopPropagation()} className="flex-1 py-3 border border-zinc-200 rounded-lg flex items-center justify-center gap-2 hover:bg-zinc-50 transition-all">
            <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Bottom */}
      <p className="text-sm text-zinc-400 text-center mt-6">Don't have an account? <span className="text-zinc-900 font-medium cursor-pointer">Create one</span></p>
    </div>
  );
};
const MinimalAuthCode = `import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

const AppleLogo = ({ size = 20, color = "#3f3f46" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
  </Svg>
);

const GoogleLogo = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <Path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <Path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <Path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </Svg>
);

const MinimalAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <SafeAreaView className="flex-1 bg-[#fafafa] px-7 py-10">
      {/* Header */}
      <View className="mt-4 mb-8">
        <Text className="text-2xl font-light text-zinc-900 mb-1">Welcome back</Text>
        <Text className="text-sm text-zinc-400">Sign in to continue</Text>
      </View>
      
      {/* Form */}
      <View className="gap-5 flex-1">
        <View>
          <Text className="text-[11px] text-zinc-400 uppercase tracking-wider mb-2">Email</Text>
          <TextInput placeholder="your@email.com" placeholderTextColor="#d4d4d8" className="py-3 border-b border-zinc-200 text-zinc-900 text-sm" keyboardType="email-address" />
        </View>
        <View>
          <Text className="text-[11px] text-zinc-400 uppercase tracking-wider mb-2">Password</Text>
          <View className="flex-row items-center border-b border-zinc-200">
            <TextInput secureTextEntry={!showPw} placeholder="••••••••" placeholderTextColor="#d4d4d8" className="flex-1 py-3 text-zinc-900 text-sm" />
            <TouchableOpacity onPress={() => setShowPw(!showPw)} className="p-2">
              <Ionicons name={showPw ? "eye-off" : "eye"} size={16} color="#a1a1aa" />
            </TouchableOpacity>
          </View>
        </View>
        <TouchableOpacity className="self-end"><Text className="text-xs text-zinc-500">Forgot password?</Text></TouchableOpacity>
        <TouchableOpacity className="w-full py-4 bg-zinc-900 items-center">
          <Text className="text-white text-sm font-medium">Sign in</Text>
        </TouchableOpacity>
        
        {/* Divider */}
        <View className="flex-row items-center gap-4 py-2">
          <View className="flex-1 h-px bg-zinc-200" />
          <Text className="text-xs text-zinc-400">or</Text>
          <View className="flex-1 h-px bg-zinc-200" />
        </View>
        
        {/* Social buttons */}
        <View className="flex-row gap-3">
          <TouchableOpacity className="flex-1 py-3 border border-zinc-200 rounded-lg items-center justify-center">
            <AppleLogo size={20} color="#3f3f46" />
          </TouchableOpacity>
          <TouchableOpacity className="flex-1 py-3 border border-zinc-200 rounded-lg items-center justify-center">
            <GoogleLogo size={18} />
          </TouchableOpacity>
        </View>
      </View>
      
      {/* Bottom */}
      <Text className="text-sm text-zinc-400 text-center mt-6">Don't have an account? <Text className="text-zinc-900 font-medium">Create one</Text></Text>
    </SafeAreaView>
  );
};
export default MinimalAuth;`;

// Auth 2: TE Industrial - Full Screen
const TEIndustrialAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <div className="w-full h-full min-h-[580px] bg-[#0a0a0a] flex flex-col font-mono px-6 py-8">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 border-2 border-orange-500 flex items-center justify-center">
          <Power className="w-6 h-6 text-orange-500" />
        </div>
        <div>
          <span className="text-xs text-orange-500 tracking-widest block">Sagawalk</span>
          <span className="text-xs text-zinc-500 tracking-widest">Authentication</span>
        </div>
      </div>
      <h1 className="text-lg text-white tracking-wider mb-1">AUTHENTICATION</h1>
      <p className="text-[10px] text-zinc-600 tracking-wider mb-8">SECURE_ACCESS_PORTAL</p>

      {/* Form */}
      <div className="space-y-5 flex-1">
        <div>
          <label className="text-[9px] text-zinc-600 tracking-widest mb-2 block flex items-center gap-2">
            <User className="w-3 h-3" /> USER.IDENTITY
          </label>
          <input type="email" placeholder="ENTER_EMAIL_ADDRESS" className="w-full px-4 py-3.5 bg-zinc-900 border border-zinc-700 text-sm text-white placeholder:text-zinc-700 focus:outline-none focus:border-orange-500 tracking-wider" onClick={(e) => e.stopPropagation()} />
        </div>
        <div>
          <label className="text-[9px] text-zinc-600 tracking-widest mb-2 block flex items-center gap-2">
            <Lock className="w-3 h-3" /> ACCESS.KEY
          </label>
          <div className="relative">
            <input type={showPw ? 'text' : 'password'} placeholder="••••••••••••" className="w-full px-4 py-3.5 bg-zinc-900 border border-zinc-700 text-sm text-white placeholder:text-zinc-700 focus:outline-none focus:border-orange-500" onClick={(e) => e.stopPropagation()} />
            <button onClick={(e) => { e.stopPropagation(); setShowPw(!showPw); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-orange-500">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <div className="flex justify-between items-center text-[9px] text-zinc-600 tracking-wider">
          <label className="flex items-center gap-2 cursor-pointer">
            <div className="w-4 h-4 border border-zinc-700 flex items-center justify-center hover:border-orange-500">
              <div className="w-2 h-2 bg-orange-500" />
            </div>
            REMEMBER_SESSION
          </label>
          <button className="text-orange-500 hover:underline" onClick={(e) => e.stopPropagation()}>RESET_KEY→</button>
        </div>
        <button onClick={(e) => e.stopPropagation()} className="w-full py-4 bg-orange-500 text-black font-bold text-sm tracking-widest hover:bg-orange-400 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
          <Zap className="w-4 h-4" /> AUTHENTICATE
        </button>
      </div>

      {/* Bottom */}
      <div className="pt-6 border-t border-zinc-800 mt-6">
        <div className="flex justify-between items-center">
          <span className="text-[9px] text-zinc-600 tracking-wider">NEW_USER?</span>
          <span className="text-[9px] text-orange-500 tracking-wider cursor-pointer hover:underline">REGISTER_ACCOUNT→</span>
        </div>
      </div>
    </div>
  );
};
const TEIndustrialAuthCode = `import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const TEIndustrialAuth = () => {
  const [showPw, setShowPw] = useState(false);
      return (
      <View className="bg-[#0a0a0a] border-2 border-zinc-800 p-6">
        <View className="flex-row items-center justify-between mb-6 pb-3 border-b border-zinc-800">
          <View className="flex-row items-center gap-2">
            <View className="w-2 h-2 rounded-full bg-orange-500" />
            <Text className="text-[10px] text-zinc-500 tracking-widest font-mono">TE-AUTH-01</Text>
          </View>
          <Text className="text-[10px] text-orange-500 tracking-wider font-mono">SYS:READY</Text>
        </View>
        <View className="gap-4">
          <View>
            <Text className="text-[9px] text-zinc-600 tracking-widest mb-2 font-mono">USER.ID</Text>
            <TextInput placeholder="ENTER_EMAIL" placeholderTextColor="#52525b" className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 text-sm text-white font-mono tracking-wider" />
          </View>
          <TouchableOpacity className="w-full py-3 bg-orange-500 items-center">
            <Text className="text-black font-bold text-sm tracking-widest font-mono">AUTHENTICATE</Text>
          </TouchableOpacity>
        </View>
      </View>
      );
};
      export default TEIndustrialAuth;`;

// Auth 3: Midnight Aurora - Full Screen Luxury
const MidnightAuroraAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <div className="w-full h-full min-h-[580px] bg-[#0a0f1a] flex flex-col relative overflow-hidden px-7 py-10">
      {/* Aurora background effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-gradient-to-b from-emerald-500/15 via-teal-500/10 to-transparent rounded-full blur-3xl" />
      <div className="absolute top-20 -right-20 w-40 h-40 bg-cyan-400/10 rounded-full blur-3xl" />
      <div className="absolute bottom-40 -left-10 w-32 h-32 bg-emerald-400/10 rounded-full blur-3xl" />

      {/* Subtle grid pattern */}
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

      {/* Header */}
      <div className="relative z-10 mb-8 mt-4">
        <h1 className="text-2xl font-light text-white mb-2 tracking-tight">Welcome back</h1>
        <p className="text-sm text-zinc-500">Enter your credentials to continue</p>
      </div>

      {/* Form */}
      <div className="space-y-5 flex-1 relative z-10">
        <div>
          <label className="text-[10px] text-zinc-500 uppercase tracking-widest mb-2 block">Email Address</label>
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-xl blur opacity-0 group-focus-within:opacity-100 transition-opacity" />
            <div className="relative bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 flex items-center gap-3 backdrop-blur-sm group-focus-within:border-emerald-500/50 transition-colors">
              <Mail className="w-4 h-4 text-zinc-600" />
              <input type="email" placeholder="name@company.com" className="flex-1 bg-transparent text-white text-sm focus:outline-none placeholder:text-zinc-600" onClick={(e) => e.stopPropagation()} />
            </div>
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-[10px] text-zinc-500 uppercase tracking-widest">Password</label>
            <button className="text-[10px] text-emerald-400 hover:text-emerald-300 transition-colors" onClick={(e) => e.stopPropagation()}>Forgot?</button>
          </div>
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-xl blur opacity-0 group-focus-within:opacity-100 transition-opacity" />
            <div className="relative bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 flex items-center gap-3 backdrop-blur-sm group-focus-within:border-emerald-500/50 transition-colors">
              <Lock className="w-4 h-4 text-zinc-600" />
              <input type={showPw ? 'text' : 'password'} placeholder="••••••••" className="flex-1 bg-transparent text-white text-sm focus:outline-none placeholder:text-zinc-600" onClick={(e) => e.stopPropagation()} />
              <button onClick={(e) => { e.stopPropagation(); setShowPw(!showPw); }} className="text-zinc-600 hover:text-zinc-400 transition-colors">
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        <button onClick={(e) => e.stopPropagation()} className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-medium rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 active:scale-[0.98] transition-all mt-2">
          Sign In
        </button>

        {/* Divider */}
        <div className="flex items-center gap-4 py-1">
          <div className="flex-1 h-px bg-zinc-800" />
          <span className="text-[10px] text-zinc-600 uppercase tracking-wider">or</span>
          <div className="flex-1 h-px bg-zinc-800" />
        </div>

        {/* Social buttons */}
        <div className="flex gap-3">
          <button onClick={(e) => e.stopPropagation()} className="flex-1 py-3.5 bg-zinc-900/60 border border-zinc-800 rounded-xl flex items-center justify-center gap-2 hover:bg-zinc-800/60 hover:border-zinc-700 transition-all">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#a1a1aa">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
          </button>
          <button onClick={(e) => e.stopPropagation()} className="flex-1 py-3.5 bg-zinc-900/60 border border-zinc-800 rounded-xl flex items-center justify-center gap-2 hover:bg-zinc-800/60 hover:border-zinc-700 transition-all">
            <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
          </button>
        </div>
      </div>

      {/* Bottom */}
      <div className="relative z-10 pt-6 text-center">
        <p className="text-sm text-zinc-500">Don't have an account? <span className="text-emerald-400 font-medium cursor-pointer hover:text-emerald-300 transition-colors">Create one</span></p>
      </div>
    </div>
  );
};
const MidnightAuroraAuthCode = `import React, {useState} from 'react';
import {View, Text, TextInput, TouchableOpacity, SafeAreaView} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {Ionicons} from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

const AppleLogo = ({ size = 20, color = "#a1a1aa" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
  </Svg>
);

const GoogleLogo = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <Path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <Path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <Path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </Svg>
);

const MidnightAuroraAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <SafeAreaView className="flex-1 bg-[#0a0f1a]">
      <View className="flex-1 px-7 py-10">
        {/* Header */}
        <View className="mt-4 mb-8">
          <Text className="text-2xl font-light text-white mb-2">Welcome back</Text>
          <Text className="text-sm text-zinc-500">Enter your credentials to continue</Text>
        </View>
        
        {/* Form */}
        <View className="gap-5 flex-1">
          <View>
            <Text className="text-[10px] text-zinc-500 uppercase tracking-widest mb-2">Email Address</Text>
            <View className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 flex-row items-center gap-3">
              <Ionicons name="mail" size={16} color="#52525b" />
              <TextInput placeholder="name@company.com" placeholderTextColor="#52525b" className="flex-1 text-white text-sm" keyboardType="email-address" />
            </View>
          </View>
          
          <View>
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-[10px] text-zinc-500 uppercase tracking-widest">Password</Text>
              <TouchableOpacity><Text className="text-[10px] text-emerald-400">Forgot?</Text></TouchableOpacity>
            </View>
            <View className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 flex-row items-center gap-3">
              <Ionicons name="lock-closed" size={16} color="#52525b" />
              <TextInput secureTextEntry={!showPw} placeholder="••••••••" placeholderTextColor="#52525b" className="flex-1 text-white text-sm" />
              <TouchableOpacity onPress={() => setShowPw(!showPw)}>
                <Ionicons name={showPw ? "eye-off" : "eye"} size={16} color="#52525b" />
              </TouchableOpacity>
            </View>
          </View>
          
          <TouchableOpacity className="mt-2 rounded-xl overflow-hidden">
            <LinearGradient colors={['#34d399', '#14b8a6']} className="py-4 items-center">
              <Text className="text-white text-sm font-medium">Sign In</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          {/* Divider */}
          <View className="flex-row items-center gap-4 py-1">
            <View className="flex-1 h-px bg-zinc-800" />
            <Text className="text-[10px] text-zinc-600 uppercase tracking-wider">or</Text>
            <View className="flex-1 h-px bg-zinc-800" />
          </View>
          
          {/* Social buttons */}
          <View className="flex-row gap-3">
            <TouchableOpacity className="flex-1 py-3.5 bg-zinc-900/60 border border-zinc-800 rounded-xl items-center justify-center">
              <AppleLogo size={20} color="#a1a1aa" />
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 py-3.5 bg-zinc-900/60 border border-zinc-800 rounded-xl items-center justify-center">
              <GoogleLogo size={18} />
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Bottom */}
        <Text className="text-sm text-zinc-500 text-center">Don't have an account? <Text className="text-emerald-400 font-medium">Create one</Text></Text>
      </View>
    </SafeAreaView>
  );
};
export default MidnightAuroraAuth;`;

// Auth 4: Warm Cream - Full Screen Elegant
const WarmCreamAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <div className="w-full h-full min-h-[580px] bg-[#f5f0e8] flex flex-col px-7 py-10">
      {/* Decorative element */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-[#c9a87c]/20 to-transparent rounded-full blur-3xl" />

      {/* Header */}
      <div className="mb-10 relative z-10 mt-4">
        <h1 className="text-3xl font-light text-[#1a1a1a] mb-2 tracking-tight">Welcome</h1>
        <p className="text-sm text-[#8c8075]">Sign in to your creative space</p>
      </div>

      {/* Form */}
      <div className="space-y-5 flex-1 relative z-10">
        <div>
          <label className="text-xs text-[#8c8075] mb-2 block font-medium">Email</label>
          <input
            type="email"
            placeholder="your@email.com"
            className="w-full py-4 px-5 bg-white border border-[#e5ddd1] rounded-2xl text-[#1a1a1a] text-sm focus:outline-none focus:border-[#c9a87c] focus:ring-2 focus:ring-[#c9a87c]/20 placeholder:text-[#c4bbb0] transition-all"
            onClick={(e) => e.stopPropagation()}
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs text-[#8c8075] font-medium">Password</label>
            <button className="text-xs text-[#c9a87c] font-medium hover:text-[#b8976b] transition-colors" onClick={(e) => e.stopPropagation()}>Forgot?</button>
          </div>
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              placeholder="Enter password"
              className="w-full py-4 px-5 pr-12 bg-white border border-[#e5ddd1] rounded-2xl text-[#1a1a1a] text-sm focus:outline-none focus:border-[#c9a87c] focus:ring-2 focus:ring-[#c9a87c]/20 placeholder:text-[#c4bbb0] transition-all"
              onClick={(e) => e.stopPropagation()}
            />
            <button onClick={(e) => { e.stopPropagation(); setShowPw(!showPw); }} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#c4bbb0] hover:text-[#8c8075] transition-colors">
              {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <button onClick={(e) => e.stopPropagation()} className="w-full py-4 bg-[#1a1a1a] text-white text-sm font-medium rounded-2xl hover:bg-[#2a2a2a] active:scale-[0.98] transition-all mt-2">
          Continue
        </button>

        {/* Divider */}
        <div className="flex items-center gap-4 py-2">
          <div className="flex-1 h-px bg-[#e5ddd1]" />
          <span className="text-xs text-[#c4bbb0]">or</span>
          <div className="flex-1 h-px bg-[#e5ddd1]" />
        </div>

        {/* Social buttons */}
        <div className="flex gap-3">
          <button onClick={(e) => e.stopPropagation()} className="flex-1 py-3.5 bg-white border border-[#e5ddd1] rounded-2xl flex items-center justify-center hover:bg-[#faf7f2] hover:border-[#d5ccc0] transition-all">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#1a1a1a">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
          </button>
          <button onClick={(e) => e.stopPropagation()} className="flex-1 py-3.5 bg-white border border-[#e5ddd1] rounded-2xl flex items-center justify-center hover:bg-[#faf7f2] hover:border-[#d5ccc0] transition-all">
            <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
          </button>
        </div>
      </div>

      {/* Bottom */}
      <div className="pt-6 text-center relative z-10">
        <p className="text-sm text-[#8c8075]">New here? <span className="text-[#1a1a1a] font-medium cursor-pointer hover:underline">Create account</span></p>
      </div>
    </div>
  );
};
const WarmCreamAuthCode = `import React, {useState} from 'react';
import {View, Text, TextInput, TouchableOpacity, SafeAreaView} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

const AppleLogo = ({ size = 20, color = "#1a1a1a" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
  </Svg>
);

const GoogleLogo = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <Path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <Path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <Path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </Svg>
);

const WarmCreamAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <SafeAreaView className="flex-1 bg-[#f5f0e8]">
      <View className="flex-1 px-7 py-10">
        {/* Header */}
        <View className="mb-10 mt-4">
          <Text className="text-3xl font-light text-[#1a1a1a] mb-2">Welcome</Text>
          <Text className="text-sm text-[#8c8075]">Sign in to your creative space</Text>
        </View>
        
        {/* Form */}
        <View className="gap-5 flex-1">
          <View>
            <Text className="text-xs text-[#8c8075] mb-2 font-medium">Email</Text>
            <TextInput 
              placeholder="your@email.com" 
              placeholderTextColor="#c4bbb0" 
              className="py-4 px-5 bg-white border border-[#e5ddd1] rounded-2xl text-[#1a1a1a] text-sm" 
              keyboardType="email-address" 
            />
          </View>
          
          <View>
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-xs text-[#8c8075] font-medium">Password</Text>
              <TouchableOpacity><Text className="text-xs text-[#c9a87c] font-medium">Forgot?</Text></TouchableOpacity>
            </View>
            <View className="relative">
              <TextInput 
                secureTextEntry={!showPw} 
                placeholder="Enter password" 
                placeholderTextColor="#c4bbb0" 
                className="py-4 px-5 pr-12 bg-white border border-[#e5ddd1] rounded-2xl text-[#1a1a1a] text-sm" 
              />
              <TouchableOpacity onPress={() => setShowPw(!showPw)} className="absolute right-4 top-1/2 -translate-y-1/2">
                <Ionicons name={showPw ? "eye-off" : "eye"} size={20} color="#c4bbb0" />
              </TouchableOpacity>
            </View>
          </View>
          
          <TouchableOpacity className="w-full py-4 bg-[#1a1a1a] rounded-2xl items-center mt-2">
            <Text className="text-white text-sm font-medium">Continue</Text>
          </TouchableOpacity>
          
          {/* Divider */}
          <View className="flex-row items-center gap-4 py-2">
            <View className="flex-1 h-px bg-[#e5ddd1]" />
            <Text className="text-xs text-[#c4bbb0]">or</Text>
            <View className="flex-1 h-px bg-[#e5ddd1]" />
          </View>
          
          {/* Social buttons */}
          <View className="flex-row gap-3">
            <TouchableOpacity className="flex-1 py-3.5 bg-white border border-[#e5ddd1] rounded-2xl items-center justify-center">
              <AppleLogo size={20} color="#1a1a1a" />
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 py-3.5 bg-white border border-[#e5ddd1] rounded-2xl items-center justify-center">
              <GoogleLogo size={18} />
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Bottom */}
        <Text className="text-sm text-[#8c8075] text-center">New here? <Text className="text-[#1a1a1a] font-medium">Create account</Text></Text>
      </View>
    </SafeAreaView>
  );
};
export default WarmCreamAuth;`;

// Auth 5: Carbon Noir - Full Screen Sophisticated Dark
const CarbonNoirAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <div className="w-full h-full min-h-[580px] bg-[#0c0c0c] flex flex-col px-7 py-10 relative overflow-hidden">
      {/* Subtle gradient accent */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-60" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-red-500/5 rounded-full blur-3xl" />

      {/* Header */}
      <div className="mb-10 relative z-10 mt-4">
        <h1 className="text-2xl font-medium text-white mb-2 tracking-tight">Access Portal</h1>
        <p className="text-sm text-zinc-600">Enter your credentials</p>
      </div>

      {/* Form */}
      <div className="space-y-5 flex-1 relative z-10">
        <div>
          <label className="text-[10px] text-zinc-600 uppercase tracking-widest mb-3 block">Email Address</label>
          <input
            type="email"
            placeholder="name@domain.com"
            className="w-full py-4 px-4 bg-[#141414] border border-zinc-800 text-white text-sm focus:outline-none focus:border-red-500/50 placeholder:text-zinc-700 transition-colors"
            onClick={(e) => e.stopPropagation()}
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-3">
            <label className="text-[10px] text-zinc-600 uppercase tracking-widest">Password</label>
            <button className="text-[10px] text-red-500 hover:text-red-400 transition-colors" onClick={(e) => e.stopPropagation()}>Reset</button>
          </div>
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              placeholder="••••••••••••"
              className="w-full py-4 px-4 pr-12 bg-[#141414] border border-zinc-800 text-white text-sm focus:outline-none focus:border-red-500/50 placeholder:text-zinc-700 transition-colors"
              onClick={(e) => e.stopPropagation()}
            />
            <button onClick={(e) => { e.stopPropagation(); setShowPw(!showPw); }} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-700 hover:text-zinc-500 transition-colors">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Remember */}
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 border border-zinc-700 flex items-center justify-center">
            <div className="w-2 h-2 bg-red-500" />
          </div>
          <span className="text-xs text-zinc-600">Keep me signed in</span>
        </div>

        <button onClick={(e) => e.stopPropagation()} className="w-full py-4 bg-red-500 text-white text-sm font-medium hover:bg-red-600 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
          <span>Authenticate</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        {/* Divider */}
        <div className="flex items-center gap-4 py-2">
          <div className="flex-1 h-px bg-zinc-800" />
          <span className="text-[10px] text-zinc-700 uppercase tracking-wider">or</span>
          <div className="flex-1 h-px bg-zinc-800" />
        </div>

        {/* Social */}
        <div className="flex gap-3">
          <button onClick={(e) => e.stopPropagation()} className="flex-1 py-3.5 bg-[#141414] border border-zinc-800 flex items-center justify-center hover:border-zinc-700 transition-all">
            <svg className="w-[22px] h-[22px]" viewBox="0 0 24 24" fill="#71717a">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
          </button>
          <button onClick={(e) => e.stopPropagation()} className="flex-1 py-3.5 bg-[#141414] border border-zinc-800 flex items-center justify-center hover:border-zinc-700 transition-all">
            <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
          </button>
        </div>
      </div>

      {/* Bottom */}
      <div className="pt-6 text-center relative z-10">
        <p className="text-sm text-zinc-600">New member? <span className="text-red-500 font-medium cursor-pointer hover:text-red-400 transition-colors">Register now</span></p>
      </div>
    </div>
  );
};
const CarbonNoirAuthCode = `import React, {useState} from 'react';
import {View, Text, TextInput, TouchableOpacity, SafeAreaView} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

const AppleLogo = ({ size = 20, color = "#71717a" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
  </Svg>
);

const GoogleLogo = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <Path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <Path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <Path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </Svg>
);

const CarbonNoirAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <SafeAreaView className="flex-1 bg-[#0c0c0c]">
      <View className="flex-1 px-7 py-10">
        {/* Header */}
        <View className="mb-10 mt-4">
          <Text className="text-2xl font-medium text-white mb-2">Access Portal</Text>
          <Text className="text-sm text-zinc-600">Enter your credentials</Text>
        </View>
        
        {/* Form */}
        <View className="gap-5 flex-1">
          <View>
            <Text className="text-[10px] text-zinc-600 uppercase tracking-widest mb-3">Email Address</Text>
            <TextInput 
              placeholder="name@domain.com" 
              placeholderTextColor="#3f3f46" 
              className="py-4 px-4 bg-[#141414] border border-zinc-800 text-white text-sm" 
              keyboardType="email-address" 
            />
          </View>
          
          <View>
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-[10px] text-zinc-600 uppercase tracking-widest">Password</Text>
              <TouchableOpacity><Text className="text-[10px] text-red-500">Reset</Text></TouchableOpacity>
            </View>
            <View className="relative">
              <TextInput 
                secureTextEntry={!showPw} 
                placeholder="••••••••••••" 
                placeholderTextColor="#3f3f46" 
                className="py-4 px-4 pr-12 bg-[#141414] border border-zinc-800 text-white text-sm" 
              />
              <TouchableOpacity onPress={() => setShowPw(!showPw)} className="absolute right-4 top-1/2 -translate-y-1/2">
                <Ionicons name={showPw ? "eye-off" : "eye"} size={16} color="#3f3f46" />
              </TouchableOpacity>
            </View>
          </View>
          
          <View className="flex-row items-center gap-3">
            <View className="w-4 h-4 border border-zinc-700 items-center justify-center">
              <View className="w-2 h-2 bg-red-500" />
            </View>
            <Text className="text-xs text-zinc-600">Keep me signed in</Text>
          </View>
          
          <TouchableOpacity className="w-full py-4 bg-red-500 items-center flex-row justify-center gap-2">
            <Text className="text-white text-sm font-medium">Authenticate</Text>
            <Ionicons name="arrow-forward" size={16} color="white" />
          </TouchableOpacity>
          
          {/* Divider */}
          <View className="flex-row items-center gap-4 py-2">
            <View className="flex-1 h-px bg-zinc-800" />
            <Text className="text-[10px] text-zinc-700 uppercase tracking-wider">or</Text>
            <View className="flex-1 h-px bg-zinc-800" />
          </View>
          
          {/* Social buttons */}
          <View className="flex-row gap-3">
            <TouchableOpacity className="flex-1 py-3.5 bg-[#141414] border border-zinc-800 items-center justify-center">
              <AppleLogo size={20} color="#71717a" />
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 py-3.5 bg-[#141414] border border-zinc-800 items-center justify-center">
              <GoogleLogo size={18} />
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Bottom */}
        <Text className="text-sm text-zinc-600 text-center">New member? <Text className="text-red-500 font-medium">Register now</Text></Text>
      </View>
    </SafeAreaView>
  );
};
export default CarbonNoirAuth;`;

// Auth 6: Ocean Depth - Full Screen Deep Blue
const OceanDepthAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <div className="w-full h-full min-h-[580px] bg-gradient-to-b from-[#0f172a] via-[#0c1929] to-[#0a1628] flex flex-col px-7 py-10 relative overflow-hidden">
      {/* Wave patterns */}
      <div className="absolute bottom-0 left-0 right-0 h-40 opacity-10">
        <svg viewBox="0 0 400 80" preserveAspectRatio="none" className="w-full h-full">
          <path d="M0,40 Q50,20 100,40 T200,40 T300,40 T400,40 L400,80 L0,80 Z" fill="url(#wave)" />
          <defs>
            <linearGradient id="wave" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0ea5e9" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <div className="absolute top-20 right-0 w-60 h-60 bg-cyan-500/5 rounded-full blur-3xl" />

      {/* Header */}
      <div className="mb-10 relative z-10 mt-4">
        <h1 className="text-2xl font-medium text-white mb-2">Sign in</h1>
        <p className="text-sm text-slate-400">Access your secure dashboard</p>
      </div>

      {/* Form */}
      <div className="space-y-5 flex-1 relative z-10">
        <div>
          <label className="text-xs text-slate-500 mb-2 block font-medium">Email</label>
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 flex items-center gap-3 focus-within:border-cyan-500/50 transition-colors backdrop-blur-sm">
            <Mail className="w-4 h-4 text-slate-500" />
            <input type="email" placeholder="you@company.com" className="flex-1 bg-transparent text-white text-sm focus:outline-none placeholder:text-slate-600" onClick={(e) => e.stopPropagation()} />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs text-slate-500 font-medium">Password</label>
            <button className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors" onClick={(e) => e.stopPropagation()}>Forgot?</button>
          </div>
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 flex items-center gap-3 focus-within:border-cyan-500/50 transition-colors backdrop-blur-sm">
            <Lock className="w-4 h-4 text-slate-500" />
            <input type={showPw ? 'text' : 'password'} placeholder="Enter password" className="flex-1 bg-transparent text-white text-sm focus:outline-none placeholder:text-slate-600" onClick={(e) => e.stopPropagation()} />
            <button onClick={(e) => { e.stopPropagation(); setShowPw(!showPw); }} className="text-slate-500 hover:text-slate-400 transition-colors">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button onClick={(e) => e.stopPropagation()} className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-sm font-medium rounded-xl shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/30 active:scale-[0.98] transition-all">
          Continue
        </button>

        {/* Divider */}
        <div className="flex items-center gap-4 py-2">
          <div className="flex-1 h-px bg-slate-700/50" />
          <span className="text-xs text-slate-600">or continue with</span>
          <div className="flex-1 h-px bg-slate-700/50" />
        </div>

        {/* Social */}
        <div className="flex gap-3">
          <button onClick={(e) => e.stopPropagation()} className="flex-1 py-3.5 bg-slate-800/50 border border-slate-700/50 rounded-xl flex items-center justify-center gap-2 hover:bg-slate-700/50 transition-all backdrop-blur-sm">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#94a3b8">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
          </button>
          <button onClick={(e) => e.stopPropagation()} className="flex-1 py-3.5 bg-slate-800/50 border border-slate-700/50 rounded-xl flex items-center justify-center gap-2 hover:bg-slate-700/50 transition-all backdrop-blur-sm">
            <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
          </button>
        </div>
      </div>

      {/* Bottom */}
      <div className="pt-6 text-center relative z-10">
        <p className="text-sm text-slate-500">New to Neptune? <span className="text-cyan-400 font-medium cursor-pointer hover:text-cyan-300 transition-colors">Create account</span></p>
      </div>
    </div>
  );
};
const OceanDepthAuthCode = `import React, {useState} from 'react';
import {View, Text, TextInput, TouchableOpacity, SafeAreaView} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {Ionicons} from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

const AppleLogo = ({ size = 20, color = "#94a3b8" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
  </Svg>
);

const GoogleLogo = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <Path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <Path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <Path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </Svg>
);

const OceanDepthAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <LinearGradient colors={['#0f172a', '#0c1929', '#0a1628']} className="flex-1">
      <SafeAreaView className="flex-1 px-7 py-10">
        {/* Header */}
        <View className="mt-4 mb-8">
          <Text className="text-2xl font-medium text-white mb-2">Sign in</Text>
          <Text className="text-sm text-slate-400">Access your secure dashboard</Text>
        </View>
        
        {/* Form */}
        <View className="gap-5 flex-1">
          <View>
            <Text className="text-xs text-slate-500 mb-2 font-medium">Email</Text>
            <View className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 flex-row items-center gap-3">
              <Ionicons name="mail" size={16} color="#64748b" />
              <TextInput placeholder="you@company.com" placeholderTextColor="#475569" className="flex-1 text-white text-sm" keyboardType="email-address" />
            </View>
          </View>
          
          <View>
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-xs text-slate-500 font-medium">Password</Text>
              <TouchableOpacity><Text className="text-xs text-cyan-400">Forgot?</Text></TouchableOpacity>
            </View>
            <View className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 flex-row items-center gap-3">
              <Ionicons name="lock-closed" size={16} color="#64748b" />
              <TextInput secureTextEntry={!showPw} placeholder="Enter password" placeholderTextColor="#475569" className="flex-1 text-white text-sm" />
              <TouchableOpacity onPress={() => setShowPw(!showPw)}>
                <Ionicons name={showPw ? "eye-off" : "eye"} size={16} color="#64748b" />
              </TouchableOpacity>
            </View>
          </View>
          
          <TouchableOpacity className="rounded-xl overflow-hidden">
            <LinearGradient colors={['#06b6d4', '#3b82f6']} className="py-4 items-center">
              <Text className="text-white text-sm font-medium">Continue</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          {/* Divider */}
          <View className="flex-row items-center gap-4 py-2">
            <View className="flex-1 h-px bg-slate-700/50" />
            <Text className="text-xs text-slate-600">or continue with</Text>
            <View className="flex-1 h-px bg-slate-700/50" />
          </View>
          
          {/* Social buttons */}
          <View className="flex-row gap-3">
            <TouchableOpacity className="flex-1 py-3.5 bg-slate-800/50 border border-slate-700/50 rounded-xl items-center justify-center">
              <AppleLogo size={20} color="#94a3b8" />
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 py-3.5 bg-slate-800/50 border border-slate-700/50 rounded-xl items-center justify-center">
              <GoogleLogo size={18} />
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Bottom */}
        <Text className="text-sm text-slate-500 text-center">New to Neptune? <Text className="text-cyan-400 font-medium">Create account</Text></Text>
      </SafeAreaView>
    </LinearGradient>
  );
};
export default OceanDepthAuth;`;

// Auth 7: Sage Garden - Full Screen Natural
const SageGardenAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <div className="w-full h-full min-h-[580px] bg-[#f8faf5] flex flex-col px-7 py-10 relative overflow-hidden">
      {/* Decorative leaf pattern */}
      <div className="absolute top-0 right-0 w-48 h-48 opacity-10">
        <svg viewBox="0 0 100 100" className="w-full h-full fill-[#6b8f71]">
          <ellipse cx="70" cy="30" rx="35" ry="25" transform="rotate(45 70 30)" />
          <ellipse cx="50" cy="60" rx="30" ry="20" transform="rotate(-20 50 60)" />
        </svg>
      </div>
      <div className="absolute bottom-20 left-0 w-32 h-32 bg-[#6b8f71]/10 rounded-full blur-3xl" />

      {/* Header */}
      <div className="mb-10 relative z-10 mt-4">
        <h1 className="text-2xl font-light text-[#2d4030] mb-2">Hello again</h1>
        <p className="text-sm text-[#6b8f71]">Welcome back to your garden</p>
      </div>

      {/* Form */}
      <div className="space-y-5 flex-1 relative z-10">
        <div>
          <label className="text-xs text-[#6b8f71] mb-2 block font-medium">Email Address</label>
          <div className="bg-white border border-[#d4e4d6] rounded-xl p-4 flex items-center gap-3 focus-within:border-[#6b8f71] focus-within:ring-2 focus-within:ring-[#6b8f71]/10 transition-all">
            <Mail className="w-4 h-4 text-[#9cb89f]" />
            <input type="email" placeholder="you@email.com" className="flex-1 bg-transparent text-[#2d4030] text-sm focus:outline-none placeholder:text-[#b8ccba]" onClick={(e) => e.stopPropagation()} />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs text-[#6b8f71] font-medium">Password</label>
            <button className="text-xs text-[#6b8f71] hover:text-[#4d724f] transition-colors" onClick={(e) => e.stopPropagation()}>Forgot?</button>
          </div>
          <div className="bg-white border border-[#d4e4d6] rounded-xl p-4 flex items-center gap-3 focus-within:border-[#6b8f71] focus-within:ring-2 focus-within:ring-[#6b8f71]/10 transition-all">
            <Lock className="w-4 h-4 text-[#9cb89f]" />
            <input type={showPw ? 'text' : 'password'} placeholder="Enter password" className="flex-1 bg-transparent text-[#2d4030] text-sm focus:outline-none placeholder:text-[#b8ccba]" onClick={(e) => e.stopPropagation()} />
            <button onClick={(e) => { e.stopPropagation(); setShowPw(!showPw); }} className="text-[#9cb89f] hover:text-[#6b8f71] transition-colors">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button onClick={(e) => e.stopPropagation()} className="w-full py-4 bg-[#6b8f71] text-white text-sm font-medium rounded-xl hover:bg-[#5a7d5f] active:scale-[0.98] transition-all">
          Sign In
        </button>

        {/* Divider */}
        <div className="flex items-center gap-4 py-2">
          <div className="flex-1 h-px bg-[#d4e4d6]" />
          <span className="text-xs text-[#9cb89f]">or</span>
          <div className="flex-1 h-px bg-[#d4e4d6]" />
        </div>

        {/* Social */}
        <div className="flex gap-3">
          <button onClick={(e) => e.stopPropagation()} className="flex-1 py-3.5 bg-white border border-[#d4e4d6] rounded-xl flex items-center justify-center hover:bg-[#f0f5f0] transition-all">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#3d5a40">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
          </button>
          <button onClick={(e) => e.stopPropagation()} className="flex-1 py-3.5 bg-white border border-[#d4e4d6] rounded-xl flex items-center justify-center hover:bg-[#f0f5f0] transition-all">
            <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
          </button>
        </div>
      </div>

      {/* Bottom */}
      <div className="pt-6 text-center relative z-10">
        <p className="text-sm text-[#6b8f71]">New to Evergreen? <span className="text-[#3d5a40] font-medium cursor-pointer hover:underline">Join us</span></p>
      </div>
    </div>
  );
};
const SageGardenAuthCode = `import React, {useState} from 'react';
import {View, Text, TextInput, TouchableOpacity, SafeAreaView} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

const AppleLogo = ({ size = 20, color = "#3d5a40" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
  </Svg>
);

const GoogleLogo = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <Path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <Path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <Path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </Svg>
);

const SageGardenAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <SafeAreaView className="flex-1 bg-[#f8faf5]">
      <View className="flex-1 px-7 py-10">
        {/* Header */}
        <View className="mb-10 mt-4">
          <Text className="text-2xl font-light text-[#2d4030] mb-2">Hello again</Text>
          <Text className="text-sm text-[#6b8f71]">Welcome back to your garden</Text>
        </View>
        
        {/* Form */}
        <View className="gap-5 flex-1">
          <View>
            <Text className="text-xs text-[#6b8f71] mb-2 font-medium">Email Address</Text>
            <View className="bg-white border border-[#d4e4d6] rounded-xl p-4 flex-row items-center gap-3">
              <Ionicons name="mail" size={16} color="#9cb89f" />
              <TextInput placeholder="you@email.com" placeholderTextColor="#b8ccba" className="flex-1 text-[#2d4030] text-sm" keyboardType="email-address" />
            </View>
          </View>
          
          <View>
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-xs text-[#6b8f71] font-medium">Password</Text>
              <TouchableOpacity><Text className="text-xs text-[#6b8f71]">Forgot?</Text></TouchableOpacity>
            </View>
            <View className="bg-white border border-[#d4e4d6] rounded-xl p-4 flex-row items-center gap-3">
              <Ionicons name="lock-closed" size={16} color="#9cb89f" />
              <TextInput secureTextEntry={!showPw} placeholder="Enter password" placeholderTextColor="#b8ccba" className="flex-1 text-[#2d4030] text-sm" />
              <TouchableOpacity onPress={() => setShowPw(!showPw)}>
                <Ionicons name={showPw ? "eye-off" : "eye"} size={16} color="#9cb89f" />
              </TouchableOpacity>
            </View>
          </View>
          
          <TouchableOpacity className="w-full py-4 bg-[#6b8f71] rounded-xl items-center">
            <Text className="text-white text-sm font-medium">Sign In</Text>
          </TouchableOpacity>
          
          {/* Divider */}
          <View className="flex-row items-center gap-4 py-2">
            <View className="flex-1 h-px bg-[#d4e4d6]" />
            <Text className="text-xs text-[#9cb89f]">or</Text>
            <View className="flex-1 h-px bg-[#d4e4d6]" />
          </View>
          
          {/* Social buttons */}
          <View className="flex-row gap-3">
            <TouchableOpacity className="flex-1 py-3.5 bg-white border border-[#d4e4d6] rounded-xl items-center justify-center">
              <AppleLogo size={20} color="#3d5a40" />
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 py-3.5 bg-white border border-[#d4e4d6] rounded-xl items-center justify-center">
              <GoogleLogo size={18} />
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Bottom */}
        <Text className="text-sm text-[#6b8f71] text-center">New to Evergreen? <Text className="text-[#3d5a40] font-medium">Join us</Text></Text>
      </View>
    </SafeAreaView>
  );
};
export default SageGardenAuth;`;

// Auth 8: Neon Matrix - Full Screen Cyberpunk
const NeonMatrixAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <div className="w-full h-full min-h-[580px] bg-[#030303] flex flex-col px-7 py-10 relative overflow-hidden font-mono">
      {/* Scanlines overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,255,0,0.02)_50%)] bg-[length:100%_4px] pointer-events-none" />

      {/* Glowing orbs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-60 h-60 bg-green-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-0 w-40 h-40 bg-green-500/5 rounded-full blur-3xl" />

      {/* Header */}
      <div className="mb-10 relative z-10 mt-4">
        <h1 className="text-xl text-green-400 mb-2 tracking-wide">&gt; IDENTITY_VERIFICATION</h1>
        <p className="text-xs text-green-700">Initialize authentication protocol</p>
      </div>

      {/* Form */}
      <div className="space-y-5 flex-1 relative z-10">
        <div>
          <label className="text-[10px] text-green-600 tracking-widest mb-2 block">USER_EMAIL</label>
          <div className="border border-green-500/30 bg-green-900/10 p-4 focus-within:border-green-500/60 focus-within:bg-green-900/20 transition-all">
            <input type="email" placeholder="user@domain.net" className="w-full bg-transparent text-green-300 text-sm focus:outline-none placeholder:text-green-800" onClick={(e) => e.stopPropagation()} />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-[10px] text-green-600 tracking-widest">ACCESS_KEY</label>
            <button className="text-[10px] text-green-500 hover:text-green-400 transition-colors" onClick={(e) => e.stopPropagation()}>[RECOVER]</button>
          </div>
          <div className="border border-green-500/30 bg-green-900/10 p-4 focus-within:border-green-500/60 focus-within:bg-green-900/20 transition-all flex items-center gap-3">
            <input type={showPw ? 'text' : 'password'} placeholder="••••••••••••" className="flex-1 bg-transparent text-green-300 text-sm focus:outline-none placeholder:text-green-800" onClick={(e) => e.stopPropagation()} />
            <button onClick={(e) => { e.stopPropagation(); setShowPw(!showPw); }} className="text-green-700 hover:text-green-500 transition-colors">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button onClick={(e) => e.stopPropagation()} className="w-full py-4 bg-green-500 text-black text-sm font-bold tracking-widest hover:bg-green-400 hover:shadow-[0_0_40px_rgba(34,197,94,0.4)] active:scale-[0.98] transition-all">
          &gt; AUTHENTICATE_
        </button>

        {/* Divider */}
        <div className="flex items-center gap-4 py-2">
          <div className="flex-1 h-px bg-green-900" />
          <span className="text-[10px] text-green-800">ALT_ACCESS</span>
          <div className="flex-1 h-px bg-green-900" />
        </div>

        {/* Social */}
        <div className="flex gap-3">
          <button onClick={(e) => e.stopPropagation()} className="flex-1 py-3.5 border border-green-500/30 bg-green-900/10 flex items-center justify-center hover:border-green-500/50 hover:bg-green-900/20 transition-all">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#16a34a">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
          </button>
          <button onClick={(e) => e.stopPropagation()} className="flex-1 py-3.5 border border-green-500/30 bg-green-900/10 flex items-center justify-center hover:border-green-500/50 hover:bg-green-900/20 transition-all">
            <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
          </button>
        </div>
      </div>

      {/* Bottom */}
      <div className="pt-6 text-center relative z-10">
        <p className="text-xs text-green-700">[NEW_USER] <span className="text-green-500 cursor-pointer hover:text-green-400 transition-colors">REGISTER_ACCOUNT</span></p>
      </div>

      {/* Bottom accent line */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-green-500 to-transparent opacity-50" />
    </div>
  );
};
const NeonMatrixAuthCode = `import React, {useState} from 'react';
import {View, Text, TextInput, TouchableOpacity, SafeAreaView} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

const AppleLogo = ({ size = 20, color = "#16a34a" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
  </Svg>
);

const GoogleLogo = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <Path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <Path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <Path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </Svg>
);

const NeonMatrixAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <SafeAreaView className="flex-1 bg-[#030303]">
      <View className="flex-1 px-7 py-10">
        {/* Header */}
        <View className="mb-10 mt-4">
          <Text className="text-xl text-green-400 mb-2 tracking-wide font-mono">> IDENTITY_VERIFICATION</Text>
          <Text className="text-xs text-green-700 font-mono">Initialize authentication protocol</Text>
        </View>
        
        {/* Form */}
        <View className="gap-5 flex-1">
          <View>
            <Text className="text-[10px] text-green-600 tracking-widest mb-2 font-mono">USER_EMAIL</Text>
            <View className="border border-green-500/30 bg-green-900/10 p-4">
              <TextInput placeholder="user@domain.net" placeholderTextColor="#14532d" className="text-green-300 text-sm font-mono" keyboardType="email-address" />
            </View>
          </View>
          
          <View>
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-[10px] text-green-600 tracking-widest font-mono">ACCESS_KEY</Text>
              <TouchableOpacity><Text className="text-[10px] text-green-500 font-mono">[RECOVER]</Text></TouchableOpacity>
            </View>
            <View className="border border-green-500/30 bg-green-900/10 p-4 flex-row items-center gap-3">
              <TextInput secureTextEntry={!showPw} placeholder="••••••••••••" placeholderTextColor="#14532d" className="flex-1 text-green-300 text-sm font-mono" />
              <TouchableOpacity onPress={() => setShowPw(!showPw)}>
                <Ionicons name={showPw ? "eye-off" : "eye"} size={16} color="#166534" />
              </TouchableOpacity>
            </View>
          </View>
          
          <TouchableOpacity className="w-full py-4 bg-green-500 items-center">
            <Text className="text-black text-sm font-bold tracking-widest font-mono">> AUTHENTICATE_</Text>
          </TouchableOpacity>
          
          {/* Divider */}
          <View className="flex-row items-center gap-4 py-2">
            <View className="flex-1 h-px bg-green-900" />
            <Text className="text-[10px] text-green-800 font-mono">ALT_ACCESS</Text>
            <View className="flex-1 h-px bg-green-900" />
          </View>
          
          {/* Social buttons */}
          <View className="flex-row gap-3">
            <TouchableOpacity className="flex-1 py-3.5 border border-green-500/30 bg-green-900/10 items-center justify-center">
              <AppleLogo size={20} color="#16a34a" />
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 py-3.5 border border-green-500/30 bg-green-900/10 items-center justify-center">
              <GoogleLogo size={18} />
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Bottom */}
        <Text className="text-xs text-green-700 text-center font-mono">[NEW_USER] <Text className="text-green-500">REGISTER_ACCOUNT</Text></Text>
      </View>
    </SafeAreaView>
  );
};
export default NeonMatrixAuth;`;

// Auth 9: Amber Luxury - Full Screen Premium
const AmberLuxuryAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <div className="w-full h-full min-h-[580px] bg-gradient-to-b from-[#1a1612] via-[#141210] to-[#0d0b0a] flex flex-col px-7 py-10 relative overflow-hidden">
      {/* Gold glow effects */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-0 w-32 h-32 bg-amber-600/5 rounded-full blur-3xl" />

      {/* Header */}
      <div className="mb-10 relative z-10 mt-4">
        <h1 className="text-2xl font-light text-white mb-2">Welcome back</h1>
        <p className="text-sm text-amber-200/40">Sign in to your exclusive account</p>
      </div>

      {/* Form */}
      <div className="space-y-5 flex-1 relative z-10">
        <div>
          <label className="text-xs text-amber-200/50 mb-2 block font-medium">Email Address</label>
          <div className="bg-white/5 border border-amber-500/20 rounded-xl p-4 flex items-center gap-3 focus-within:border-amber-500/40 backdrop-blur-sm transition-all">
            <Mail className="w-4 h-4 text-amber-500/40" />
            <input type="email" placeholder="your@email.com" className="flex-1 bg-transparent text-white text-sm focus:outline-none placeholder:text-white/20" onClick={(e) => e.stopPropagation()} />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs text-amber-200/50 font-medium">Password</label>
            <button className="text-xs text-amber-500 hover:text-amber-400 transition-colors" onClick={(e) => e.stopPropagation()}>Forgot?</button>
          </div>
          <div className="bg-white/5 border border-amber-500/20 rounded-xl p-4 flex items-center gap-3 focus-within:border-amber-500/40 backdrop-blur-sm transition-all">
            <Lock className="w-4 h-4 text-amber-500/40" />
            <input type={showPw ? 'text' : 'password'} placeholder="Enter password" className="flex-1 bg-transparent text-white text-sm focus:outline-none placeholder:text-white/20" onClick={(e) => e.stopPropagation()} />
            <button onClick={(e) => { e.stopPropagation(); setShowPw(!showPw); }} className="text-amber-500/40 hover:text-amber-500 transition-colors">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button onClick={(e) => e.stopPropagation()} className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-black text-sm font-semibold rounded-xl shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 active:scale-[0.98] transition-all">
          Sign In
        </button>

        {/* Divider */}
        <div className="flex items-center gap-4 py-2">
          <div className="flex-1 h-px bg-amber-500/10" />
          <span className="text-xs text-amber-200/30">or</span>
          <div className="flex-1 h-px bg-amber-500/10" />
        </div>

        {/* Social */}
        <div className="flex gap-3">
          <button onClick={(e) => e.stopPropagation()} className="flex-1 py-3.5 bg-white/5 border border-amber-500/20 rounded-xl flex items-center justify-center hover:bg-white/10 hover:border-amber-500/30 transition-all">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="rgba(253,230,138,0.5)">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
          </button>
          <button onClick={(e) => e.stopPropagation()} className="flex-1 py-3.5 bg-white/5 border border-amber-500/20 rounded-xl flex items-center justify-center hover:bg-white/10 hover:border-amber-500/30 transition-all">
            <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
          </button>
        </div>
      </div>

      {/* Bottom */}
      <div className="pt-6 text-center relative z-10">
        <p className="text-sm text-amber-200/40">New member? <span className="text-amber-500 font-medium cursor-pointer hover:text-amber-400 transition-colors">Join Aurum</span></p>
      </div>
    </div>
  );
};
const AmberLuxuryAuthCode = `import React, {useState} from 'react';
import {View, Text, TextInput, TouchableOpacity, SafeAreaView} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {Ionicons} from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

const AppleLogo = ({ size = 20, color = "rgba(253,230,138,0.5)" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
  </Svg>
);

const GoogleLogo = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <Path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <Path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <Path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </Svg>
);

const AmberLuxuryAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <LinearGradient colors={['#1a1612', '#141210', '#0d0b0a']} className="flex-1">
      <SafeAreaView className="flex-1 px-7 py-10">
        {/* Header */}
        <View className="mb-10 mt-4">
          <Text className="text-2xl font-light text-white mb-2">Welcome back</Text>
          <Text className="text-sm text-amber-200/40">Sign in to your exclusive account</Text>
        </View>
        
        {/* Form */}
        <View className="gap-5 flex-1">
          <View>
            <Text className="text-xs text-amber-200/50 mb-2 font-medium">Email Address</Text>
            <View className="bg-white/5 border border-amber-500/20 rounded-xl p-4 flex-row items-center gap-3">
              <Ionicons name="mail" size={16} color="rgba(245,158,11,0.4)" />
              <TextInput placeholder="your@email.com" placeholderTextColor="rgba(255,255,255,0.2)" className="flex-1 text-white text-sm" keyboardType="email-address" />
            </View>
          </View>
          
          <View>
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-xs text-amber-200/50 font-medium">Password</Text>
              <TouchableOpacity><Text className="text-xs text-amber-500">Forgot?</Text></TouchableOpacity>
            </View>
            <View className="bg-white/5 border border-amber-500/20 rounded-xl p-4 flex-row items-center gap-3">
              <Ionicons name="lock-closed" size={16} color="rgba(245,158,11,0.4)" />
              <TextInput secureTextEntry={!showPw} placeholder="Enter password" placeholderTextColor="rgba(255,255,255,0.2)" className="flex-1 text-white text-sm" />
              <TouchableOpacity onPress={() => setShowPw(!showPw)}>
                <Ionicons name={showPw ? "eye-off" : "eye"} size={16} color="rgba(245,158,11,0.4)" />
              </TouchableOpacity>
            </View>
          </View>
          
          <TouchableOpacity className="rounded-xl overflow-hidden">
            <LinearGradient colors={['#f59e0b', '#d97706']} className="py-4 items-center">
              <Text className="text-black text-sm font-semibold">Sign In</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          {/* Divider */}
          <View className="flex-row items-center gap-4 py-2">
            <View className="flex-1 h-px bg-amber-500/10" />
            <Text className="text-xs text-amber-200/30">or</Text>
            <View className="flex-1 h-px bg-amber-500/10" />
          </View>
          
          {/* Social buttons */}
          <View className="flex-row gap-3">
            <TouchableOpacity className="flex-1 py-3.5 bg-white/5 border border-amber-500/20 rounded-xl items-center justify-center">
              <AppleLogo size={20} color="rgba(253,230,138,0.5)" />
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 py-3.5 bg-white/5 border border-amber-500/20 rounded-xl items-center justify-center">
              <GoogleLogo size={18} />
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Bottom */}
        <Text className="text-sm text-amber-200/40 text-center">New member? <Text className="text-amber-500 font-medium">Join Aurum</Text></Text>
      </SafeAreaView>
    </LinearGradient>
  );
};
export default AmberLuxuryAuth;`;

// Auth 10: Bauhaus Bold - Full Screen Brutalist
const BauhausBoldAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <div className="w-full h-full min-h-[580px] bg-white flex flex-col px-7 py-10 relative overflow-hidden">
      {/* Decorative shapes */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-400" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-black" />
      <div className="absolute top-40 left-0 w-4 h-40 bg-black" />

      {/* Logo */}
      <div className="flex items-center gap-3 mb-12 relative z-10">
        <div className="w-12 h-12 bg-black flex items-center justify-center">
          <div className="w-6 h-6 border-4 border-white" />
        </div>
        <span className="text-xs font-black uppercase tracking-[0.3em]">Block</span>
      </div>

      {/* Header */}
      <div className="mb-10 relative z-10">
        <h1 className="text-4xl font-black uppercase tracking-tight text-black mb-2">Login</h1>
        <p className="text-sm text-zinc-500 uppercase tracking-wider">Access your account</p>
      </div>

      {/* Form */}
      <div className="space-y-5 flex-1 relative z-10">
        <div>
          <label className="text-xs font-black uppercase tracking-wider block mb-2">Email</label>
          <input
            type="email"
            placeholder="YOUR@EMAIL.COM"
            className="w-full py-4 px-4 border-4 border-black text-sm font-bold uppercase tracking-wide focus:outline-none focus:bg-yellow-100 transition-colors placeholder:text-zinc-400"
            onClick={(e) => e.stopPropagation()}
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs font-black uppercase tracking-wider">Password</label>
            <button className="text-xs font-bold uppercase tracking-wider hover:underline" onClick={(e) => e.stopPropagation()}>Forgot?</button>
          </div>
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              placeholder="••••••••"
              className="w-full py-4 px-4 pr-12 border-4 border-black text-sm font-bold focus:outline-none focus:bg-yellow-100 transition-colors placeholder:text-zinc-400"
              onClick={(e) => e.stopPropagation()}
            />
            <button onClick={(e) => { e.stopPropagation(); setShowPw(!showPw); }} className="absolute right-4 top-1/2 -translate-y-1/2 text-black hover:text-zinc-600 transition-colors">
              {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <button onClick={(e) => e.stopPropagation()} className="w-full py-4 bg-black text-white text-sm font-black uppercase tracking-widest hover:bg-zinc-800 active:translate-x-1 active:translate-y-1 transition-all shadow-[4px_4px_0px_0px_rgba(250,204,21,1)]">
          → Enter
        </button>

        {/* Divider */}
        <div className="flex items-center gap-4 py-2">
          <div className="flex-1 h-1 bg-black" />
          <span className="text-xs font-black uppercase">Or</span>
          <div className="flex-1 h-1 bg-black" />
        </div>

        {/* Social */}
        <div className="flex gap-3">
          <button onClick={(e) => e.stopPropagation()} className="flex-1 py-3.5 border-4 border-black flex items-center justify-center hover:bg-yellow-100 transition-colors">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#000000">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
          </button>
          <button onClick={(e) => e.stopPropagation()} className="flex-1 py-3.5 border-4 border-black flex items-center justify-center hover:bg-yellow-100 transition-colors">
            <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
          </button>
        </div>
      </div>

      {/* Bottom */}
      <div className="pt-6 relative z-10">
        <div className="flex justify-between items-center text-xs font-black uppercase tracking-wider">
          <span className="text-zinc-500">New here?</span>
          <span className="cursor-pointer hover:underline">Register →</span>
        </div>
      </div>
    </div>
  );
};
const BauhausBoldAuthCode = `import React, {useState} from 'react';
import {View, Text, TextInput, TouchableOpacity, SafeAreaView} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

const AppleLogo = ({ size = 20, color = "#000000" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
  </Svg>
);

const GoogleLogo = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <Path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <Path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <Path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </Svg>
);

const BauhausBoldAuth = () => {
  const [showPw, setShowPw] = useState(false);
  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Decorative shapes */}
      <View className="absolute top-0 right-0 w-32 h-32 bg-yellow-400" />
      <View className="absolute bottom-0 left-0 w-24 h-24 bg-black" />
      
      <View className="flex-1 px-7 py-10">
        {/* Header */}
        <View className="mb-10 mt-4">
          <Text className="text-4xl font-black uppercase tracking-tight text-black mb-2">Login</Text>
          <Text className="text-sm text-zinc-500 uppercase tracking-wider">Access your account</Text>
        </View>
        
        {/* Form */}
        <View className="gap-5 flex-1">
          <View>
            <Text className="text-xs font-black uppercase tracking-wider mb-2">Email</Text>
            <TextInput 
              placeholder="YOUR@EMAIL.COM" 
              placeholderTextColor="#a1a1aa" 
              className="py-4 px-4 border-4 border-black text-sm font-bold uppercase tracking-wide" 
              keyboardType="email-address" 
            />
          </View>
          
          <View>
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-xs font-black uppercase tracking-wider">Password</Text>
              <TouchableOpacity><Text className="text-xs font-bold uppercase tracking-wider">Forgot?</Text></TouchableOpacity>
            </View>
            <View className="relative">
              <TextInput 
                secureTextEntry={!showPw} 
                placeholder="••••••••" 
                placeholderTextColor="#a1a1aa" 
                className="py-4 px-4 pr-12 border-4 border-black text-sm font-bold" 
              />
              <TouchableOpacity onPress={() => setShowPw(!showPw)} className="absolute right-4 top-1/2 -translate-y-1/2">
                <Ionicons name={showPw ? "eye-off" : "eye"} size={20} color="black" />
              </TouchableOpacity>
            </View>
          </View>
          
          <TouchableOpacity className="w-full py-4 bg-black items-center" style={{ shadowColor: '#facc15', shadowOffset: { width: 4, height: 4 }, shadowOpacity: 1, shadowRadius: 0 }}>
            <Text className="text-white text-sm font-black uppercase tracking-widest">→ Enter</Text>
          </TouchableOpacity>
          
          {/* Divider */}
          <View className="flex-row items-center gap-4 py-2">
            <View className="flex-1 h-1 bg-black" />
            <Text className="text-xs font-black uppercase">Or</Text>
            <View className="flex-1 h-1 bg-black" />
          </View>
          
          {/* Social buttons */}
          <View className="flex-row gap-3">
            <TouchableOpacity className="flex-1 py-3.5 border-4 border-black items-center justify-center">
              <AppleLogo size={20} color="#000000" />
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 py-3.5 border-4 border-black items-center justify-center">
              <GoogleLogo size={18} />
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Bottom */}
        <View className="flex-row justify-between items-center">
          <Text className="text-xs font-black uppercase tracking-wider text-zinc-500">New here?</Text>
          <TouchableOpacity><Text className="text-xs font-black uppercase tracking-wider">Register →</Text></TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};
export default BauhausBoldAuth;`;

// Legacy Auth Components
const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <div className="w-full max-w-sm bg-white rounded-2xl p-8 shadow-xl border border-zinc-100 break-inside-avoid mb-8">
      <div className="mb-8 text-center">
        <div className="w-12 h-12 mx-auto mb-4 bg-black rounded-xl flex items-center justify-center">
          <Zap className="w-6 h-6 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-zinc-900">Welcome back</h2>
        <p className="text-sm text-zinc-500 mt-1">Sign in to your account</p>
      </div>
      <div className="space-y-4">
        <div>
          <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Email</label>
          <div className="mt-1.5 relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input type="email" placeholder="you@example.com" className="w-full pl-11 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all" onClick={(e) => e.stopPropagation()} />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Password</label>
          <div className="mt-1.5 relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input type={showPassword ? 'text' : 'password'} placeholder="••••••••" className="w-full pl-11 pr-11 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all" onClick={(e) => e.stopPropagation()} />
            <button onClick={(e) => { e.stopPropagation(); setShowPassword(!showPassword); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600">
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>
        <button onClick={(e) => e.stopPropagation()} className="w-full h-12 bg-black text-white font-medium rounded-xl hover:bg-zinc-800 active:scale-[0.98] transition-all">Sign In</button>
      </div>
      <div className="mt-6 pt-6 border-t border-zinc-100 text-center">
        <p className="text-sm text-zinc-500">Don't have an account? <span className="text-black font-medium cursor-pointer hover:underline">Sign up</span></p>
      </div>
    </div>
  );
};
const LoginFormCode = `const LoginForm = () => <div className="bg-white rounded-2xl p-8 shadow-xl">...</div>; `;

const SocialLoginForm = () => {
  return (
    <div className="w-full max-w-sm bg-zinc-950 rounded-2xl p-8 border border-zinc-800 break-inside-avoid mb-8">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold text-white">Get Started</h2>
        <p className="text-sm text-zinc-400 mt-1">Create your account</p>
      </div>
      <div className="space-y-3">
        {[{ icon: Apple, label: 'Continue with Apple', bg: 'bg-white text-black' },
        { icon: Chrome, label: 'Continue with Google', bg: 'bg-zinc-800 text-white border border-zinc-700' }].map((item) => (
          <button key={item.label} onClick={(e) => e.stopPropagation()} className={`w - full h - 12 ${item.bg} font - medium rounded - xl flex items - center justify - center gap - 3 hover: opacity - 90 active: scale - [0.98] transition - all`}>
            <item.icon className="w-5 h-5" />{item.label}
          </button>
        ))}
      </div>
      <div className="my-6 flex items-center gap-4">
        <div className="flex-1 h-px bg-zinc-800" />
        <span className="text-xs text-zinc-500">or</span>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>
      <button onClick={(e) => e.stopPropagation()} className="w-full h-12 bg-gradient-to-r from-violet-600 to-pink-600 text-white font-medium rounded-xl hover:opacity-90 active:scale-[0.98] transition-all">Sign up with Email</button>
    </div>
  );
};
const SocialLoginFormCode = `const SocialLoginForm = () => <div className="bg-zinc-950 rounded-2xl p-8">...</div>; `;

// Auth 11: TE Calculator - Retro Calculator Inspired Auth (Bone/Cyan Theme)
const TECalcAuth = () => {
  const [showPw, setShowPw] = useState(false);
  const [inputFocus, setInputFocus] = useState(null);

  return (
    <div className="w-full h-full min-h-[580px] bg-[#e8e4db] flex flex-col relative overflow-hidden font-mono">
      {/* Subtle texture overlay */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiMwMDAiIGZpbGwtb3BhY2l0eT0iMC4wMiIvPjwvc3ZnPg==')] pointer-events-none" />

      {/* Top Strip */}
      <div className="bg-[#1a1a1a] h-2" />

      {/* Header */}
      <div className="px-6 pt-6 pb-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#00b4b4] rounded-full flex items-center justify-center shadow-lg">
              <div className="w-4 h-4 bg-[#e8e4db] rounded-sm" />
            </div>
            <span className="text-[10px] text-[#1a1a1a] font-bold tracking-[0.3em] uppercase">CALC-ID</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-[#00b4b4]" />
            <div className="w-2 h-2 rounded-full bg-[#ffa500]" />
            <div className="w-2 h-2 rounded-full bg-[#ff4757]" />
          </div>
        </div>

        {/* LCD Display */}
        <div className="bg-[#a8c8a8] border-4 border-[#1a1a1a] p-4 shadow-[inset_2px_2px_8px_rgba(0,0,0,0.2)]">
          <div className="flex items-center justify-between">
            <div className="text-[#2d4a2d] font-bold text-lg tracking-wider">SIGN IN</div>
            <div className="flex gap-1">
              {['S', 'E', 'C'].map((c, i) => (
                <div key={i} className="w-5 h-5 bg-[#2d4a2d]/20 flex items-center justify-center text-[8px] text-[#2d4a2d] font-bold">
                  {c}
                </div>
              ))}
            </div>
          </div>
          <div className="text-[10px] text-[#2d4a2d]/70 mt-1 tracking-widest">» ENTER_CREDENTIALS</div>
        </div>
      </div>

      {/* Form */}
      <div className="flex-1 px-6 space-y-4">
        {/* Email Input */}
        <div className={`bg-white border-4 transition-colors ${inputFocus === 'email' ? 'border-[#00b4b4]' : 'border-[#1a1a1a]'}`}>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-[#1a1a1a]">
            <span className="text-[9px] text-white font-bold tracking-[0.2em] uppercase">USER</span>
          </div>
          <div className="flex items-center p-3 gap-3">
            <div className="w-8 h-8 bg-[#00b4b4] rounded flex items-center justify-center">
              <Mail className="w-4 h-4 text-white" />
            </div>
            <input
              type="email"
              placeholder="email@domain.com"
              className="flex-1 bg-transparent text-[#1a1a1a] text-sm focus:outline-none placeholder:text-[#c0bdb4] font-mono tracking-wide"
              onClick={(e) => e.stopPropagation()}
              onFocus={() => setInputFocus('email')}
              onBlur={() => setInputFocus(null)}
            />
          </div>
        </div>

        {/* Password Input */}
        <div className={`bg-white border-4 transition-colors ${inputFocus === 'password' ? 'border-[#00b4b4]' : 'border-[#1a1a1a]'}`}>
          <div className="flex items-center justify-between px-3 py-1.5 bg-[#1a1a1a]">
            <span className="text-[9px] text-white font-bold tracking-[0.2em] uppercase">PASS</span>
            <button onClick={(e) => e.stopPropagation()} className="text-[8px] text-[#00b4b4] font-bold tracking-wider uppercase hover:underline">RESET</button>
          </div>
          <div className="flex items-center p-3 gap-3">
            <div className="w-8 h-8 bg-[#ffa500] rounded flex items-center justify-center">
              <Lock className="w-4 h-4 text-white" />
            </div>
            <input
              type={showPw ? 'text' : 'password'}
              placeholder="••••••••"
              className="flex-1 bg-transparent text-[#1a1a1a] text-sm focus:outline-none placeholder:text-[#c0bdb4] font-mono tracking-widest"
              onClick={(e) => e.stopPropagation()}
              onFocus={() => setInputFocus('password')}
              onBlur={() => setInputFocus(null)}
            />
            <button onClick={(e) => { e.stopPropagation(); setShowPw(!showPw); }} className="text-[#1a1a1a]/40 hover:text-[#00b4b4] transition-colors">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <button
          onClick={(e) => e.stopPropagation()}
          className="w-full h-14 bg-[#00b4b4] border-4 border-[#1a1a1a] flex items-center justify-center gap-3 hover:bg-[#00a0a0] active:translate-y-0.5 transition-all shadow-[4px_4px_0px_0px_rgba(26,26,26,1)]"
        >
          <span className="text-white text-sm font-bold uppercase tracking-[0.3em]">Enter</span>
          <ArrowRight className="w-4 h-4 text-white" />
        </button>

        {/* Keypad Style Divider */}
        <div className="flex items-center gap-2 py-2">
          <div className="flex-1 flex gap-1">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex-1 h-1 bg-[#1a1a1a]" />
            ))}
          </div>
          <span className="text-[9px] text-[#1a1a1a] font-bold tracking-widest px-2">ALT</span>
          <div className="flex-1 flex gap-1">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex-1 h-1 bg-[#1a1a1a]" />
            ))}
          </div>
        </div>

        {/* Social Buttons */}
        <div className="flex gap-3">
          <button onClick={(e) => e.stopPropagation()} className="flex-1 h-12 bg-[#1a1a1a] border-4 border-[#1a1a1a] flex items-center justify-center gap-2 hover:bg-zinc-800 active:translate-y-0.5 transition-all">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="white">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
          </button>
          <button onClick={(e) => e.stopPropagation()} className="flex-1 h-12 bg-white border-4 border-[#1a1a1a] flex items-center justify-center gap-2 hover:bg-zinc-50 active:translate-y-0.5 transition-all">
            <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
          </button>
          <button onClick={(e) => e.stopPropagation()} className="flex-1 h-12 bg-[#ffa500] border-4 border-[#1a1a1a] flex items-center justify-center gap-2 hover:bg-[#ff9500] active:translate-y-0.5 transition-all">
            <span className="text-[9px] text-white font-bold tracking-wider">NEW</span>
          </button>
        </div>
      </div>

      {/* Bottom Panel */}
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex gap-1">
          {['C', 'E', '±', '÷'].map((key, i) => (
            <div key={i} className="w-8 h-8 bg-[#1a1a1a] rounded-sm flex items-center justify-center text-[10px] text-white font-bold cursor-pointer hover:bg-zinc-800 transition-colors">
              {key}
            </div>
          ))}
        </div>
        <div className="text-[8px] text-[#1a1a1a]/50 font-bold tracking-[0.2em]">v1.0.0</div>
      </div>

      {/* Bottom Strip */}
      <div className="bg-[#1a1a1a] h-2" />
    </div>
  );
};
const TECalcAuthCode = `import React, {useState} from 'react';
import {View, Text, TextInput, TouchableOpacity, SafeAreaView} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

const AppleLogo = ({ size = 16, color = "white" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
  </Svg>
);

const GoogleLogo = ({ size = 16 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <Path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <Path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <Path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </Svg>
);

const TECalcAuth = () => {
  const [showPw, setShowPw] = useState(false);
  const [inputFocus, setInputFocus] = useState(null);
  
  return (
    <SafeAreaView className="flex-1 bg-[#e8e4db]">
      {/* Top Strip */}
      <View className="bg-[#1a1a1a] h-2" />
      
      {/* Header */}
      <View className="px-6 pt-6 pb-4">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center gap-2">
            <View className="w-8 h-8 bg-[#00b4b4] rounded-full items-center justify-center shadow-lg">
              <View className="w-4 h-4 bg-[#e8e4db] rounded-sm" />
            </View>
            <Text className="text-[10px] text-[#1a1a1a] font-bold tracking-[3px] uppercase">CALC-ID</Text>
          </View>
          <View className="flex-row items-center gap-1">
            <View className="w-2 h-2 rounded-full bg-[#00b4b4]" />
            <View className="w-2 h-2 rounded-full bg-[#ffa500]" />
            <View className="w-2 h-2 rounded-full bg-[#ff4757]" />
          </View>
        </View>
        
        {/* LCD Display */}
        <View className="bg-[#a8c8a8] border-4 border-[#1a1a1a] p-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-[#2d4a2d] font-bold text-lg tracking-wider">SIGN IN</Text>
            <View className="flex-row gap-1">
              {['S', 'E', 'C'].map((c, i) => (
                <View key={i} className="w-5 h-5 bg-[#2d4a2d]/20 items-center justify-center">
                  <Text className="text-[8px] text-[#2d4a2d] font-bold">{c}</Text>
                </View>
              ))}
            </View>
          </View>
          <Text className="text-[10px] text-[#2d4a2d]/70 mt-1 tracking-widest">» ENTER_CREDENTIALS</Text>
        </View>
      </View>

      {/* Form */}
      <View className="flex-1 px-6 gap-4">
        {/* Email Input */}
        <View className="bg-white border-4 border-[#1a1a1a]">
          <View className="flex-row items-center gap-2 px-3 py-1.5 bg-[#1a1a1a]">
            <Text className="text-[9px] text-white font-bold tracking-[2px] uppercase">USER</Text>
          </View>
          <View className="flex-row items-center p-3 gap-3">
            <View className="w-8 h-8 bg-[#00b4b4] rounded items-center justify-center">
              <Ionicons name="mail" size={16} color="white" />
            </View>
            <TextInput 
              placeholder="email@domain.com" 
              placeholderTextColor="#c0bdb4" 
              className="flex-1 text-[#1a1a1a] text-sm tracking-wide" 
              keyboardType="email-address" 
            />
          </View>
        </View>

        {/* Password Input */}
        <View className="bg-white border-4 border-[#1a1a1a]">
          <View className="flex-row items-center justify-between px-3 py-1.5 bg-[#1a1a1a]">
            <Text className="text-[9px] text-white font-bold tracking-[2px] uppercase">PASS</Text>
            <TouchableOpacity><Text className="text-[8px] text-[#00b4b4] font-bold tracking-wider uppercase">RESET</Text></TouchableOpacity>
          </View>
          <View className="flex-row items-center p-3 gap-3">
            <View className="w-8 h-8 bg-[#ffa500] rounded items-center justify-center">
              <Ionicons name="lock-closed" size={16} color="white" />
            </View>
            <TextInput 
              secureTextEntry={!showPw} 
              placeholder="••••••••" 
              placeholderTextColor="#c0bdb4" 
              className="flex-1 text-[#1a1a1a] text-sm tracking-widest" 
            />
            <TouchableOpacity onPress={() => setShowPw(!showPw)}>
              <Ionicons name={showPw ? "eye-off" : "eye"} size={16} color="#c0bdb4" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Submit */}
        <TouchableOpacity className="h-14 bg-[#00b4b4] border-4 border-[#1a1a1a] flex-row items-center justify-center gap-3" style={{ shadowColor: '#1a1a1a', shadowOffset: { width: 4, height: 4 }, shadowOpacity: 1, shadowRadius: 0 }}>
          <Text className="text-white text-sm font-bold uppercase tracking-[3px]">Enter</Text>
          <Ionicons name="arrow-forward" size={16} color="white" />
        </TouchableOpacity>

        {/* Social Buttons */}
        <View className="flex-row gap-3">
          <TouchableOpacity className="flex-1 h-12 bg-[#1a1a1a] border-4 border-[#1a1a1a] items-center justify-center">
            <AppleLogo size={16} color="white" />
          </TouchableOpacity>
          <TouchableOpacity className="flex-1 h-12 bg-white border-4 border-[#1a1a1a] items-center justify-center">
            <GoogleLogo size={16} />
          </TouchableOpacity>
          <TouchableOpacity className="flex-1 h-12 bg-[#ffa500] border-4 border-[#1a1a1a] items-center justify-center">
            <Text className="text-[9px] text-white font-bold tracking-wider">NEW</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Bottom Panel */}
      <View className="px-6 py-4 flex-row items-center justify-between">
        <View className="flex-row gap-1">
          {['C', 'E', '±', '÷'].map((key, i) => (
            <TouchableOpacity key={i} className="w-8 h-8 bg-[#1a1a1a] rounded-sm items-center justify-center">
              <Text className="text-[10px] text-white font-bold">{key}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text className="text-[8px] text-[#1a1a1a]/50 font-bold tracking-[2px]">v1.0.0</Text>
      </View>
      
      {/* Bottom Strip */}
      <View className="bg-[#1a1a1a] h-2" />
    </SafeAreaView>
  );
};
export default TECalcAuth;`;

// Auth 12: TE Pocket Operator - Hardware Inspired Auth
const TEPocketOpAuth = () => {
  const [showPw, setShowPw] = useState(false);
  const [vuLevel, setVuLevel] = useState([3, 5, 7, 4, 6, 8, 5, 3]);

  // Animate VU meter
  useEffect(() => {
    const interval = setInterval(() => {
      setVuLevel(prev => prev.map(() => Math.floor(Math.random() * 8) + 1));
    }, 200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full h-full min-h-[580px] bg-[#f5f0e6] flex flex-col relative overflow-hidden font-mono">
      {/* Top panel - product label */}
      <div className="bg-[#1a1a1a] px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex gap-0.5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex flex-col-reverse gap-0.5">
                {[...Array(8)].map((_, j) => (
                  <div
                    key={j}
                    className={`w-1 h-1 rounded-full transition-colors duration-100 ${j < vuLevel[i] ? (j > 5 ? 'bg-red-500' : j > 3 ? 'bg-yellow-400' : 'bg-green-400') : 'bg-zinc-800'}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="text-[9px] text-zinc-500 tracking-[0.3em] uppercase">PO-AUTH</div>

      </div>

      {/* LCD Display Area */}
      <div className="mx-5 mt-5 bg-[#c4cfa3] border-4 border-[#1a1a1a] p-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.03)_50%)] bg-[length:100%_4px] pointer-events-none" />
        <div className="text-[#2a3320] text-center relative z-10">
          <div className="text-lg font-bold tracking-wider mb-1">AUTHENTICATE</div>
          <div className="text-[10px] tracking-widest opacity-70">ENTER CREDENTIALS</div>
        </div>
      </div>

      {/* Form Module */}
      <div className="flex-1 px-5 py-4 space-y-3">
        {/* Email Field */}
        <div className="bg-white border-4 border-[#1a1a1a] relative">
          <div className="absolute -top-2.5 left-3 bg-[#f5f0e6] px-2">
            <span className="text-[9px] text-[#1a1a1a] font-bold tracking-[0.2em] uppercase">User ID</span>
          </div>
          <div className="flex items-center p-3">
            <Mail className="w-4 h-4 text-zinc-400 mr-3" />
            <input
              type="email"
              placeholder="EMAIL@ADDRESS.COM"
              className="flex-1 bg-transparent text-[#1a1a1a] text-sm focus:outline-none placeholder:text-zinc-300 font-mono tracking-wide uppercase"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="bg-white border-4 border-[#1a1a1a] relative">
          <div className="absolute -top-2.5 left-3 bg-[#f5f0e6] px-2">
            <span className="text-[9px] text-[#1a1a1a] font-bold tracking-[0.2em] uppercase">Access Key</span>
          </div>
          <div className="absolute -top-2.5 right-3 bg-[#f5f0e6] px-2">
            <button onClick={(e) => e.stopPropagation()} className="text-[8px] text-orange-500 font-bold tracking-wider uppercase hover:underline">Reset</button>
          </div>
          <div className="flex items-center p-3">
            <Lock className="w-4 h-4 text-zinc-400 mr-3" />
            <input
              type={showPw ? 'text' : 'password'}
              placeholder="••••••••••••"
              className="flex-1 bg-transparent text-[#1a1a1a] text-sm focus:outline-none placeholder:text-zinc-300 font-mono tracking-widest"
              onClick={(e) => e.stopPropagation()}
            />
            <button onClick={(e) => { e.stopPropagation(); setShowPw(!showPw); }} className="text-zinc-400 hover:text-[#1a1a1a] transition-colors">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Auth Button */}
        <button
          onClick={(e) => e.stopPropagation()}
          className="w-full h-14 bg-orange-500 border-4 border-[#1a1a1a] flex items-center justify-center gap-3 hover:bg-orange-400 active:translate-y-0.5 transition-all shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] hover:shadow-[2px_2px_0px_0px_rgba(26,26,26,1)]"
        >
          <span className="text-[#1a1a1a] text-sm font-bold uppercase tracking-[0.25em]">Connect</span>
          <ArrowRight className="w-4 h-4 text-[#1a1a1a]" />
        </button>

        {/* Hardware Button Row */}
        <div className="flex gap-3 pt-2">
          <button onClick={(e) => e.stopPropagation()} className="flex-1 h-12 bg-[#1a1a1a] border-4 border-[#1a1a1a] flex items-center justify-center gap-2 hover:bg-zinc-800 active:translate-y-0.5 transition-all">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="white">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
            <span className="text-[9px] text-white uppercase tracking-wider font-bold">Apple</span>
          </button>
          <button onClick={(e) => e.stopPropagation()} className="flex-1 h-12 bg-white border-4 border-[#1a1a1a] flex items-center justify-center gap-2 hover:bg-zinc-50 active:translate-y-0.5 transition-all">
            <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
            <span className="text-[9px] text-[#1a1a1a] uppercase tracking-wider font-bold">Google</span>
          </button>
        </div>
      </div>

      {/* Bottom Panel */}
      <div className="bg-[#1a1a1a] px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex gap-1">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="w-6 h-6 bg-zinc-800 border border-zinc-700 rounded-sm flex items-center justify-center text-[9px] text-zinc-500 font-bold hover:bg-zinc-700 transition-colors cursor-pointer">
                {n}
              </div>
            ))}
          </div>
        </div>
        <button onClick={(e) => e.stopPropagation()} className="text-[9px] text-orange-500 uppercase tracking-wider hover:text-orange-400 transition-colors flex items-center gap-1">
          New User <ChevronRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
const TEPocketOpAuthCode = `import React, {useState, useEffect} from 'react';
import {View, Text, TextInput, TouchableOpacity, SafeAreaView, Animated} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

const AppleLogo = ({ size = 16, color = "white" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
  </Svg>
);

const GoogleLogo = ({ size = 16 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <Path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <Path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <Path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </Svg>
);

const TEPocketOpAuth = () => {
  const [showPw, setShowPw] = useState(false);
  const [vuLevel, setVuLevel] = useState([3, 5, 7, 4, 6, 8, 5, 3]);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setVuLevel(prev => prev.map(() => Math.floor(Math.random() * 8) + 1));
    }, 200);
    return () => clearInterval(interval);
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-[#f5f0e6]">
      {/* Top panel */}
      <View className="bg-[#1a1a1a] px-5 py-3 flex-row items-center justify-between">
        <View className="flex-row gap-0.5">
          {[...Array(8)].map((_, i) => (
            <View key={i} className="flex-col-reverse gap-0.5">
              {[...Array(8)].map((_, j) => (
                <View key={j} className={\`w-1 h-1 rounded-full \${j < vuLevel[i] ? (j > 5 ? 'bg-red-500' : j > 3 ? 'bg-yellow-400' : 'bg-green-400') : 'bg-zinc-800'}\`} />
              ))}
            </View>
          ))}
        </View>
        <Text className="text-[9px] text-zinc-500 tracking-[3px] uppercase">PO-AUTH</Text>
        
      </View>

      {/* LCD Display */}
      <View className="mx-5 mt-5 bg-[#c4cfa3] border-4 border-[#1a1a1a] p-4">
        <Text className="text-[#2a3320] text-lg font-bold tracking-wider text-center mb-1">AUTHENTICATE</Text>
        <Text className="text-[#2a3320] text-[10px] tracking-widest text-center opacity-70">ENTER CREDENTIALS</Text>
      </View>

      {/* Form */}
      <View className="flex-1 px-5 py-4 gap-3">
        {/* Email */}
        <View className="bg-white border-4 border-[#1a1a1a] relative">
          <View className="absolute -top-2.5 left-3 bg-[#f5f0e6] px-2">
            <Text className="text-[9px] text-[#1a1a1a] font-bold tracking-[2px] uppercase">User ID</Text>
          </View>
          <View className="flex-row items-center p-3">
            <Ionicons name="mail" size={16} color="#a1a1aa" style={{ marginRight: 12 }} />
            <TextInput placeholder="EMAIL@ADDRESS.COM" placeholderTextColor="#d4d4d8" className="flex-1 text-[#1a1a1a] text-sm tracking-wide uppercase" keyboardType="email-address" />
          </View>
        </View>

        {/* Password */}
        <View className="bg-white border-4 border-[#1a1a1a] relative">
          <View className="absolute -top-2.5 left-3 bg-[#f5f0e6] px-2">
            <Text className="text-[9px] text-[#1a1a1a] font-bold tracking-[2px] uppercase">Access Key</Text>
          </View>
          <View className="flex-row items-center p-3">
            <Ionicons name="lock-closed" size={16} color="#a1a1aa" style={{ marginRight: 12 }} />
            <TextInput secureTextEntry={!showPw} placeholder="••••••••••••" placeholderTextColor="#d4d4d8" className="flex-1 text-[#1a1a1a] text-sm tracking-widest" />
            <TouchableOpacity onPress={() => setShowPw(!showPw)}>
              <Ionicons name={showPw ? "eye-off" : "eye"} size={16} color="#a1a1aa" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Auth Button */}
        <TouchableOpacity className="h-14 bg-orange-500 border-4 border-[#1a1a1a] flex-row items-center justify-center gap-3" style={{ shadowColor: '#1a1a1a', shadowOffset: { width: 4, height: 4 }, shadowOpacity: 1, shadowRadius: 0 }}>
          <Text className="text-[#1a1a1a] text-sm font-bold uppercase tracking-[2.5px]">Connect</Text>
          <Ionicons name="arrow-forward" size={16} color="#1a1a1a" />
        </TouchableOpacity>

        {/* Social buttons */}
        <View className="flex-row gap-3 pt-2">
          <TouchableOpacity className="flex-1 h-12 bg-[#1a1a1a] border-4 border-[#1a1a1a] flex-row items-center justify-center gap-2">
            <AppleLogo size={16} color="white" />
            <Text className="text-[9px] text-white uppercase tracking-wider font-bold">Apple</Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-1 h-12 bg-white border-4 border-[#1a1a1a] flex-row items-center justify-center gap-2">
            <GoogleLogo size={16} />
            <Text className="text-[9px] text-[#1a1a1a] uppercase tracking-wider font-bold">Google</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Bottom Panel */}
      <View className="bg-[#1a1a1a] px-5 py-4 flex-row items-center justify-between">
        <View className="flex-row gap-1">
          {[1, 2, 3, 4].map(n => (
            <TouchableOpacity key={n} className="w-6 h-6 bg-zinc-800 border border-zinc-700 rounded-sm items-center justify-center">
              <Text className="text-[9px] text-zinc-500 font-bold">{n}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity className="flex-row items-center gap-1">
          <Text className="text-[9px] text-orange-500 uppercase tracking-wider">New User</Text>
          <Ionicons name="chevron-forward" size={12} color="#f97316" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};
export default TEPocketOpAuth;`;

export const authComponents = [
  { name: 'MinimalAuth', label: 'Minimal Clean', component: <MinimalAuth />, code: MinimalAuthCode },
  { name: 'TEIndustrialAuth', label: 'TE Industrial', component: <TEIndustrialAuth />, code: TEIndustrialAuthCode },
  { name: 'MidnightAuroraAuth', label: 'Midnight Aurora', component: <MidnightAuroraAuth />, code: MidnightAuroraAuthCode },
  { name: 'WarmCreamAuth', label: 'Warm Cream', component: <WarmCreamAuth />, code: WarmCreamAuthCode },
  { name: 'TECalcAuth', label: 'TE Calculator', component: <TECalcAuth />, code: TECalcAuthCode },
  { name: 'TEPocketOpAuth', label: 'TE Pocket Op', component: <TEPocketOpAuth />, code: TEPocketOpAuthCode },
  { name: 'CarbonNoirAuth', label: 'Carbon Noir', component: <CarbonNoirAuth />, code: CarbonNoirAuthCode },
  { name: 'OceanDepthAuth', label: 'Ocean Depth', component: <OceanDepthAuth />, code: OceanDepthAuthCode },
  { name: 'SageGardenAuth', label: 'Sage Garden', component: <SageGardenAuth />, code: SageGardenAuthCode },
  { name: 'NeonMatrixAuth', label: 'Neon Matrix', component: <NeonMatrixAuth />, code: NeonMatrixAuthCode },
  { name: 'AmberLuxuryAuth', label: 'Amber Luxury', component: <AmberLuxuryAuth />, code: AmberLuxuryAuthCode },
  { name: 'BauhausBoldAuth', label: 'Bauhaus Bold', component: <BauhausBoldAuth />, code: BauhausBoldAuthCode },

];