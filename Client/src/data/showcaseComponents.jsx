import React, { useState, useRef, useEffect } from 'react';
import { Menu, X, Eye, EyeOff, ChevronRight, Bed, Mic, Footprints, Bell, Home, Search, User, Settings, Mail, Lock, Phone, MessageSquare, Heart, MapPin, Clock, Users, Star, TrendingUp, Zap, Award, MoreVertical, ShoppingCart, Compass, MessageCircle, Plus, Grid, Bookmark, Camera, Map, Music, PlayCircle, Radio, Target, Activity, Play, Pause, Volume2, SkipForward, SkipBack, Apple, Chrome, Facebook, Twitter, ArrowRight, Check, Sun, CloudRain, Cloud, Wind } from 'lucide-react';

// --- CARDS ---

// Card 1: OceanDriftPlayer
const OceanDriftPlayer = () => {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(null);
  const duration = 180;

  useEffect(() => {
    let interval;
    if (playing) {
      interval = setInterval(() => {
        setProgress((p) => {
          if (p >= duration) {
            setPlaying(false);
            return 0;
          }
          return p + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [playing]);

  const handleSeek = (e) => {
    e.stopPropagation();
    const rect = progressRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const newProgress = Math.max(0, Math.min(duration, (x / rect.width) * duration));
    setProgress(newProgress);
  };

  const percent = (progress / duration) * 100;

  return (
    <div className="relative w-96 rounded-3xl bg-gradient-to-tr from-slate-900 via-sky-900 to-cyan-800 p-6 shadow-2xl overflow-hidden text-white break-inside-avoid mb-8">
      <div className="absolute inset-0 bg-white/10 backdrop-blur-2xl rounded-3xl" />
      <div className="relative z-10 flex flex-col items-center space-y-5">
        <div className="text-center">
          <Music className="w-10 h-10 mx-auto opacity-80 mb-2" />
          <h3 className="text-xl font-semibold">Ocean Drift</h3>
          <p className="text-sm opacity-80">by Blue Horizon</p>
        </div>
        <div ref={progressRef} onClick={handleSeek} className="w-full h-3 bg-white/20 rounded-full cursor-pointer relative mt-2 overflow-visible">
          <div className="absolute top-0 left-0 h-full bg-cyan-400/90 rounded-full transition-all duration-300" style={{ width: `${percent}%` }} />
          <div className="absolute w-4 h-4 bg-cyan-300 border-2 border-white rounded-full shadow-lg transition-all duration-200" style={{ left: `calc(${percent}% - 0.5rem)`, top: '50%', transform: 'translateY(-50%)' }} />
        </div>
        <div className="flex justify-center items-center gap-6 mt-2">
          <SkipBack className="w-6 h-6 cursor-pointer opacity-70 hover:opacity-100" />
          <button onClick={(e) => { e.stopPropagation(); setPlaying(!playing); }} className="p-5 rounded-full bg-white/20 backdrop-blur-md shadow-inner hover:bg-white/30 transition-all active:scale-95">
            {playing ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
          </button>
          <SkipForward className="w-6 h-6 cursor-pointer opacity-70 hover:opacity-100" />
        </div>
      </div>
    </div>
  );
};
const OceanDriftPlayerCode = `
import React, { useState, useRef, useEffect } from 'react';
import { Music, Play, Pause, SkipForward, SkipBack } from 'lucide-react';

const OceanDriftPlayer = () => {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(null);
  const duration = 180;

  useEffect(() => {
    let interval;
    if (playing) {
      interval = setInterval(() => {
        setProgress((p) => {
          if (p >= duration) {
            setPlaying(false);
            return 0;
          }
          return p + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [playing]);

  const handleSeek = (e) => {
    e.stopPropagation();
    const rect = progressRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const newProgress = Math.max(0, Math.min(duration, (x / rect.width) * duration));
    setProgress(newProgress);
  };

  const percent = (progress / duration) * 100;

  return (
    <div className="relative w-96 rounded-3xl bg-gradient-to-tr from-slate-900 via-sky-900 to-cyan-800 p-6 shadow-2xl overflow-hidden text-white break-inside-avoid mb-8">
      <div className="absolute inset-0 bg-white/10 backdrop-blur-2xl rounded-3xl" />
      <div className="relative z-10 flex flex-col items-center space-y-5">
        <div className="text-center">
          <Music className="w-10 h-10 mx-auto opacity-80 mb-2" />
          <h3 className="text-xl font-semibold">Ocean Drift</h3>
          <p className="text-sm opacity-80">by Blue Horizon</p>
        </div>
        <div ref={progressRef} onClick={handleSeek} className="w-full h-3 bg-white/20 rounded-full cursor-pointer relative mt-2 overflow-visible">
          <div className="absolute top-0 left-0 h-full bg-cyan-400/90 rounded-full transition-all duration-300" style={{ width: percent + '%' }} />
          <div className="absolute w-4 h-4 bg-cyan-300 border-2 border-white rounded-full shadow-lg transition-all duration-200" style={{ left: 'calc(' + percent + '% - 0.5rem)', top: '50%', transform: 'translateY(-50%)' }} />
        </div>
        <div className="flex justify-center items-center gap-6 mt-2">
          <SkipBack className="w-6 h-6 cursor-pointer opacity-70 hover:opacity-100" />
          <button onClick={(e) => { e.stopPropagation(); setPlaying(!playing); }} className="p-5 rounded-full bg-white/20 backdrop-blur-md shadow-inner hover:bg-white/30 transition-all active:scale-95">
            {playing ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
          </button>
          <SkipForward className="w-6 h-6 cursor-pointer opacity-70 hover:opacity-100" />
        </div>
      </div>
    </div>
  );
};
export default OceanDriftPlayer;
`;

// Card 2: SkyArcPlayer
const SkyArcPlayer = () => {
    const [playing, setPlaying] = useState(true);
    const [progress, setProgress] = useState(75);
    const progressRef = useRef(null);
    const duration = 150;

    useEffect(() => {
      let interval;
      if (playing) {
        interval = setInterval(() => {
          setProgress((p) => (p < duration ? p + 1 : duration));
        }, 1000);
      }
      return () => clearInterval(interval);
    }, [playing]);

    const handleSeek = (e) => {
      e.stopPropagation();
      const rect = progressRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const clickPercent = (x / rect.width) * 100;
      const newProgress = (clickPercent / 100) * duration;
      setProgress(Math.max(0, Math.min(duration, newProgress)));
    };

    const percent = (progress / duration) * 100;
    
    const getArcY = (xPercent) => {
      const normalized = (xPercent - 50) / 50;
      const yOffset = 55 * (1 - normalized * normalized);
      return 85 - yOffset;
    };

    const ballY = getArcY(percent);

    const generatePath = () => {
      let path = 'M0,85';
      for (let i = 0; i <= percent; i += 1) {
        const y = getArcY(i);
        const x = (i / 100) * 400;
        path += ` L${x},${y}`;
      }
      return path;
    };

    return (
      <div className="relative w-96 rounded-3xl bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800 p-6 text-white overflow-hidden border border-gray-700/40 shadow-2xl break-inside-avoid mb-8">
        <div
          ref={progressRef}
          onClick={handleSeek}
          className="relative h-24 bg-gradient-to-b from-gray-800/50 to-black rounded-xl overflow-visible cursor-pointer mb-6 border border-gray-700/30"
        >
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 100" preserveAspectRatio="none">
            <path d={generatePath()} stroke="url(#arcGradient)" strokeWidth="4" fill="none" strokeLinecap="round" />
            <defs>
              <linearGradient id="arcGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#06b6d4" />
                <stop offset="100%" stopColor="#0ea5e9" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute w-7 h-7 bg-gradient-to-br from-cyan-400 via-sky-400 to-blue-400 rounded-full border-2 border-white shadow-lg transition-all duration-200" style={{ left: `calc(${percent}% - 0.875rem)`, top: `${ballY}%`, transform: 'translateY(-50%)', boxShadow: '0 0 25px rgba(14,165,233,0.7)'}} />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={(e) => { e.stopPropagation(); setPlaying(!playing); }} className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-sky-600 px-5 py-2 rounded-full hover:from-cyan-600 hover:to-sky-700 transition-all active:scale-95 shadow-lg">
              {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />} 
              <span className="font-semibold">{playing ? 'Pause' : 'Play'}</span>
            </button>
            <button onClick={(e) => e.stopPropagation()} className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all">
              <Volume2 className="w-5 h-5" />
            </button>
          </div>
          <div className="text-sm text-gray-400">
            {Math.floor(progress / 60)}:{String(Math.floor(progress % 60)).padStart(2, '0')} / 2:30
          </div>
        </div>
      </div>
    );
};
const SkyArcPlayerCode = `
import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2 } from 'lucide-react';

const SkyArcPlayer = () => {
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(75);
  const progressRef = useRef(null);
  const duration = 150;

  useEffect(() => {
    let interval;
    if (playing) {
      interval = setInterval(() => {
        setProgress((p) => (p < duration ? p + 1 : duration));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [playing]);

  const handleSeek = (e) => {
    e.stopPropagation();
    const rect = progressRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const clickPercent = (x / rect.width) * 100;
    const newProgress = (clickPercent / 100) * duration;
    setProgress(Math.max(0, Math.min(duration, newProgress)));
  };

  const percent = (progress / duration) * 100;
  
  const getArcY = (xPercent) => {
    const normalized = (xPercent - 50) / 50;
    const yOffset = 55 * (1 - normalized * normalized);
    return 85 - yOffset;
  };

  const ballY = getArcY(percent);

  const generatePath = () => {
    let path = 'M0,85';
    for (let i = 0; i <= percent; i += 1) {
      const y = getArcY(i);
      const x = (i / 100) * 400;
      path += ' L' + x + ',' + y;
    }
    return path;
  };

  return (
    <div className="relative w-96 rounded-3xl bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800 p-6 text-white overflow-hidden border border-gray-700/40 shadow-2xl break-inside-avoid mb-8">
      <div
        ref={progressRef}
        onClick={handleSeek}
        className="relative h-24 bg-gradient-to-b from-gray-800/50 to-black rounded-xl overflow-visible cursor-pointer mb-6 border border-gray-700/30"
      >
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 100" preserveAspectRatio="none">
          <path d={generatePath()} stroke="url(#arcGradient)" strokeWidth="4" fill="none" strokeLinecap="round" />
          <defs>
            <linearGradient id="arcGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#0ea5e9" />
            </linearGradient>
          </defs>
        </svg>
        <div
          className="absolute w-7 h-7 bg-gradient-to-br from-cyan-400 via-sky-400 to-blue-400 rounded-full border-2 border-white shadow-lg transition-all duration-200"
          style={{
            left: 'calc(' + percent + '% - 0.875rem)',
            top: ballY + '%',
            transform: 'translateY(-50%)',
            boxShadow: '0 0 25px rgba(14,165,233,0.7)'
          }}
        />
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={(e) => { e.stopPropagation(); setPlaying(!playing); }}
            className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-sky-600 px-5 py-2 rounded-full hover:from-cyan-600 hover:to-sky-700 transition-all active:scale-95 shadow-lg"
          >
            {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />} 
            <span className="font-semibold">{playing ? 'Pause' : 'Play'}</span>
          </button>
          <button
            onClick={(e) => e.stopPropagation()}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
        <div className="text-sm text-gray-400">
          {Math.floor(progress / 60)}:{String(Math.floor(progress % 60)).padStart(2, '0')} / 2:30
        </div>
      </div>
    </div>
  );
};

export default SkyArcPlayer;
`;


// Card 3: Travel Destination Card
const TravelDestinationCard = () => (
    <div className="relative h-64 rounded-[40px] overflow-hidden shadow-xl break-inside-avoid mb-8">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-600 to-blue-500"></div>
        <img src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=400&fit=crop" className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-50" alt="" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4" />
                <span className="text-sm font-medium">Mountain Peak, Switzerland</span>
            </div>
            <h3 className="text-2xl font-bold mb-3">Alpine Adventure</h3>
            <div className="flex items-center justify-between">
                <span className="text-3xl font-bold">$450</span>
                <button onClick={(e) => e.stopPropagation()} className="px-6 py-2 bg-white text-gray-600 rounded-full font-semibold">Book Now</button>
            </div>
        </div>
    </div>
);
const TravelDestinationCardCode = `
import React from 'react';
import { MapPin } from 'lucide-react';

const TravelDestinationCard = () => (
    <div className="relative h-64 rounded-[40px] overflow-hidden shadow-xl break-inside-avoid mb-8">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-600 to-blue-500"></div>
        <img src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=400&fit=crop" className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-50" alt="" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4" />
                <span className="text-sm font-medium">Mountain Peak, Switzerland</span>
            </div>
            <h3 className="text-2xl font-bold mb-3">Alpine Adventure</h3>
            <div className="flex items-center justify-between">
                <span className="text-3xl font-bold">$450</span>
                <button onClick={(e) => e.stopPropagation()} className="px-6 py-2 bg-white text-gray-600 rounded-full font-semibold">Book Now</button>
            </div>
        </div>
    </div>
);
export default TravelDestinationCard;
`;

// Card 4: Weather Card
const WeatherCard = () => (
    <div className="bg-white rounded-3xl p-6 shadow-lg break-inside-avoid mb-8">
        <div className="flex justify-between items-start mb-4">
            <div>
                <h3 className="text-xl font-bold text-gray-800">Cupertino</h3>
                <p className="text-gray-500">Partly Cloudy</p>
            </div>
            <div className="text-4xl font-bold text-gray-800">68°</div>
        </div>
        <div className="flex items-center justify-center my-6">
            <Sun className="text-6xl text-yellow-400" /> 
        </div>
        <div className="flex justify-between text-center">
            <div>
                <p className="font-semibold">TUE</p>
                <CloudRain className="text-blue-400 my-2" />
                <p className="font-semibold">62°</p>
            </div>
            <div>
                <p className="font-semibold">WED</p>
                <Sun className="text-yellow-400 my-2" />
                <p className="font-semibold">75°</p>
            </div>
            <div>
                <p className="font-semibold">THU</p>
                <Cloud className="text-gray-400 my-2" />
                <p className="font-semibold">70°</p>
            </div>
            <div>
                <p className="font-semibold">FRI</p>
                <Wind className="text-gray-500 my-2" />
                <p className="font-semibold">65°</p>
            </div>
        </div>
    </div>
);
const WeatherCardCode = `
import React from 'react';
import { Sun, CloudRain, Cloud, Wind } from 'lucide-react';

const WeatherCard = () => (
    <div className="bg-white rounded-3xl p-6 shadow-lg break-inside-avoid mb-8">
        <div className="flex justify-between items-start mb-4">
            <div>
                <h3 className="text-xl font-bold text-gray-800">Cupertino</h3>
                <p className="text-gray-500">Partly Cloudy</p>
            </div>
            <div className="text-4xl font-bold text-gray-800">68°</div>
        </div>
        <div className="flex items-center justify-center my-6">
            <Sun className="text-6xl text-yellow-400" /> 
        </div>
        <div className="flex justify-between text-center">
            <div>
                <p className="font-semibold">TUE</p>
                <CloudRain className="text-blue-400 my-2" />
                <p className="font-semibold">62°</p>
            </div>
            <div>
                <p className="font-semibold">WED</p>
                <Sun className="text-yellow-400 my-2" />
                <p className="font-semibold">75°</p>
            </div>
            <div>
                <p className="font-semibold">THU</p>
                <Cloud className="text-gray-400 my-2" />
                <p className="font-semibold">70°</p>
            </div>
            <div>
                <p className="font-semibold">FRI</p>
                <Wind className="text-gray-500 my-2" />
                <p className="font-semibold">65°</p>
            </div>
        </div>
    </div>
);
export default WeatherCard;
`;

// Card 5: Meeting Room Card - Minimal
const MeetingRoomCard = () => (
    <div className="bg-white rounded-3xl p-6 shadow-lg border border-gray-200 break-inside-avoid mb-8">
        <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800">Conference Room A</h3>
        </div>
        <div className="relative h-32 rounded-2xl overflow-hidden mb-4">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-gray-100"></div>
        </div>
        <div className="space-y-3 mb-4">
            <div className="flex items-center gap-3 text-sm">
                <Users className="w-4 h-4 text-gray-500" />
                <span className="text-gray-700">Capacity: 12 people</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
                <Clock className="w-4 h-4 text-gray-500" />
                <span className="text-gray-700">Available: 2:00 PM - 5:00 PM</span>
            </div>
        </div>
        <button onClick={(e) => e.stopPropagation()} className="w-full py-3 bg-gray-900 text-white rounded-2xl font-semibold">Book Meeting Room</button>
    </div>
);
const MeetingRoomCardCode = `
import React from 'react';
import { Users, Clock } from 'lucide-react';

const MeetingRoomCard = () => (
    <div className="bg-white rounded-3xl p-6 shadow-lg border border-gray-200 break-inside-avoid mb-8">
        <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800">Conference Room A</h3>
        </div>
        <div className="relative h-32 rounded-2xl overflow-hidden mb-4">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-gray-100"></div>
        </div>
        <div className="space-y-3 mb-4">
            <div className="flex items-center gap-3 text-sm">
                <Users className="w-4 h-4 text-gray-500" />
                <span className="text-gray-700">Capacity: 12 people</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
                <Clock className="w-4 h-4 text-gray-500" />
                <span className="text-gray-700">Available: 2:00 PM - 5:00 PM</span>
            </div>
        </div>
        <button onClick={(e) => e.stopPropagation()} className="w-full py-3 bg-gray-900 text-white rounded-2xl font-semibold">Book Meeting Room</button>
    </div>
);
export default MeetingRoomCard;
`;

// Card 6: Discount Voucher Card - Bold
const DiscountVoucherCard = () => (
    <div className="relative bg-gradient-to-r from-gray-600 to-blue-600 rounded-3xl p-6 text-white shadow-xl overflow-hidden break-inside-avoid mb-8">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12"></div>
        <div className="relative">
            <div className="flex items-center gap-2 mb-3">
                <Zap className="w-5 h-5" />
                <span className="text-sm font-semibold uppercase tracking-wider">Flash Sale</span>
            </div>
            <h3 className="text-3xl font-bold mb-2">50% OFF</h3>
            <p className="text-white/90 mb-4">On your next purchase above $50</p>
            <div className="flex items-center justify-between">
                <div className="px-4 py-2 bg-white/20 rounded-xl backdrop-blur-sm">
                    <span className="font-mono font-semibold">SAVE50</span>
                </div>
                <span className="text-sm">Valid until Dec 31</span>
            </div>
        </div>
    </div>
);
const DiscountVoucherCardCode = `
import React from 'react';
import { Zap } from 'lucide-react';

const DiscountVoucherCard = () => (
    <div className="relative bg-gradient-to-r from-gray-600 to-blue-600 rounded-3xl p-6 text-white shadow-xl overflow-hidden break-inside-avoid mb-8">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12"></div>
        <div className="relative">
            <div className="flex items-center gap-2 mb-3">
                <Zap className="w-5 h-5" />
                <span className="text-sm font-semibold uppercase tracking-wider">Flash Sale</span>
            </div>
            <h3 className="text-3xl font-bold mb-2">50% OFF</h3>
            <p className="text-white/90 mb-4">On your next purchase above $50</p>
            <div className="flex items-center justify-between">
                <div className="px-4 py-2 bg-white/20 rounded-xl backdrop-blur-sm">
                    <span className="font-mono font-semibold">SAVE50</span>
                </div>
                <span className="text-sm">Valid until Dec 31</span>
            </div>
        </div>
    </div>
);
export default DiscountVoucherCard;
`;

// Card 7: Stats Card - Data Visualization
const StatsCard = () => (
    <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-6 text-white shadow-xl break-inside-avoid mb-8">
        <div className="flex items-center justify-between mb-6">
            <div>
                <p className="text-emerald-100 text-sm mb-1">Total Revenue</p>
                <h3 className="text-4xl font-bold">$24,580</h3>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                <TrendingUp className="w-6 h-6" />
            </div>
        </div>
        <div className="bg-white/20 rounded-2xl p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-3">
                <div className="flex-1 h-2 bg-white/30 rounded-full overflow-hidden">
                    <div className="h-full w-3/4 bg-white rounded-full"></div>
                </div>
                <span className="text-sm font-semibold">+18%</span>
            </div>
            <p className="text-sm text-emerald-50">Growth this month</p>
        </div>
    </div>
);
const StatsCardCode = `
import React from 'react';
import { TrendingUp } from 'lucide-react';

const StatsCard = () => (
    <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-6 text-white shadow-xl break-inside-avoid mb-8">
        <div className="flex items-center justify-between mb-6">
            <div>
                <p className="text-emerald-100 text-sm mb-1">Total Revenue</p>
                <h3 className="text-4xl font-bold">$24,580</h3>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                <TrendingUp className="w-6 h-6" />
            </div>
        </div>
        <div className="bg-white/20 rounded-2xl p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-3">
                <div className="flex-1 h-2 bg-white/30 rounded-full overflow-hidden">
                    <div className="h-full w-3/4 bg-white rounded-full"></div>
                </div>
                <span className="text-sm font-semibold">+18%</span>
            </div>
            <p className="text-sm text-emerald-50">Growth this month</p>
        </div>
    </div>
);
export default StatsCard;
`;

// Card 8: Achievement Card - Gamification
const AchievementCard = () => (
    <div className="bg-amber-50 rounded-3xl p-6 shadow-lg border-2 border-amber-200 break-inside-avoid mb-8">
        <div className="flex items-start gap-4 mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0">
                <Award className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-1">Master Chef</h3>
                <p className="text-gray-600 text-sm">Complete 50 recipes</p>
            </div>
        </div>
        <div className="space-y-2 mb-8">
            <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Progress</span>
                <span className="font-semibold text-amber-600">42/50</span>
            </div>
            <div className="h-3 bg-amber-200 rounded-full overflow-hidden">
                <div className="h-full w-[84%] bg-gradient-to-r from-amber-400 to-orange-500 rounded-full"></div>
            </div>
        </div>
        <div className="flex gap-2">
            <button onClick={(e) => e.stopPropagation()} className="flex-1 py-2 bg-amber-600 text-white rounded-xl font-semibold text-sm">Continue</button>
            <button onClick={(e) => e.stopPropagation()} className="px-4 py-2 bg-amber-200 text-amber-700 rounded-xl font-semibold text-sm">Share</button>
        </div>
    </div>
);
const AchievementCardCode = `
import React from 'react';
import { Award } from 'lucide-react';

const AchievementCard = () => (
    <div className="bg-amber-50 rounded-3xl p-6 shadow-lg border-2 border-amber-200 break-inside-avoid mb-8">
        <div className="flex items-start gap-4 mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0">
                <Award className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-1">Master Chef</h3>
                <p className="text-gray-600 text-sm">Complete 50 recipes</p>
            </div>
        </div>
        <div className="space-y-2 mb-8">
            <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Progress</span>
                <span className="font-semibold text-amber-600">42/50</span>
            </div>
            <div className="h-3 bg-amber-200 rounded-full overflow-hidden">
                <div className="h-full w-[84%] bg-gradient-to-r from-amber-400 to-orange-500 rounded-full"></div>
            </div>
        </div>
        <div className="flex gap-2">
            <button onClick={(e) => e.stopPropagation()} className="flex-1 py-2 bg-amber-600 text-white rounded-xl font-semibold text-sm">Continue</button>
            <button onClick={(e) => e.stopPropagation()} className="px-4 py-2 bg-amber-200 text-amber-700 rounded-xl font-semibold text-sm">Share</button>
        </div>
    </div>
);
export default AchievementCard;
`;

// Card 9: Action Card - Call to Action
const ActionCard = () => (
    <div className="bg-gradient-to-br from-gray-800 via-gray-700 to-gray-800 rounded-3xl p-6 text-white shadow-2xl relative overflow-hidden break-inside-avoid mb-8">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full -ml-16 -mb-16"></div>
        <div className="relative">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                <Zap className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold mb-2">Upgrade to Premium</h3>
            <p className="text-white/90 mb-6 text-sm leading-relaxed">
                Unlock exclusive features and get unlimited access to all content
            </p>
            <button onClick={(e) => e.stopPropagation()} className="w-full py-3 bg-white text-gray-600 rounded-2xl font-bold flex items-center justify-center gap-2 group">
                Get Started
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <div className="flex items-center justify-center gap-4 mt-4 text-xs text-white/70">
                <span>✓ No credit card required</span>
                <span>✓ Cancel anytime</span>
            </div>
        </div>
    </div>
);
const ActionCardCode = `
import React from 'react';
import { Zap, ChevronRight } from 'lucide-react';

const ActionCard = () => (
    <div className="bg-gradient-to-br from-gray-800 via-gray-700 to-gray-800 rounded-3xl p-6 text-white shadow-2xl relative overflow-hidden break-inside-avoid mb-8">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full -ml-16 -mb-16"></div>
        <div className="relative">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                <Zap className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold mb-2">Upgrade to Premium</h3>
            <p className="text-white/90 mb-6 text-sm leading-relaxed">
                Unlock exclusive features and get unlimited access to all content
            </p>
            <button onClick={(e) => e.stopPropagation()} className="w-full py-3 bg-white text-gray-600 rounded-2xl font-bold flex items-center justify-center gap-2 group">
                Get Started
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <div className="flex items-center justify-center gap-4 mt-4 text-xs text-white/70">
                <span>✓ No credit card required</span>
                <span>✓ Cancel anytime</span>
            </div>
        </div>
    </div>
);
export default ActionCard;
`;

export const cardComponents = [
    { name: 'OceanDriftPlayer', component: <OceanDriftPlayer />, code: OceanDriftPlayerCode },
    { name: 'SkyArcPlayer', component: <SkyArcPlayer />, code: SkyArcPlayerCode },
    { name: 'TravelDestinationCard', component: <TravelDestinationCard />, code: TravelDestinationCardCode },
    { name: 'WeatherCard', component: <WeatherCard />, code: WeatherCardCode },
    { name: 'MeetingRoomCard', component: <MeetingRoomCard />, code: MeetingRoomCardCode },
    { name: 'DiscountVoucherCard', component: <DiscountVoucherCard />, code: DiscountVoucherCardCode },
    { name: 'StatsCard', component: <StatsCard />, code: StatsCardCode },
    { name: 'AchievementCard', component: <AchievementCard />, code: AchievementCardCode },
    { name: 'ActionCard', component: <ActionCard />, code: ActionCardCode },
];

// --- BUTTONS ---
// For buttons, the code is more generic. We'll define a template and pass props.
export const buttonGroups = [
    [
      {
        title: "Soft Buttons",
        buttons: [
          { label: "Subscribe", color: "bg-gradient-to-r from-yellow-400 to-orange-400 text-white rounded-full" },
          { label: "Buy now", color: "border border-gray-400 bg-white text-gray-800 rounded-full" },
          { label: "Join", color: "bg-blue-500 text-white rounded-full" },
          { label: "Follow", color: "bg-white text-gray-800 shadow-md rounded-full" },
          { label: "Sign Up", color: "bg-pink-400 text-white rounded-full" },
          { label: "Notify Me", color: "bg-purple-400 text-white rounded-full" },
          { label: "Start Now", color: "bg-gradient-to-r from-blue-400 to-blue-600 text-white rounded-full" },
          { label: "Enroll", color: "bg-green-400 text-white rounded-full" },
          { label: "Message", color: "bg-gray-200 text-gray-800 rounded-full" },
        ],
      },
      {
        title: "Outlined & Minimal",
        buttons: [
          { label: "Add", color: "bg-blue-100 text-blue-700 rounded-lg" },
          { label: "→", color: "border border-blue-500 text-blue-500 bg-transparent rounded-md" },
          { label: "Delete", color: "border border-red-400 text-red-500 bg-transparent rounded-md" },
          { label: "See more", color: "text-green-600 bg-transparent" },
          { label: "Explore", color: "border border-gray-400 text-gray-700 bg-transparent rounded-full" },
          { label: "More Info", color: "text-blue-600 border border-blue-300 bg-transparent rounded-lg" },
          { label: "Cancel", color: "text-gray-600 border border-gray-300 bg-transparent rounded-md" },
          { label: "Confirm", color: "text-green-700 border border-green-400 bg-transparent rounded-md" },
          { label: "Details", color: "text-purple-700 border border-purple-400 bg-transparent rounded-md" },
        ],
      },
    ],
    [
      {
        title: "Playful",
        buttons: [
          { label: "Search", color: "bg-pink-500 text-white rounded-md" },
          { label: "Contact us", color: "bg-yellow-400 text-black skew-x-[-10deg] rounded-md" },
          { label: "See more", color: "border border-gray-400 text-gray-700 rounded-full bg-white" },
          { label: "Learn", color: "bg-blue-100 text-blue-700 rounded-full" },
          { label: "Surprise!", color: "bg-gradient-to-r from-green-300 to-lime-400 text-white rounded-lg" },
          { label: "Party", color: "bg-gradient-to-r from-fuchsia-400 to-pink-500 text-white rounded-xl" },
          { label: "Yay!", color: "bg-orange-300 text-white rounded-full" },
          { label: "Smile", color: "bg-cyan-400 text-white rounded-full" },
          { label: "Pop!", color: "bg-gradient-to-r from-pink-400 to-purple-500 text-white rounded-full" },
        ],
      },
      {
        title: "Functional",
        buttons: [
          { label: "Download", color: "bg-green-100 text-green-700 rounded-md" },
          { label: "Next", color: "bg-green-200 text-green-800 rounded-md" },
          { label: "Cart", color: "border border-gray-400 bg-white text-gray-800 rounded-md" },
          { label: "Save", color: "bg-blue-200 text-blue-800 rounded-md" },
          { label: "Update", color: "bg-gradient-to-r from-blue-400 to-blue-600 text-white rounded-lg" },
          { label: "Submit", color: "bg-indigo-500 text-white rounded-lg" },
          { label: "Apply", color: "bg-gray-200 text-gray-800 rounded-full" },
          { label: "Open", color: "border border-green-400 text-green-600 bg-white rounded-md" },
          { label: "Retry", color: "bg-yellow-200 text-yellow-700 rounded-md" },
        ],
      },
    ],
    [
      {
        title: "Premium & Futuristic",
        buttons: [
          { label: "Join Now", color: "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white rounded-full shadow-lg hover:shadow-xl" },
          { label: "Get Access", color: "bg-gradient-to-r from-cyan-400 to-blue-500 text-white rounded-lg shadow-md hover:scale-[1.02] transition-transform" },
          { label: "Upgrade", color: "bg-black text-white rounded-full border border-gray-700 hover:bg-gray-900 transition-all" },
          { label: "Boost", color: "border border-purple-500 text-purple-600 rounded-full bg-white hover:bg-purple-50 transition-all" },
          { label: "Activate", color: "bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg shadow-lg" },
          { label: "Evolve", color: "bg-gradient-to-r from-fuchsia-500 to-red-500 text-white rounded-full" },
          { label: "Transform", color: "border border-pink-500 text-pink-600 bg-white rounded-full" },
          { label: "Beta", color: "bg-gradient-to-r from-teal-400 to-cyan-500 text-white rounded-xl" },
          { label: "Join", color: "bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full" },
        ],
      },
      {
        title: "Luxury",
        buttons: [
          { label: "Premium", color: "bg-gradient-to-r from-yellow-300 to-orange-400 text-white rounded-lg shadow-lg font-semibold" },
          { label: "Launch", color: "bg-gradient-to-r from-teal-400 to-green-500 text-white rounded-xl hover:scale-[1.03] transition-transform" },
          { label: "Send Now", color: "bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white rounded-lg" },
          { label: "Starred", color: "border border-yellow-400 text-yellow-600 bg-white rounded-md" },
          { label: "Elite", color: "bg-gradient-to-r from-amber-400 to-yellow-500 text-gray-800 rounded-full font-semibold" },
          { label: "Gold Pass", color: "bg-gradient-to-r from-yellow-200 to-amber-300 text-gray-800 rounded-lg font-medium" },
          { label: "Royal", color: "bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-full font-semibold" },
          { label: "Crown", color: "bg-gradient-to-r from-pink-400 to-rose-500 text-white rounded-xl" },
          { label: "Legacy", color: "border border-yellow-400 text-yellow-700 bg-white rounded-full" },
        ],
      },
    ],
];

export const ButtonComponentCode = `
import React from 'react';
import { motion } from "framer-motion";

const Button = ({ label, color }) => {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      className={
        color +
        ' py-2 px-4 font-medium shadow-sm hover:shadow-md transition-all w-full min-h-[48px] text-center'
      }
    >
      {label}
    </motion.button>
  );
};

export default Button;
`;


// ---TAB BARS ---

// Tab Bar 1: Glassmorphism
const TabBarGlassmorphism = () => {
    const [activeTab6, setActiveTab6] = useState(0);
    return (
        <div className="bg-gradient-to-br from-cyan-500 to-blue-600 rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 flex items-center justify-center"><p className="text-white font-semibold">Glassmorphism</p></div>
            <div className="flex items-center justify-around p-3 mx-3 mb-3 bg-white/20 backdrop-blur-xl rounded-3xl border border-white/30">
                {[ { icon: Camera, label: 'Camera' }, { icon: Map, label: 'Map' }, { icon: Compass, label: 'Explore' }, { icon: Settings, label: 'Settings' } ].map((item, idx) => (
                    <button key={idx} onClick={(e) => { e.stopPropagation(); setActiveTab6(idx); }} className={
`flex flex-col items-center gap-1 px-4 py-2 rounded-2xl transition-all ${ activeTab6 === idx ? 'bg-white/30' : '' }`
} >
                        <item.icon className="w-6 h-6 text-white" />
                        <span className={
`text-xs text-white ${activeTab6 === idx ? 'font-semibold' : 'font-medium'}`
}>{item.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};
const TabBarGlassmorphismCode = `
import React, { useState } from 'react';
import { Camera, Map, Compass, Settings } from 'lucide-react';

const TabBarGlassmorphism = () => {
    const [activeTab6, setActiveTab6] = useState(0);
    return (
        <div className="bg-gradient-to-br from-cyan-500 to-blue-600 rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 flex items-center justify-center"><p className="text-white font-semibold">Glassmorphism</p></div>
            <div className="flex items-center justify-around p-3 mx-3 mb-3 bg-white/20 backdrop-blur-xl rounded-3xl border border-white/30">
                {[ { icon: Camera, label: 'Camera' }, { icon: Map, label: 'Map' }, { icon: Compass, label: 'Explore' }, { icon: Settings, label: 'Settings' } ].map((item, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => { e.stopPropagation(); setActiveTab6(idx); }}
                      className={
                        'flex flex-col items-center gap-1 px-4 py-2 rounded-2xl transition-all ' +
                        (activeTab6 === idx ? 'bg-white/30' : '')
                      }
                    >
                        <item.icon className="w-6 h-6 text-white" />
                        <span
                          className={
                            'text-xs text-white ' +
                            (activeTab6 === idx ? 'font-semibold' : 'font-medium')
                          }
                        >
                          {item.label}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
};
export default TabBarGlassmorphism;
`;

// Tab Bar 2: Floating with Center Action
const TabBarFloatingCenterAction = () => {
    const [activeTab2, setActiveTab2] = useState(0);
    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center"><p className="text-gray-600 font-semibold">Floating Center Action</p></div>
            <div className="relative px-4 pb-4">
                <div className="absolute left-1/2 -translate-x-1/2 -top-6 w-14 h-14 bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl shadow-xl flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
                    <Plus className="w-7 h-7 text-white" />
                </div>
                <div className="flex items-center justify-around bg-white rounded-3xl shadow-lg py-3 mt-2">
                    {[ { icon: Home, label: 'Home' }, { icon: Compass, label: 'Explore' }, { icon: null, label: '' }, { icon: Bell, label: 'Alerts' }, { icon: User, label: 'Profile' } ].map((item, idx) => (
                        item.icon ? (
                            <button key={idx} onClick={(e) => { e.stopPropagation(); setActiveTab2(idx); }} className="flex flex-col items-center gap-1 px-3 py-1">
                                <item.icon className={
`w-5 h-5 ${activeTab2 === idx ? 'text-rose-600' : 'text-gray-400'}`
} />
                            </button>
                        ) : <div key={idx} className="w-14"></div>
                    ))}
                </div>
            </div>
        </div>
    );
};
const TabBarFloatingCenterActionCode = `
import React, { useState } from 'react';
import { Plus, Home, Compass, Bell, User } from 'lucide-react';

const TabBarFloatingCenterAction = () => {
    const [activeTab2, setActiveTab2] = useState(0);
    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center"><p className="text-gray-600 font-semibold">Floating Center Action</p></div>
            <div className="relative px-4 pb-4">
                <div className="absolute left-1/2 -translate-x-1/2 -top-6 w-14 h-14 bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl shadow-xl flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
                    <Plus className="w-7 h-7 text-white" />
                </div>
                <div className="flex items-center justify-around bg-white rounded-3xl shadow-lg py-3 mt-2">
                    {[ { icon: Home, label: 'Home' }, { icon: Compass, label: 'Explore' }, { icon: null, label: '' }, { icon: Bell, label: 'Alerts' }, { icon: User, label: 'Profile' } ].map((item, idx) => (
                        item.icon ? (
                            <button
                              key={idx}
                              onClick={(e) => { e.stopPropagation(); setActiveTab2(idx); }}
                              className="flex flex-col items-center gap-1 px-3 py-1"
                            >
                                <item.icon
                                  className={
                                    'w-5 h-5 ' +
                                    (activeTab2 === idx ? 'text-rose-600' : 'text-gray-400')
                                  }
                                />
                            </button>
                        ) : <div key={idx} className="w-14"></div>
                    ))}
                </div>
            </div>
        </div>
    );
};
export default TabBarFloatingCenterAction;
`;

// Tab Bar 3: Pill Style with Active Indicator
const TabBarPillStyle = () => {
    const [activeTab3, setActiveTab3] = useState(0);
    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center"><p className="text-gray-600 font-semibold">Pill Style</p></div>
            <div className="flex items-center justify-around p-4 bg-emerald-50">
                {[ { icon: Home, label: 'Home' }, { icon: TrendingUp, label: 'Trending' }, { icon: Bookmark, label: 'Saved' }, { icon: User, label: 'Account' } ].map((item, idx) => (
                    <button key={idx} onClick={(e) => { e.stopPropagation(); setActiveTab3(idx); }} className={
`flex items-center gap-2 px-4 py-2.5 rounded-full transition-all ${ activeTab3 === idx ? 'bg-emerald-600 text-white shadow-lg scale-105' : 'text-gray-600' }`
} >
                        <item.icon className="w-5 h-5" />
                        {activeTab3 === idx && ( <span className="text-sm font-semibold">{item.label}</span> )}
                    </button>
                ))}
            </div>
        </div>
    );
};
const TabBarPillStyleCode = `
import React, { useState } from 'react';
import { Home, TrendingUp, Bookmark, User } from 'lucide-react';

const TabBarPillStyle = () => {
    const [activeTab3, setActiveTab3] = useState(0);
    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center"><p className="text-gray-600 font-semibold">Pill Style</p></div>
            <div className="flex items-center justify-around p-4 bg-emerald-50">
                {[ { icon: Home, label: 'Home' }, { icon: TrendingUp, label: 'Trending' }, { icon: Bookmark, label: 'Saved' }, { icon: User, label: 'Account' } ].map((item, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => { e.stopPropagation(); setActiveTab3(idx); }}
                      className={
                        'flex items-center gap-2 px-4 py-2.5 rounded-full transition-all ' +
                        (activeTab3 === idx
                          ? 'bg-emerald-600 text-white shadow-lg scale-105'
                          : 'text-gray-600')
                      }
                    >
                        <item.icon className="w-5 h-5" />
                        {activeTab3 === idx && ( <span className="text-sm font-semibold">{item.label}</span> )}
                    </button>
                ))}
            </div>
        </div>
    );
};
export default TabBarPillStyle;
`;


// Tab Bar 4: Minimal with Top Indicator
const TabBarMinimalTopIndicator = () => {
    const [activeTab4, setActiveTab4] = useState(0);
    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center"><p className="text-gray-600 font-semibold">Top Indicator</p></div>
            <div className="flex items-center bg-white border-t border-gray-200">
                {[ { icon: Home, label: 'Feed' }, { icon: Search, label: 'Discover' }, { icon: ShoppingCart, label: 'Shop' }, { icon: MessageCircle, label: 'Chat' }, { icon: User, label: 'Me' } ].map((item, idx) => (
                    <button key={idx} onClick={(e) => { e.stopPropagation(); setActiveTab4(idx); }} className="flex-1 flex flex-col items-center gap-1.5 py-3 relative">
                        {activeTab4 === idx && ( <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-600 to-purple-600"></div> )}
                        <item.icon className={
`w-5 h-5 ${activeTab4 === idx ? 'text-violet-600' : 'text-gray-400'}`
} />
                        <span className={
`text-xs font-medium ${activeTab4 === idx ? 'text-violet-600' : 'text-gray-500'}`
}>{item.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};
const TabBarMinimalTopIndicatorCode = `
import React, { useState } from 'react';
import { Home, Search, ShoppingCart, MessageCircle, User } from 'lucide-react';

const TabBarMinimalTopIndicator = () => {
    const [activeTab4, setActiveTab4] = useState(0);
    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center"><p className="text-gray-600 font-semibold">Top Indicator</p></div>
            <div className="flex items-center bg-white border-t border-gray-200">
                {[ { icon: Home, label: 'Feed' }, { icon: Search, label: 'Discover' }, { icon: ShoppingCart, label: 'Shop' }, { icon: MessageCircle, label: 'Chat' }, { icon: User, label: 'Me' } ].map((item, idx) => (
                    <button key={idx} onClick={(e) => { e.stopPropagation(); setActiveTab4(idx); }} className="flex-1 flex flex-col items-center gap-1.5 py-3 relative">
                        {activeTab4 === idx && ( <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-600 to-purple-600"></div> )}
                        <item.icon
                          className={
                            'w-5 h-5 ' +
                            (activeTab4 === idx ? 'text-violet-600' : 'text-gray-400')
                          }
                        />
                        <span
                          className={
                            'text-xs font-medium ' +
                            (activeTab4 === idx ? 'text-violet-600' : 'text-gray-500')
                          }
                        >
                          {item.label}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
};
export default TabBarMinimalTopIndicator;
`;

// Tab Bar 5: Neumorphism Dark
const TabBarNeumorphismDark = () => {
    const [activeTab5, setActiveTab5] = useState(0);
    return (
        <div className="bg-gray-900 rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center"><p className="text-gray-400 font-semibold">Dark Neumorphism</p></div>
            <div className="flex items-center justify-around p-4 bg-gray-900">
                {[ { icon: Music, label: 'Music' }, { icon: PlayCircle, label: 'Playing' }, { icon: Radio, label: 'Radio' }, { icon: Mic, label: 'Podcasts' } ].map((item, idx) => (
                    <button key={idx} onClick={(e) => { e.stopPropagation(); setActiveTab5(idx); }} className={
`flex flex-col items-center gap-2 p-3 rounded-2xl transition-all ${ activeTab5 === idx ? 'bg-gray-800 shadow-[inset_0_2px_8px_rgba(0,0,0,0.4)]' : 'bg-gray-900 shadow-[0_4px_12px_rgba(0,0,0,0.3)]' }`
} >
                        <item.icon className={
`w-6 h-6 ${activeTab5 === idx ? 'text-blue-400' : 'text-gray-500'}`
} />
                        <span className={
`text-xs ${activeTab5 === idx ? 'text-blue-400 font-semibold' : 'text-gray-500'}`
}>{item.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};
const TabBarNeumorphismDarkCode = `
import React, { useState } from 'react';
import { Music, PlayCircle, Radio, Mic } from 'lucide-react';

const TabBarNeumorphismDark = () => {
    const [activeTab5, setActiveTab5] = useState(0);
    return (
        <div className="bg-gray-900 rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center"><p className="text-gray-400 font-semibold">Dark Neumorphism</p></div>
            <div className="flex items-center justify-around p-4 bg-gray-900">
                {[ { icon: Music, label: 'Music' }, { icon: PlayCircle, label: 'Playing' }, { icon: Radio, label: 'Radio' }, { icon: Mic, label: 'Podcasts' } ].map((item, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => { e.stopPropagation(); setActiveTab5(idx); }}
                      className={
                        'flex flex-col items-center gap-2 p-3 rounded-2xl transition-all ' +
                        (activeTab5 === idx
                          ? 'bg-gray-800 shadow-[inset_0_2px_8px_rgba(0,0,0,0.4)]'
                          : 'bg-gray-900 shadow-[0_4px_12px_rgba(0,0,0,0.3)]')
                      }
                    >
                        <item.icon
                          className={
                            'w-6 h-6 ' +
                            (activeTab5 === idx ? 'text-blue-400' : 'text-gray-500')
                          }
                        />
                        <span
                          className={
                            'text-xs ' +
                            (activeTab5 === idx ? 'text-blue-400 font-semibold' : 'text-gray-500')
                          }
                        >
                          {item.label}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
};
export default TabBarNeumorphismDark;
`;

// Tab Bar 6: Dock Style
const TabBarDockStyle = () => {
    const [activeTab10, setActiveTab10] = useState(0);
    return (
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 flex items-center justify-center"><p className="text-slate-400 font-semibold">Dock Style</p></div>
            <div className="flex items-end justify-center gap-2 p-4 pb-6">
                {[ { icon: Home, color: 'from-blue-500 to-cyan-500' }, { icon: Target, color: 'from-purple-500 to-pink-500' }, { icon: ShoppingCart, color: 'from-orange-500 to-red-500' }, { icon: MessageCircle, color: 'from-green-500 to-emerald-500' }, { icon: User, color: 'from-violet-500 to-purple-500' } ].map((item, idx) => (
                    <button key={idx} onClick={(e) => { e.stopPropagation(); setActiveTab10(idx); }} className={
`rounded-2xl transition-all duration-300 flex items-center justify-center bg-gradient-to-br ${item.color} ${ activeTab10 === idx ? 'w-16 h-16 shadow-2xl scale-110 -translate-y-2' : 'w-14 h-14 shadow-lg opacity-60' }`
} >
                        <item.icon className="w-7 h-7 text-white" />
                    </button>
                ))}
            </div>
        </div>
    );
};
const TabBarDockStyleCode = `
import React, { useState } from 'react';
import { Home, Target, ShoppingCart, MessageCircle, User } from 'lucide-react';

const TabBarDockStyle = () => {
    const [activeTab10, setActiveTab10] = useState(0);
    return (
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 flex items-center justify-center"><p className="text-slate-400 font-semibold">Dock Style</p></div>
            <div className="flex items-end justify-center gap-2 p-4 pb-6">
                {[ { icon: Home, color: 'from-blue-500 to-cyan-500' }, { icon: Target, color: 'from-purple-500 to-pink-500' }, { icon: ShoppingCart, color: 'from-orange-500 to-red-500' }, { icon: MessageCircle, color: 'from-green-500 to-emerald-500' }, { icon: User, color: 'from-violet-500 to-purple-500' } ].map((item, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => { e.stopPropagation(); setActiveTab10(idx); }}
                      className={
                        'rounded-2xl transition-all duration-300 flex items-center justify-center bg-gradient-to-br ' +
                        item.color + ' ' +
                        (activeTab10 === idx
                          ? 'w-16 h-16 shadow-2xl scale-110 -translate-y-2'
                          : 'w-14 h-14 shadow-lg opacity-60')
                      }
                    >
                        <item.icon className="w-7 h-7 text-white" />
                    </button>
                ))}
            </div>
        </div>
    );
};
export default TabBarDockStyle;
`;


// Tab Bar 7: Bubble Style
const TabBarBubbleStyle = () => {
    const [activeTab7, setActiveTab7] = useState(0);
    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 bg-gradient-to-br from-orange-100 to-amber-100 flex items-center justify-center"><p className="text-gray-600 font-semibold">Bubble Style</p></div>
            <div className="flex items-center justify-around p-4 bg-white">
                {[ { icon: Home, color: 'from-orange-500 to-amber-500' }, { icon: Search, color: 'from-pink-500 to-rose-500' }, { icon: Heart, color: 'from-purple-500 to-violet-500' }, { icon: User, color: 'from-blue-500 to-cyan-500' } ].map((item, idx) => (
                    <button key={idx} onClick={(e) => { e.stopPropagation(); setActiveTab7(idx); }} className={
`w-14 h-14 rounded-full flex items-center justify-center transition-all ${ activeTab7 === idx ? 
`bg-gradient-to-br ${item.color} shadow-lg scale-110`
 : 'bg-gray-100' }
`} >
                        <item.icon className={
`w-6 h-6 ${activeTab7 === idx ? 'text-white' : 'text-gray-400'}`
} />
                    </button>
                ))}
            </div>
        </div>
    );
};
const TabBarBubbleStyleCode = `
import React, { useState } from 'react';
import { Home, Search, Heart, User } from 'lucide-react';

const TabBarBubbleStyle = () => {
    const [activeTab7, setActiveTab7] = useState(0);
    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 bg-gradient-to-br from-orange-100 to-amber-100 flex items-center justify-center"><p className="text-gray-600 font-semibold">Bubble Style</p></div>
            <div className="flex items-center justify-around p-4 bg-white">
                {[ { icon: Home, color: 'from-orange-500 to-amber-500' }, { icon: Search, color: 'from-pink-500 to-rose-500' }, { icon: Heart, color: 'from-purple-500 to-violet-500' }, { icon: User, color: 'from-blue-500 to-cyan-500' } ].map((item, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => { e.stopPropagation(); setActiveTab7(idx); }}
                      className={
                        'w-14 h-14 rounded-full flex items-center justify-center transition-all ' +
                        (activeTab7 === idx
                          ? 'bg-gradient-to-br ' + item.color + ' shadow-lg scale-110'
                          : 'bg-gray-100')
                      }
                    >
                        <item.icon
                          className={
                            'w-6 h-6 ' +
                            (activeTab7 === idx ? 'text-white' : 'text-gray-400')
                          }
                        />
                    </button>
                ))}
            </div>
        </div>
    );
};
export default TabBarBubbleStyle;
`;

// Tab Bar 8: Sliding Indicator
const TabBarSlidingIndicator = () => {
    const [activeTab8, setActiveTab8] = useState(0);
    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 bg-gradient-to-br from-indigo-100 to-blue-100 flex items-center justify-center"><p className="text-gray-600 font-semibold">Sliding Indicator</p></div>
            <div className="relative p-4">
                <div className="relative flex items-center bg-gray-100 rounded-2xl">
                    <div className="absolute h-full w-1/4 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl transition-all duration-300 shadow-lg" style={{ left: `${activeTab8 * 25}%` }} />
                    {[ { icon: Home }, { icon: Grid }, { icon: Zap }, { icon: User } ].map((item, idx) => (
                        <button key={idx} onClick={(e) => { e.stopPropagation(); setActiveTab8(idx); }} className="flex-1 flex items-center justify-center py-3 z-10 relative">
                            <item.icon className={
`w-6 h-6 transition-colors ${activeTab8 === idx ? 'text-white' : 'text-gray-400'}`
} />
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};
const TabBarSlidingIndicatorCode = `
import React, { useState } from 'react';
import { Home, Grid, Zap, User } from 'lucide-react';

const TabBarSlidingIndicator = () => {
    const [activeTab8, setActiveTab8] = useState(0);
    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 bg-gradient-to-br from-indigo-100 to-blue-100 flex items-center justify-center"><p className="text-gray-600 font-semibold">Sliding Indicator</p></div>
            <div className="relative p-4">
                <div className="relative flex items-center bg-gray-100 rounded-2xl">
                    <div
                      className="absolute h-full w-1/4 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl transition-all duration-300 shadow-lg"
                      style={{ left: activeTab8 * 25 + '%' }}
                    />
                    {[ { icon: Home }, { icon: Grid }, { icon: Zap }, { icon: User } ].map((item, idx) => (
                        <button key={idx} onClick={(e) => { e.stopPropagation(); setActiveTab8(idx); }} className="flex-1 flex items-center justify-center py-3 z-10 relative">
                            <item.icon
                              className={
                                'w-6 h-6 transition-colors ' +
                                (activeTab8 === idx ? 'text-white' : 'text-gray-400')
                              }
                            />
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};
export default TabBarSlidingIndicator;
`;


// Tab Bar 9: Segmented Control
const TabBarSegmentedControl = () => {
    const [activeTab9, setActiveTab9] = useState(0);
    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center"><p className="text-gray-600 font-semibold">Segmented Control</p></div>
            <div className="p-4 bg-white">
                <div className="bg-gray-100 rounded-2xl p-1 flex">
                    {[ { icon: Home, label: 'Home' }, { icon: Award, label: 'Rewards' }, { icon: Activity, label: 'Activity' } ].map((item, idx) => (
                        <button key={idx} onClick={(e) => { e.stopPropagation(); setActiveTab9(idx); }} className={
`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all ${ activeTab9 === idx ? 'bg-white shadow-md' : 'text-gray-600' }`
} >
                            <item.icon className={
`w-5 h-5 ${activeTab9 === idx ? 'text-green-600' : 'text-gray-500'}`
} />
                            <span className={
`text-sm font-medium ${activeTab9 === idx ? 'text-green-600' : 'text-gray-600'}`
}>{item.label}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};
const TabBarSegmentedControlCode = `
import React, { useState } from 'react';
import { Home, Award, Activity } from 'lucide-react';

const TabBarSegmentedControl = () => {
    const [activeTab9, setActiveTab9] = useState(0);
    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center"><p className="text-gray-600 font-semibold">Segmented Control</p></div>
            <div className="p-4 bg-white">
                <div className="bg-gray-100 rounded-2xl p-1 flex">
                    {[ { icon: Home, label: 'Home' }, { icon: Award, label: 'Rewards' }, { icon: Activity, label: 'Activity' } ].map((item, idx) => (
                        <button
                          key={idx}
                          onClick={(e) => { e.stopPropagation(); setActiveTab9(idx); }}
                          className={
                            'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all ' +
                            (activeTab9 === idx ? 'bg-white shadow-md' : 'text-gray-600')
                          }
                        >
                            <item.icon
                              className={
                                'w-5 h-5 ' +
                                (activeTab9 === idx ? 'text-green-600' : 'text-gray-500')
                              }
                            />
                            <span
                              className={
                                'text-sm font-medium ' +
                                (activeTab9 === idx ? 'text-green-600' : 'text-gray-600')
                              }
                            >
                              {item.label}
                            </span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};
export default TabBarSegmentedControl;
`;


// Tab Bar 10: Classic iOS Style
const TabBarClassicIOSStyle = () => {
    const [activeTab1, setActiveTab1] = useState(0);
    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center"><p className="text-gray-600 font-semibold">Classic iOS Style</p></div>
            <div className="flex items-center justify-around py-3 px-4 border-t border-gray-200 bg-white/80 backdrop-blur-lg">
                {[ { icon: Home, label: 'Home' }, { icon: Search, label: 'Search' }, { icon: Heart, label: 'Saved' }, { icon: User, label: 'Profile' } ].map((item, idx) => (
                    <button key={idx} onClick={(e) => { e.stopPropagation(); setActiveTab1(idx); }} className="flex flex-col items-center gap-1 px-4 py-2 transition-all">
                        <item.icon className={
`w-6 h-6 ${activeTab1 === idx ? 'text-blue-600' : 'text-gray-400'}`
} />
                        <span className={
`text-xs font-medium ${activeTab1 === idx ? 'text-blue-600' : 'text-gray-500'}`
}>{item.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};
const TabBarClassicIOSStyleCode = `
import React, { useState } from 'react';
import { Home, Search, Heart, User } from 'lucide-react';

const TabBarClassicIOSStyle = () => {
    const [activeTab1, setActiveTab1] = useState(0);
    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
            <div className="h-64 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center"><p className="text-gray-600 font-semibold">Classic iOS Style</p></div>
            <div className="flex items-center justify-around py-3 px-4 border-t border-gray-200 bg-white/80 backdrop-blur-lg">
                {[ { icon: Home, label: 'Home' }, { icon: Search, label: 'Search' }, { icon: Heart, label: 'Saved' }, { icon: User, label: 'Profile' } ].map((item, idx) => (
                    <button key={idx} onClick={(e) => { e.stopPropagation(); setActiveTab1(idx); }} className="flex flex-col items-center gap-1 px-4 py-2 transition-all">
                        <item.icon
                          className={
                            'w-6 h-6 ' +
                            (activeTab1 === idx ? 'text-blue-600' : 'text-gray-400')
                          }
                        />
                        <span
                          className={
                            'text-xs font-medium ' +
                            (activeTab1 === idx ? 'text-blue-600' : 'text-gray-500')
                          }
                        >
                          {item.label}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
};
export default TabBarClassicIOSStyle;
`;

export const tabBarComponents = [
    { name: 'Glassmorphism', component: <TabBarGlassmorphism />, code: TabBarGlassmorphismCode },
    { name: 'Floating with Center Action', component: <TabBarFloatingCenterAction />, code: TabBarFloatingCenterActionCode },
    { name: 'Pill Style with Active Indicator', component: <TabBarPillStyle />, code: TabBarPillStyleCode },
    { name: 'Minimal with Top Indicator', component: <TabBarMinimalTopIndicator />, code: TabBarMinimalTopIndicatorCode },
    { name: 'Neumorphism Dark', component: <TabBarNeumorphismDark />, code: TabBarNeumorphismDarkCode },
    { name: 'Dock Style', component: <TabBarDockStyle />, code: TabBarDockStyleCode },
    { name: 'Bubble Style', component: <TabBarBubbleStyle />, code: TabBarBubbleStyleCode },
    { name: 'Sliding Indicator', component: <TabBarSlidingIndicator />, code: TabBarSlidingIndicatorCode },
    { name: 'Segmented Control', component: <TabBarSegmentedControl />, code: TabBarSegmentedControlCode },
    { name: 'Classic iOS Style', component: <TabBarClassicIOSStyle />, code: TabBarClassicIOSStyleCode },
];

// --- AUTH COMPONENTS ---

// Auth 1: Dark Elegant - Inspired by BTR.fi
const AuthDarkElegant = () => {
    const [showPassword1, setShowPassword1] = useState(false);
    const [agreed, setAgreed] = useState(false);
    return (
        <div className="bg-gray-900 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-orange-600/20 to-transparent rounded-full blur-3xl animate-pulse"></div>
            <div className="relative z-10">
                <div className="text-center mb-8">
                    <h2 className="text-4xl font-bold text-white mb-2 tracking-tight">Create Your Account</h2>
                    <p className="text-gray-400">Join us and explore the best</p>
                </div>
                <div className="space-y-6">
                    <div>
                        <label className="block text-gray-400 text-sm mb-2">Enter Email</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                            <input type="email" placeholder="your@email.com" className="w-full pl-12 pr-4 py-4 bg-gray-800 border border-gray-700 rounded-2xl text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-gray-400 text-sm mb-2">Create Password</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                            <input type={showPassword1 ? "text" : "password"} placeholder="••••••••" className="w-full pl-12 pr-12 py-4 bg-gray-800 border border-gray-700 rounded-2xl text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all" />
                            <button onClick={(e) => { e.stopPropagation(); setShowPassword1(!showPassword1); }} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                                {showPassword1 ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>
                    <label className="flex items-center gap-3 cursor-pointer group">
                        <div className="w-5 h-5 rounded border-2 border-gray-600 bg-gray-800 flex items-center justify-center transition-all group-hover:border-orange-500">
                            <Check className={`w-4 h-4 text-orange-500 transition-all transform scale-0 ${agreed ? 'scale-100' : ''}`} />
                        </div>
                        <input type="checkbox" checked={agreed} onChange={(e) => { e.stopPropagation(); setAgreed(e.target.checked); }} className="opacity-0 absolute" />
                        <span className="text-gray-400 text-sm group-hover:text-white">I Agree To The Terms & Privacy Policy</span>
                    </label>
                    <button onClick={(e) => e.stopPropagation()} className="w-full py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-orange-500/40 transition-all shadow-md transform hover:-translate-y-1">
                        Create Account
                    </button>
                    <div className="text-center text-gray-500 text-sm my-4">or sign up via</div>
                    <div className="grid grid-cols-3 gap-3">
                        <button onClick={(e) => e.stopPropagation()} className="py-3 bg-gray-800 border border-gray-700 rounded-2xl hover:bg-gray-700 hover:border-gray-600 transition-all flex items-center justify-center gap-2 group">
                            <svg className="w-5 h-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                            <span className="text-white text-sm font-medium">Google</span>
                        </button>
                        <button onClick={(e) => e.stopPropagation()} className="py-3 bg-gray-800 border border-gray-700 rounded-2xl hover:bg-gray-700 hover:border-gray-600 transition-all flex items-center justify-center gap-2 group">
                            <Apple className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
                            <span className="text-white text-sm font-medium">Apple</span>
                        </button>
                        <button onClick={(e) => e.stopPropagation()} className="py-3 bg-blue-600 border border-blue-500 rounded-2xl hover:bg-blue-700 transition-all flex items-center justify-center gap-2 group">
                            <svg className="w-5 h-5 text-white group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24"><path d="M23.643 4.937c-.835.37-1.732.62-2.675.733.962-.576 1.7-1.49 2.048-2.578-.9.534-1.897.922-2.958 1.13-.85-.904-2.06-1.47-3.4-1.47-2.572 0-4.658 2.086-4.658 4.66 0 .364.042.718.12 1.06-3.873-.195-7.304-2.05-9.602-4.87-.4.69-.63 1.49-.63 2.342 0 1.616.823 3.043 2.072 3.878-.764-.025-1.482-.234-2.11-.583v.06c0 2.257 1.605 4.14 3.737 4.568-.39.106-.803.163-1.227.163-.3 0-.593-.028-.877-.082.593 1.85 2.313 3.198 4.352 3.234-1.595 1.25-3.604 1.995-5.786 1.995-.376 0-.747-.022-1.112-.065 2.062 1.32 4.51 2.093 7.14 2.093 8.57 0 13.255-7.098 13.255-13.254 0-.2-.005-.402-.014-.602.91-.658 1.7-1.477 2.323-2.41z"/></svg>
                            <span className="text-white text-sm font-medium">Twitter</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
const AuthDarkElegantCode = `
import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, Apple, Twitter, Check } from 'lucide-react';

const AuthDarkElegant = () => {
    const [showPassword1, setShowPassword1] = useState(false);
    const [agreed, setAgreed] = useState(false);
    return (
        <div className="bg-gray-900 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-orange-600/20 to-transparent rounded-full blur-3xl animate-pulse"></div>
            <div className="relative z-10">
                <div className="text-center mb-8">
                    <h2 className="text-4xl font-bold text-white mb-2 tracking-tight">Create Your Account</h2>
                    <p className="text-gray-400">Join us and explore the best</p>
                </div>
                <div className="space-y-6">
                    <div>
                        <label className="block text-gray-400 text-sm mb-2">Enter Email</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                            <input type="email" placeholder="your@email.com" className="w-full pl-12 pr-4 py-4 bg-gray-800 border border-gray-700 rounded-2xl text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-gray-400 text-sm mb-2">Create Password</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                            <input type={showPassword1 ? "text" : "password"} placeholder="••••••••" className="w-full pl-12 pr-12 py-4 bg-gray-800 border border-gray-700 rounded-2xl text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all" />
                            <button onClick={(e) => { e.stopPropagation(); setShowPassword1(!showPassword1); }} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                                {showPassword1 ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>
                    <label className="flex items-center gap-3 cursor-pointer group">
                        <div className="w-5 h-5 rounded border-2 border-gray-600 bg-gray-800 flex items-center justify-center transition-all group-hover:border-orange-500">
                            <Check
                              className={
                                'w-4 h-4 text-orange-500 transition-all transform scale-0 ' +
                                (agreed ? 'scale-100' : '')
                              }
                            />
                        </div>
                        <input type="checkbox" checked={agreed} onChange={(e) => { e.stopPropagation(); setAgreed(e.target.checked); }} className="opacity-0 absolute" />
                        <span className="text-gray-400 text-sm group-hover:text-white">I Agree To The Terms & Privacy Policy</span>
                    </label>
                    <button onClick={(e) => e.stopPropagation()} className="w-full py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-orange-500/40 transition-all shadow-md transform hover:-translate-y-1">
                        Create Account
                    </button>
                    <div className="text-center text-gray-500 text-sm my-4">or sign up via</div>
                    <div className="grid grid-cols-3 gap-3">
                        <button onClick={(e) => e.stopPropagation()} className="py-3 bg-gray-800 border border-gray-700 rounded-2xl hover:bg-gray-700 hover:border-gray-600 transition-all flex items-center justify-center gap-2 group">
                            <svg className="w-5 h-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                            <span className="text-white text-sm font-medium">Google</span>
                        </button>
                        <button onClick={(e) => e.stopPropagation()} className="py-3 bg-gray-800 border border-gray-700 rounded-2xl hover:bg-gray-700 hover:border-gray-600 transition-all flex items-center justify-center gap-2 group">
                            <Apple className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
                            <span className="text-white text-sm font-medium">Apple</span>
                        </button>
                        <button onClick={(e) => e.stopPropagation()} className="py-3 bg-blue-600 border border-blue-500 rounded-2xl hover:bg-blue-700 transition-all flex items-center justify-center gap-2 group">
                            <svg className="w-5 h-5 text-white group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24"><path d="M23.643 4.937c-.835.37-1.732.62-2.675.733.962-.576 1.7-1.49 2.048-2.578-.9.534-1.897.922-2.958 1.13-.85-.904-2.06-1.47-3.4-1.47-2.572 0-4.658 2.086-4.658 4.66 0 .364.042.718.12 1.06-3.873-.195-7.304-2.05-9.602-4.87-.4.69-.63 1.49-.63 2.342 0 1.616.823 3.043 2.072 3.878-.764-.025-1.482-.234-2.11-.583v.06c0 2.257 1.605 4.14 3.737 4.568-.39.106-.803.163-1.227.163-.3 0-.593-.028-.877-.082.593 1.85 2.313 3.198 4.352 3.234-1.595 1.25-3.604 1.995-5.786 1.995-.376 0-.747-.022-1.112-.065 2.062 1.32 4.51 2.093 7.14 2.093 8.57 0 13.255-7.098 13.255-13.254 0-.2-.005-.402-.014-.602.91-.658 1.7-1.477 2.323-2.41z"/></svg>
                            <span className="text-white text-sm font-medium">Twitter</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default AuthDarkElegant;
`;

// Auth 2: Split Screen - Gradient Hero
const AuthSplitScreenGradientHero = () => {
    const [showPassword2, setShowPassword2] = useState(false);
    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-2xl">
            <div className="bg-gradient-to-br from-cyan-600 via-teal-600 to-emerald-600 p-8 text-white">
                <h2 className="text-3xl font-bold mb-2">Welcome Back</h2>
                <p className="text-cyan-100">Sign in to continue your journey</p>
            </div>
            <div className="p-8 space-y-4">
                <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input type="email" placeholder="Email address" className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-transparent rounded-2xl focus:outline-none focus:border-cyan-600 focus:bg-white transition-all" />
                </div>
                <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input type={showPassword2 ? "text" : "password"} placeholder="Password" className="w-full pl-12 pr-12 py-4 bg-gray-50 border-2 border-transparent rounded-2xl focus:outline-none focus:border-cyan-600 focus:bg-white transition-all" />
                    <button onClick={(e) => { e.stopPropagation(); setShowPassword2(!showPassword2); }} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        {showPassword2 ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                </div>
                <div className="flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" className="w-4 h-4 rounded border-gray-300" />
                        <span className="text-gray-600">Remember me</span>
                    </label>
                    <a href="#" onClick={(e) => e.stopPropagation()} className="text-cyan-600 font-semibold hover:text-cyan-700">Forgot password?</a>
                </div>
                <button onClick={(e) => e.stopPropagation()} className="w-full py-4 bg-gradient-to-r from-cyan-600 to-teal-600 text-white rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 group">
                    Sign In
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-4 bg-white text-gray-500">Or continue with</span>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <button onClick={(e) => e.stopPropagation()} className="py-3 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                        <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                        <span className="font-semibold text-gray-700">Google</span>
                    </button>
                    <button onClick={(e) => e.stopPropagation()} className="py-3 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                        <Apple className="w-5 h-5 text-gray-700" />
                        <span className="font-semibold text-gray-700">Apple</span>
                    </button>
                </div>
                <p className="text-center text-sm text-gray-600 mt-6">
                    Don't have an account? <a href="#" onClick={(e) => e.stopPropagation()} className="text-cyan-600 font-semibold hover:text-cyan-700">Sign up</a>
                </p>
            </div>
        </div>
    );
};
const AuthSplitScreenGradientHeroCode = `
import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Apple } from 'lucide-react';

const AuthSplitScreenGradientHero = () => {
    const [showPassword2, setShowPassword2] = useState(false);
    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-2xl">
            <div className="bg-gradient-to-br from-cyan-600 via-teal-600 to-emerald-600 p-8 text-white">
                <h2 className="text-3xl font-bold mb-2">Welcome Back</h2>
                <p className="text-cyan-100">Sign in to continue your journey</p>
            </div>
            <div className="p-8 space-y-4">
                <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input type="email" placeholder="Email address" className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-transparent rounded-2xl focus:outline-none focus:border-cyan-600 focus:bg-white transition-all" />
                </div>
                <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input type={showPassword2 ? "text" : "password"} placeholder="Password" className="w-full pl-12 pr-12 py-4 bg-gray-50 border-2 border-transparent rounded-2xl focus:outline-none focus:border-cyan-600 focus:bg-white transition-all" />
                    <button onClick={(e) => { e.stopPropagation(); setShowPassword2(!showPassword2); }} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        {showPassword2 ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                </div>
                <div className="flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" className="w-4 h-4 rounded border-gray-300" />
                        <span className="text-gray-600">Remember me</span>
                    </label>
                    <a href="#" onClick={(e) => e.stopPropagation()} className="text-cyan-600 font-semibold hover:text-cyan-700">Forgot password?</a>
                </div>
                <button onClick={(e) => e.stopPropagation()} className="w-full py-4 bg-gradient-to-r from-cyan-600 to-teal-600 text-white rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 group">
                    Sign In
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-4 bg-white text-gray-500">Or continue with</span>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <button onClick={(e) => e.stopPropagation()} className="py-3 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                        <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                        <span className="font-semibold text-gray-700">Google</span>
                    </button>
                    <button onClick={(e) => e.stopPropagation()} className="py-3 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                        <Apple className="w-5 h-5 text-gray-700" />
                        <span className="font-semibold text-gray-700">Apple</span>
                    </button>
                </div>
                <p className="text-center text-sm text-gray-600 mt-6">
                    Don't have an account? <a href="#" onClick={(e) => e.stopPropagation()} className="text-cyan-600 font-semibold hover:text-cyan-700">Sign up</a>
                </p>
            </div>
        </div>
    );
};
export default AuthSplitScreenGradientHero;
`;

// Auth 3: Minimal Centered - Clean & Modern
const AuthMinimalCentered = () => {
    const [showPassword3, setShowPassword3] = useState(false);
    return (
        <div className="bg-white rounded-3xl p-8 shadow-xl">
            <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-3xl mx-auto mb-4 flex items-center justify-center">
                    <User className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Create Account</h2>
                <p className="text-gray-600 text-sm">Get started in seconds</p>
            </div>
            <div className="space-y-4">
                <input type="text" placeholder="Full Name" className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-600 transition-all" />
                <input type="email" placeholder="Email Address" className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-600 transition-all" />
                <div className="relative">
                    <input type={showPassword3 ? "text" : "password"} placeholder="Password" className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-600 transition-all" />
                    <button onClick={(e) => { e.stopPropagation(); setShowPassword3(!showPassword3); }} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                        {showPassword3 ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                </div>
                <button onClick={(e) => e.stopPropagation()} className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all">
                    Create Account
                </button>
                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-4 bg-white text-gray-500">OR</span>
                    </div>
                </div>
                <div className="space-y-3">
                    <button onClick={(e) => e.stopPropagation()} className="w-full py-3 bg-white border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-all flex items-center justify-center gap-3">
                        <Chrome className="w-5 h-5" />
                        <span className="font-semibold text-gray-700">Continue with Google</span>
                    </button>
                    <button onClick={(e) => e.stopPropagation()} className="w-full py-3 bg-black text-white rounded-xl hover:bg-gray-800 transition-all flex items-center justify-center gap-3">
                        <Apple className="w-5 h-5" />
                        <span className="font-semibold">Continue with Apple</span>
                    </button>
                </div>
                <p className="text-center text-xs text-gray-500 mt-6">
                    By signing up, you agree to our <a href="#" onClick={(e) => e.stopPropagation()} className="text-blue-600 hover:underline">Terms</a> and <a href="#" onClick={(e) => e.stopPropagation()} className="text-blue-600 hover:underline">Privacy Policy</a>
                </p>
            </div>
        </div>
    );
};
const AuthMinimalCenteredCode = `
import React, { useState } from 'react';
import { User, Eye, EyeOff, Chrome, Apple } from 'lucide-react';

const AuthMinimalCentered = () => {
    const [showPassword3, setShowPassword3] = useState(false);
    return (
        <div className="bg-white rounded-3xl p-8 shadow-xl">
            <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-3xl mx-auto mb-4 flex items-center justify-center">
                    <User className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Create Account</h2>
                <p className="text-gray-600 text-sm">Get started in seconds</p>
            </div>
            <div className="space-y-4">
                <input type="text" placeholder="Full Name" className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-600 transition-all" />
                <input type="email" placeholder="Email Address" className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-600 transition-all" />
                <div className="relative">
                    <input type={showPassword3 ? "text" : "password"} placeholder="Password" className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-600 transition-all" />
                    <button onClick={(e) => { e.stopPropagation(); setShowPassword3(!showPassword3); }} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                        {showPassword3 ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                </div>
                <button onClick={(e) => e.stopPropagation()} className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all">
                    Create Account
                </button>
                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-4 bg-white text-gray-500">OR</span>
                    </div>
                </div>
                <div className="space-y-3">
                    <button onClick={(e) => e.stopPropagation()} className="w-full py-3 bg-white border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-all flex items-center justify-center gap-3">
                        <Chrome className="w-5 h-5" />
                        <span className="font-semibold text-gray-700">Continue with Google</span>
                    </button>
                    <button onClick={(e) => e.stopPropagation()} className="w-full py-3 bg-black text-white rounded-xl hover:bg-gray-800 transition-all flex items-center justify-center gap-3">
                        <Apple className="w-5 h-5" />
                        <span className="font-semibold">Continue with Apple</span>
                    </button>
                </div>
                <p className="text-center text-xs text-gray-500 mt-6">
                    By signing up, you agree to our <a href="#" onClick={(e) => e.stopPropagation()} className="text-blue-600 hover:underline">Terms</a> and <a href="#" onClick={(e) => e.stopPropagation()} className="text-blue-600 hover:underline">Privacy Policy</a>
                </p>
            </div>
        </div>
    );
};
export default AuthMinimalCentered;
`;

// Auth 4: Brand Guidelines - Orange Sunset Theme
const AuthBrandGuidelinesOrangeSunset = () => {
    const [showPassword4, setShowPassword4] = useState(false);
    return (
        <div className="bg-gray-900 rounded-3xl overflow-hidden shadow-2xl">
            <div className="relative h-32 bg-gradient-to-r from-orange-600 via-amber-500 to-orange-400 overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex gap-2">
                        <div className="w-8 h-16 bg-white/30 rounded-full"></div>
                        <div className="w-8 h-16 bg-white/50 rounded-full"></div>
                        <div className="w-8 h-16 bg-white/70 rounded-full"></div>
                    </div>
                </div>
            </div>
            <div className="p-8">
                <div className="mb-8">
                    <h2 className="text-4xl font-bold text-white mb-2">Harness</h2>
                    <p className="text-gray-400">Harness the power of the sun</p>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="block text-gray-400 text-sm font-medium mb-2">Email</label>
                        <input type="email" placeholder="Enter your email" className="w-full px-4 py-4 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder:text-gray-600 focus:outline-none focus:border-orange-500 transition-all" />
                    </div>
                    <div>
                        <label className="block text-gray-400 text-sm font-medium mb-2">Password</label>
                        <div className="relative">
                            <input type={showPassword4 ? "text" : "password"} placeholder="Enter your password" className="w-full px-4 py-4 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder:text-gray-600 focus:outline-none focus:border-orange-500 transition-all" />
                            <button onClick={(e) => { e.stopPropagation(); setShowPassword4(!showPassword4); }} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                                {showPassword4 ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>
                    <button onClick={(e) => e.stopPropagation()} className="w-full py-4 bg-gradient-to-r from-orange-600 to-amber-500 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all">
                        Sign In
                    </button>
                    <div className="flex items-center justify-between text-sm text-gray-400 pt-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" className="w-4 h-4 rounded border-gray-700 bg-gray-800" />
                            <span>Remember me</span>
                        </label>
                        <a href="#" onClick={(e) => e.stopPropagation()} className="text-orange-500 hover:text-orange-400 transition-colors">Forgot?</a>
                    </div>
                    <div className="pt-4">
                        <p className="text-center text-gray-500 text-sm">
                            Don't have an account? <a href="#" onClick={(e) => e.stopPropagation()} className="text-orange-500 font-semibold hover:text-orange-400">Sign up</a>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};
const AuthBrandGuidelinesOrangeSunsetCode = `
import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const AuthBrandGuidelinesOrangeSunset = () => {
    const [showPassword4, setShowPassword4] = useState(false);
    return (
        <div className="bg-gray-900 rounded-3xl overflow-hidden shadow-2xl">
            <div className="relative h-32 bg-gradient-to-r from-orange-600 via-amber-500 to-orange-400 overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex gap-2">
                        <div className="w-8 h-16 bg-white/30 rounded-full"></div>
                        <div className="w-8 h-16 bg-white/50 rounded-full"></div>
                        <div className="w-8 h-16 bg-white/70 rounded-full"></div>
                    </div>
                </div>
            </div>
            <div className="p-8">
                <div className="mb-8">
                    <h2 className="text-4xl font-bold text-white mb-2">Harness</h2>
                    <p className="text-gray-400">Harness the power of the sun</p>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="block text-gray-400 text-sm font-medium mb-2">Email</label>
                        <input type="email" placeholder="Enter your email" className="w-full px-4 py-4 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder:text-gray-600 focus:outline-none focus:border-orange-500 transition-all" />
                    </div>
                    <div>
                        <label className="block text-gray-400 text-sm font-medium mb-2">Password</label>
                        <div className="relative">
                            <input type={showPassword4 ? "text" : "password"} placeholder="Enter your password" className="w-full px-4 py-4 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder:text-gray-600 focus:outline-none focus:border-orange-500 transition-all" />
                            <button onClick={(e) => { e.stopPropagation(); setShowPassword4(!showPassword4); }} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                                {showPassword4 ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>
                    <button onClick={(e) => e.stopPropagation()} className="w-full py-4 bg-gradient-to-r from-orange-600 to-amber-500 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all">
                        Sign In
                    </button>
                    <div className="flex items-center justify-between text-sm text-gray-400 pt-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" className="w-4 h-4 rounded border-gray-700 bg-gray-800" />
                            <span>Remember me</span>
                        </label>
                        <a href="#" onClick={(e) => e.stopPropagation()} className="text-orange-500 hover:text-orange-400 transition-colors">Forgot?</a>
                    </div>
                    <div className="pt-4">
                        <p className="text-center text-gray-500 text-sm">
                            Don't have an account? <a href="#" onClick={(e) => e.stopPropagation()} className="text-orange-500 font-semibold hover:text-orange-400">Sign up</a>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default AuthBrandGuidelinesOrangeSunset;
`;

// Auth 5: Nature Inspired - Minimal Clean
const AuthNatureInspiredMinimalClean = () => {
    const [showPassword5, setShowPassword5] = useState(false);
    return (
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
            <div className="mb-10">
                <h1 className="text-4xl font-light text-gray-900 mb-1">Natural</h1>
                <p className="text-gray-500">Inspired by Nature</p>
            </div>
            <div className="space-y-4">
                <input type="text" placeholder="Full Name" className="w-full px-0 py-3 border-b-2 border-gray-200 focus:outline-none focus:border-gray-900 transition-colors text-gray-900 placeholder:text-gray-400" />
                <input type="email" placeholder="Email Address" className="w-full px-0 py-3 border-b-2 border-gray-200 focus:outline-none focus:border-gray-900 transition-colors text-gray-900 placeholder:text-gray-400" />
                <div className="relative">
                    <input type={showPassword5 ? "text" : "password"} placeholder="Password" className="w-full px-0 py-3 border-b-2 border-gray-200 focus:outline-none focus:border-gray-900 transition-colors text-gray-900 placeholder:text-gray-400" />
                    <button onClick={(e) => { e.stopPropagation(); setShowPassword5(!showPassword5); }} className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        {showPassword5 ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                </div>
                <button onClick={(e) => e.stopPropagation()} className="w-full mt-8 py-4 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-all">
                    Create Account
                </button>
                <div className="relative my-8">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200"></div>
                    </div>
                    <div className="relative flex justify-center text-xs">
                        <span className="px-3 bg-white text-gray-400 uppercase tracking-wider">Or</span>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <button onClick={(e) => e.stopPropagation()} className="py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                        <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                        <span className="text-sm font-medium text-gray-700">Google</span>
                    </button>
                    <button onClick={(e) => e.stopPropagation()} className="py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                        <Apple className="w-5 h-5 text-gray-700" />
                        <span className="text-sm font-medium text-gray-700">Apple</span>
                    </button>
                </div>
                <p className="text-center text-sm text-gray-500 mt-6">
                    Already have an account? <a href="#" onClick={(e) => e.stopPropagation()} className="text-gray-900 font-medium hover:underline">Sign in</a>
                </p>
            </div>
        </div>
    );
};
const AuthNatureInspiredMinimalCleanCode = `
import React, { useState } from 'react';
import { Eye, EyeOff, Apple } from 'lucide-react';

const AuthNatureInspiredMinimalClean = () => {
    const [showPassword5, setShowPassword5] = useState(false);
    return (
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
            <div className="mb-10">
                <h1 className="text-4xl font-light text-gray-900 mb-1">Natural</h1>
                <p className="text-gray-500">Inspired by Nature</p>
            </div>
            <div className="space-y-4">
                <input type="text" placeholder="Full Name" className="w-full px-0 py-3 border-b-2 border-gray-200 focus:outline-none focus:border-gray-900 transition-colors text-gray-900 placeholder:text-gray-400" />
                <input type="email" placeholder="Email Address" className="w-full px-0 py-3 border-b-2 border-gray-200 focus:outline-none focus:border-gray-900 transition-colors text-gray-900 placeholder:text-gray-400" />
                <div className="relative">
                    <input type={showPassword5 ? "text" : "password"} placeholder="Password" className="w-full px-0 py-3 border-b-2 border-gray-200 focus:outline-none focus:border-gray-900 transition-colors text-gray-900 placeholder:text-gray-400" />
                    <button onClick={(e) => { e.stopPropagation(); setShowPassword5(!showPassword5); }} className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        {showPassword5 ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                </div>
                <button onClick={(e) => e.stopPropagation()} className="w-full mt-8 py-4 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-all">
                    Create Account
                </button>
                <div className="relative my-8">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200"></div>
                    </div>
                    <div className="relative flex justify-center text-xs">
                        <span className="px-3 bg-white text-gray-400 uppercase tracking-wider">Or</span>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <button onClick={(e) => e.stopPropagation()} className="py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                        <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                        <span className="text-sm font-medium text-gray-700">Google</span>
                    </button>
                    <button onClick={(e) => e.stopPropagation()} className="py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                        <Apple className="w-5 h-5 text-gray-700" />
                        <span className="text-sm font-medium text-gray-700">Apple</span>
                    </button>
                </div>
                <p className="text-center text-sm text-gray-500 mt-6">
                    Already have an account? <a href="#" onClick={(e) => e.stopPropagation()} className="text-gray-900 font-medium hover:underline">Sign in</a>
                </p>
            </div>
        </div>
    );
};
export default AuthNatureInspiredMinimalClean;
`;

export const authComponents = [
    { name: 'Dark Elegant - Inspired by BTR.fi', component: <AuthDarkElegant />, code: AuthDarkElegantCode },
    { name: 'Split Screen - Gradient Hero', component: <AuthSplitScreenGradientHero />, code: AuthSplitScreenGradientHeroCode },
    { name: 'Minimal Centered - Clean & Modern', component: <AuthMinimalCentered />, code: AuthMinimalCenteredCode },
    { name: 'Brand Guidelines - Orange Sunset Theme', component: <AuthBrandGuidelinesOrangeSunset />, code: AuthBrandGuidelinesOrangeSunsetCode },
    { name: 'Nature Inspired - Minimal Clean', component: <AuthNatureInspiredMinimalClean />, code: AuthNatureInspiredMinimalCleanCode },
];