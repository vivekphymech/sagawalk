import React, { useState, useRef, useEffect } from 'react';
import { Menu, X, Eye, EyeOff, ChevronRight, Bed, Mic, Footprints, Bell, Home, Search, User, Settings, Mail, Lock, Phone, MessageSquare, Heart, MapPin, Clock, Users, Star, TrendingUp, Zap, Award, MoreVertical, ShoppingCart, Compass, MessageCircle, Plus, Grid, Bookmark, Camera, Map, Music, PlayCircle, Radio, Target, Activity, Play, Pause, Volume2, SkipForward, SkipBack } from 'lucide-react';
import { motion } from "framer-motion";
import AuthComponents from './AuthComponents';

const ComponentShowcase = ({ activeTab }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  // Global Glass Styles
  const glassStyles = `
    .glass-bg-wrapper {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #4facfe 75%, #00f2fe 100%);
      padding: 2rem;
      border-radius: 1.5rem;
      position: relative;
      overflow: hidden;
    }
    .glass-bg-wrapper::before {
      content: '';
      position: absolute;
      width: 200px;
      height: 200px;
      background: radial-gradient(circle, rgba(255,255,255,0.3), transparent);
      border-radius: 50%;
      top: -50px;
      right: -50px;
      animation: float 6s ease-in-out infinite;
    }
    .glass-bg-wrapper::after {
      content: '';
      position: absolute;
      width: 150px;
      height: 150px;
      background: radial-gradient(circle, rgba(255,255,255,0.2), transparent);
      border-radius: 50%;
      bottom: -30px;
      left: -30px;
      animation: float 8s ease-in-out infinite reverse;
    }
    @keyframes float {
      0%, 100% { transform: translate(0, 0); }
      50% { transform: translate(20px, 20px); }
    }
    .glass-effect {
      background: rgba(255, 255, 255, 0.15);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.3);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
    }
  `;

  
  // Button Components
  const Buttons = () => {
    const buttonGroups = [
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
          { label: "Elite", color: "bg-gradient-to-r from-amber-400 to-yellow-500 text-white rounded-full font-semibold" },
          { label: "Gold Pass", color: "bg-gradient-to-r from-yellow-200 to-amber-300 text-gray-800 rounded-lg font-medium" },
          { label: "Royal", color: "bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-full font-semibold" },
          { label: "Crown", color: "bg-gradient-to-r from-pink-400 to-rose-500 text-white rounded-xl" },
          { label: "Legacy", color: "border border-yellow-400 text-yellow-700 bg-white rounded-full" },
        ],
      },
    ],
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-purple-50 p-8 flex flex-col gap-12">
      {buttonGroups.map((row, i) => (
        <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-16">
          {row.map((group, j) => (
            <section key={j} className="flex flex-col gap-4">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">{group.title}</h3>
              <div className="grid grid-cols-3 gap-4 items-stretch">
                {group.buttons.map((btn, k) => (
                  <div key={k} className="flex justify-center items-center h-full">
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      className={`${btn.color} py-2 px-4 font-medium shadow-sm hover:shadow-md transition-all w-full min-h-[48px] text-center`}
                    >
                      {btn.label}
                    </motion.button>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      ))}
    </div>
  );
}
 
  // Card Components
  const Cards = () => {
    // 🌊 Component 1 — Ocean Drift Player (pure blue tones)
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

            <div
              ref={progressRef}
              onClick={handleSeek}
              className="w-full h-3 bg-white/20 rounded-full cursor-pointer relative mt-2 overflow-visible"
            >
              <div
                className="absolute top-0 left-0 h-full bg-cyan-400/90 rounded-full transition-all duration-300"
                style={{ width: `${percent}%` }}
              />
              <div
                className="absolute w-4 h-4 bg-cyan-300 border-2 border-white rounded-full shadow-lg transition-all duration-200"
                style={{
                  left: `calc(${percent}% - 0.5rem)`,
                  top: '50%',
                  transform: 'translateY(-50%)',
                }}
              />
            </div>

            <div className="flex justify-center items-center gap-6 mt-2">
              <SkipBack className="w-6 h-6 cursor-pointer opacity-70 hover:opacity-100" />
              <button
                onClick={() => setPlaying(!playing)}
                className="p-5 rounded-full bg-white/20 backdrop-blur-md shadow-inner hover:bg-white/30 transition-all active:scale-95"
              >
                {playing ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
              </button>
              <SkipForward className="w-6 h-6 cursor-pointer opacity-70 hover:opacity-100" />
            </div>
          </div>
        </div>
      );
    };

    // 🚀 Component 2 — Sky Arc Player (clean steel/cyan aesthetic)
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
          <div className="flex justify-between items-center">
            <div className="flex flex-col text-left mb-4">
              
            </div>
            
          </div>

          <div
            ref={progressRef}
            onClick={handleSeek}
            className="relative h-24 bg-gradient-to-b from-gray-800/50 to-black rounded-xl overflow-visible cursor-pointer mb-6 border border-gray-700/30"
          >
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 100" preserveAspectRatio="none">
              <path
                d={generatePath()}
                stroke="url(#arcGradient)"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              />
              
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
                left: `calc(${percent}% - 0.875rem)`,
                top: `${ballY}%`,
                transform: 'translateY(-50%)',
                boxShadow: '0 0 25px rgba(14,165,233,0.7)'
              }}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setPlaying(!playing)}
                className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-sky-600 px-5 py-2 rounded-full hover:from-cyan-600 hover:to-sky-700 transition-all active:scale-95 shadow-lg"
              >
                {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />} 
                <span className="font-semibold">{playing ? 'Pause' : 'Play'}</span>
              </button>
              <button className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all">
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

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
        <div className="columns-1 md:columns-2 gap-8">
          <OceanDriftPlayer />
          
          {/* Card 1: Travel Destination Card - Glassmorphism */}
        <div className="relative h-64 rounded-[40px] overflow-hidden shadow-xl break-inside-avoid mb-8">
          <div className="absolute inset-0 bg-gradient-to-br from-gray-600 to-blue-500"></div>
          <img src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=400&fit=crop" 
               className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-50" alt="" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="w-4 h-4" />
              <span className="text-sm font-medium">Mountain Peak, Switzerland</span>
            </div>
            <h3 className="text-2xl font-bold mb-3">Alpine Adventure</h3>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold">$450</span>
              <button className="px-6 py-2 bg-white text-gray-600 rounded-full font-semibold">
                Book Now
              </button>
            </div>
          </div>
        </div>
 
        {/* Card 2: Weather Card */}
        <div className="bg-white rounded-3xl p-6 shadow-lg break-inside-avoid mb-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-bold text-gray-800">Cupertino</h3>
              <p className="text-gray-500">Partly Cloudy</p>
            </div>
            <div className="text-4xl font-bold text-gray-800">68°</div>
          </div>
          <div className="flex items-center justify-center my-6">
            <i className="fas fa-cloud-sun text-6xl text-yellow-400"></i>
          </div>
          <div className="flex justify-between text-center">
            <div>
              <p className="font-semibold">TUE</p>
              <i className="fas fa-cloud-showers-heavy text-blue-400 my-2"></i>
              <p className="font-semibold">62°</p>
            </div>
            <div>
              <p className="font-semibold">WED</p>
              <i className="fas fa-sun text-yellow-400 my-2"></i>
              <p className="font-semibold">75°</p>
            </div>
            <div>
              <p className="font-semibold">THU</p>
              <i className="fas fa-cloud text-gray-400 my-2"></i>
              <p className="font-semibold">70°</p>
            </div>
            <div>
              <p className="font-semibold">FRI</p>
              <i className="fas fa-wind text-gray-500 my-2"></i>
              <p className="font-semibold">65°</p>
            </div>
          </div>
        </div>

        
        {/* Card 5: Meeting Room Card - Minimal */}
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
          <button className="w-full py-3 bg-gray-900 text-white rounded-2xl font-semibold">
            Book Meeting Room
          </button>
        </div>

        <SkyArcPlayer />

        {/* Card 6: Discount Voucher Card - Bold */}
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

        {/* Card 7: Stats Card - Data Visualization */}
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

        {/* Card 8: Achievement Card - Gamification */}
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
            <button className="flex-1 py-2 bg-amber-600 text-white rounded-xl font-semibold text-sm">
              Continue
            </button>
            <button className="px-4 py-2 bg-amber-200 text-amber-700 rounded-xl font-semibold text-sm">
              Share
            </button>
          </div>
        </div>

        {/* Card 10: Action Card - Call to Action */}
        <div className="bg-gradient-to-br from-gray-800 via-gray-700 to-gray-800 rounded-3xl p-6 text-white shadow-2xl relative overflow-hidden break-inside-avoid mb-8">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -mr-20 -mt-20"></div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full -ml-16 -mb-16"></div>
          <div className="relative">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm mb-4">
              <Zap className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold mb-2">Upgrade to Premium</h3>
            <p className="text-white/90 mb-6 text-sm leading-relaxed">
              Unlock exclusive features and get unlimited access to all content
            </p>
            <button className="w-full py-3 bg-white text-gray-600 rounded-2xl font-bold flex items-center justify-center gap-2 group">
              Get Started
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <div className="flex items-center justify-center gap-4 mt-4 text-xs text-white/70">
              <span>✓ No credit card required</span>
              <span>✓ Cancel anytime</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

  // Tab Bar Component
  const TabBar = () => {
    const [activeTab1, setActiveTab1] = useState(0);
    const [activeTab2, setActiveTab2] = useState(0);
    const [activeTab3, setActiveTab3] = useState(0);
    const [activeTab4, setActiveTab4] = useState(0);
    const [activeTab5, setActiveTab5] = useState(0);
    const [activeTab6, setActiveTab6] = useState(0);
    const [activeTab7, setActiveTab7] = useState(0);
    const [activeTab8, setActiveTab8] = useState(0);
    const [activeTab9, setActiveTab9] = useState(0);
    const [activeTab10, setActiveTab10] = useState(0);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">

        {/* Tab Bar 1: Glassmorphism */}
        <div className="bg-gradient-to-br from-cyan-500 to-blue-600 rounded-3xl overflow-hidden shadow-xl">
          <div className="h-64 flex items-center justify-center">
            <p className="text-white font-semibold">Glassmorphism</p>
          </div>
          <div className="flex items-center justify-around p-3 mx-3 mb-3 bg-white/20 backdrop-blur-xl rounded-3xl border border-white/30">
            {[
              { icon: Camera, label: 'Camera' },
              { icon: Map, label: 'Map' },
              { icon: Compass, label: 'Explore' },
              { icon: Settings, label: 'Settings' }
            ].map((item, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab6(idx)}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-2xl transition-all ${
                  activeTab6 === idx ? 'bg-white/30' : ''
                }`}
              >
                <item.icon className="w-6 h-6 text-white" />
                <span className={`text-xs text-white ${activeTab6 === idx ? 'font-semibold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Tab Bar 2: Floating with Center Action */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
          <div className="h-64 bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center">
            <p className="text-gray-600 font-semibold">Floating Center Action</p>
          </div>
          <div className="relative px-4 pb-4">
            <div className="absolute left-1/2 -translate-x-1/2 -top-6 w-14 h-14 bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl shadow-xl flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
              <Plus className="w-7 h-7 text-white" />
            </div>
            <div className="flex items-center justify-around bg-white rounded-3xl shadow-lg py-3 mt-2">
              {[
                { icon: Home, label: 'Home' },
                { icon: Compass, label: 'Explore' },
                { icon: null, label: '' },
                { icon: Bell, label: 'Alerts' },
                { icon: User, label: 'Profile' }
              ].map((item, idx) => (
                item.icon ? (
                  <button
                    key={idx}
                    onClick={() => setActiveTab2(idx)}
                    className="flex flex-col items-center gap-1 px-3 py-1"
                  >
                    <item.icon className={`w-5 h-5 ${activeTab2 === idx ? 'text-rose-600' : 'text-gray-400'}`} />
                  </button>
                ) : <div key={idx} className="w-14"></div>
              ))}
            </div>
          </div>
        </div>

        {/* Tab Bar 3: Pill Style with Active Indicator */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
          <div className="h-64 bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center">
            <p className="text-gray-600 font-semibold">Pill Style</p>
          </div>
          <div className="flex items-center justify-around p-4 bg-emerald-50">
            {[
              { icon: Home, label: 'Home' },
              { icon: TrendingUp, label: 'Trending' },
              { icon: Bookmark, label: 'Saved' },
              { icon: User, label: 'Account' }
            ].map((item, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab3(idx)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full transition-all ${
                  activeTab3 === idx 
                    ? 'bg-emerald-600 text-white shadow-lg scale-105' 
                    : 'text-gray-600'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {activeTab3 === idx && (
                  <span className="text-sm font-semibold">{item.label}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Bar 4: Minimal with Top Indicator */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
          <div className="h-64 bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center">
            <p className="text-gray-600 font-semibold">Top Indicator</p>
          </div>
          <div className="flex items-center bg-white border-t border-gray-200">
            {[
              { icon: Home, label: 'Feed' },
              { icon: Search, label: 'Discover' },
              { icon: ShoppingCart, label: 'Shop' },
              { icon: MessageCircle, label: 'Chat' },
              { icon: User, label: 'Me' }
            ].map((item, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab4(idx)}
                className="flex-1 flex flex-col items-center gap-1.5 py-3 relative"
              >
                {activeTab4 === idx && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-600 to-purple-600"></div>
                )}
                <item.icon className={`w-5 h-5 ${activeTab4 === idx ? 'text-violet-600' : 'text-gray-400'}`} />
                <span className={`text-xs font-medium ${activeTab4 === idx ? 'text-violet-600' : 'text-gray-500'}`}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Tab Bar 5: Neumorphism Dark */}
        <div className="bg-gray-900 rounded-3xl overflow-hidden shadow-xl">
          <div className="h-64 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
            <p className="text-gray-400 font-semibold">Dark Neumorphism</p>
          </div>
          <div className="flex items-center justify-around p-4 bg-gray-900">
            {[
              { icon: Music, label: 'Music' },
              { icon: PlayCircle, label: 'Playing' },
              { icon: Radio, label: 'Radio' },
              { icon: Mic, label: 'Podcasts' }
            ].map((item, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab5(idx)}
                className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-all ${
                  activeTab5 === idx
                    ? 'bg-gray-800 shadow-[inset_0_2px_8px_rgba(0,0,0,0.4)]'
                    : 'bg-gray-900 shadow-[0_4px_12px_rgba(0,0,0,0.3)]'
                }`}
              >
                <item.icon className={`w-6 h-6 ${activeTab5 === idx ? 'text-blue-400' : 'text-gray-500'}`} />
                <span className={`text-xs ${activeTab5 === idx ? 'text-blue-400 font-semibold' : 'text-gray-500'}`}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>
        
        {/* Tab Bar 6: Dock Style */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl overflow-hidden shadow-xl">
          <div className="h-64 flex items-center justify-center">
            <p className="text-slate-400 font-semibold">Dock Style</p>
          </div>
          <div className="flex items-end justify-center gap-2 p-4 pb-6">
            {[
              { icon: Home, color: 'from-blue-500 to-cyan-500' },
              { icon: Target, color: 'from-purple-500 to-pink-500' },
              { icon: ShoppingCart, color: 'from-orange-500 to-red-500' },
              { icon: MessageCircle, color: 'from-green-500 to-emerald-500' },
              { icon: User, color: 'from-violet-500 to-purple-500' }
            ].map((item, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab10(idx)}
                className={`rounded-2xl transition-all duration-300 flex items-center justify-center bg-gradient-to-br ${item.color} ${
                  activeTab10 === idx
                    ? 'w-16 h-16 shadow-2xl scale-110 -translate-y-2'
                    : 'w-14 h-14 shadow-lg opacity-60'
                }`}
              >
                <item.icon className="w-7 h-7 text-white" />
              </button>
            ))}
          </div>
        </div>

        

        {/* Tab Bar 7: Bubble Style */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
          <div className="h-64 bg-gradient-to-br from-orange-100 to-amber-100 flex items-center justify-center">
            <p className="text-gray-600 font-semibold">Bubble Style</p>
          </div>
          <div className="flex items-center justify-around p-4 bg-white">
            {[
              { icon: Home, color: 'from-orange-500 to-amber-500' },
              { icon: Search, color: 'from-pink-500 to-rose-500' },
              { icon: Heart, color: 'from-purple-500 to-violet-500' },
              { icon: User, color: 'from-blue-500 to-cyan-500' }
            ].map((item, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab7(idx)}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                  activeTab7 === idx
                    ? `bg-gradient-to-br ${item.color} shadow-lg scale-110`
                    : 'bg-gray-100'
                }`}
              >
                <item.icon className={`w-6 h-6 ${activeTab7 === idx ? 'text-white' : 'text-gray-400'}`} />
              </button>
            ))}
          </div>
        </div>

        {/* Tab Bar 8: Sliding Indicator */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
          <div className="h-64 bg-gradient-to-br from-indigo-100 to-blue-100 flex items-center justify-center">
            <p className="text-gray-600 font-semibold">Sliding Indicator</p>
          </div>
          <div className="relative p-4">
            <div className="relative flex items-center bg-gray-100 rounded-2xl">
              <div 
                className="absolute h-full w-1/4 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl transition-all duration-300 shadow-lg"
                style={{ left: `${activeTab8 * 25}%` }}
              ></div>
              {[
                { icon: Home },
                { icon: Grid },
                { icon: Zap },
                { icon: User }
              ].map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveTab8(idx)}
                  className="flex-1 flex items-center justify-center py-3 z-10 relative"
                >
                  <item.icon className={`w-6 h-6 transition-colors ${activeTab8 === idx ? 'text-white' : 'text-gray-400'}`} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tab Bar 9: Segmented Control */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
          <div className="h-64 bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center">
            <p className="text-gray-600 font-semibold">Segmented Control</p>
          </div>
          <div className="p-4 bg-white">
            <div className="bg-gray-100 rounded-2xl p-1 flex">
              {[
                { icon: Home, label: 'Home' },
                { icon: Award, label: 'Rewards' },
                { icon: Activity, label: 'Activity' }
              ].map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveTab9(idx)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all ${
                    activeTab9 === idx
                      ? 'bg-white shadow-md'
                      : 'text-gray-600'
                  }`}
                >
                  <item.icon className={`w-5 h-5 ${activeTab9 === idx ? 'text-green-600' : 'text-gray-500'}`} />
                  <span className={`text-sm font-medium ${activeTab9 === idx ? 'text-green-600' : 'text-gray-600'}`}>
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
        
        {/* Tab Bar 10: Classic iOS Style */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
          <div className="h-64 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
            <p className="text-gray-600 font-semibold">Classic iOS Style</p>
          </div>
          <div className="flex items-center justify-around py-3 px-4 border-t border-gray-200 bg-white/80 backdrop-blur-lg">
            {[
              { icon: Home, label: 'Home' },
              { icon: Search, label: 'Search' },
              { icon: Heart, label: 'Saved' },
              { icon: User, label: 'Profile' }
            ].map((item, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab1(idx)}
                className="flex flex-col items-center gap-1 px-4 py-2 transition-all"
              >
                <item.icon className={`w-6 h-6 ${activeTab1 === idx ? 'text-blue-600' : 'text-gray-400'}`} />
                <span className={`text-xs font-medium ${activeTab1 === idx ? 'text-blue-600' : 'text-gray-500'}`}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>
        
                 
                   

      </div>
    </div>
  );  
};
  
  
 
  const sections = {
    buttons: { component: Buttons, title: 'Buttons' },
    cards: { component: Cards, title: 'Cards' },
    tabbar: { component: TabBar, title: 'Tab Bars' },
    
    auth: { component: AuthComponents, title: 'Auth' },
    
  };

  const ActiveComponent = sections[activeTab]?.component || Buttons;

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100">
      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-zinc-900 mb-2">
            {sections[activeTab]?.title}
          </h2>
          <p className="text-zinc-600">
            Modern mobile UI components inspired by contemporary design trends
          </p>
        </div>
        
        <ActiveComponent />
      </div>
    </div>
  );
};

export default ComponentShowcase;
