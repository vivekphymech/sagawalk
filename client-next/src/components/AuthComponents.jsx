import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, User, ArrowRight, Check, Apple, Chrome, Facebook, Twitter } from 'lucide-react';

export default function AuthComponents() {
  const [showPassword1, setShowPassword1] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  const [showPassword3, setShowPassword3] = useState(false);
  const [showPassword4, setShowPassword4] = useState(false);
  const [showPassword5, setShowPassword5] = useState(false);
  const [agreed, setAgreed] = useState(false);

  return (
    <div className="min-h-screen  p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">

        {/* Auth 4: Brand Guidelines - Orange Sunset Theme */}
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
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full px-4 py-4 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder:text-gray-600 focus:outline-none focus:border-orange-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Password</label>
                <div className="relative">
                  <input
                    type={showPassword4 ? "text" : "password"}
                    placeholder="Enter your password"
                    className="w-full px-4 py-4 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder:text-gray-600 focus:outline-none focus:border-orange-500 transition-all"
                  />
                  <button
                    onClick={() => setShowPassword4(!showPassword4)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                  >
                    {showPassword4 ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button className="w-full py-4 bg-gradient-to-r from-orange-600 to-amber-500 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all">
                Sign In
              </button>

              <div className="flex items-center justify-between text-sm text-gray-400 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-700 bg-gray-800" />
                  <span>Remember me</span>
                </label>
                <a href="#" className="text-orange-500 hover:text-orange-400 transition-colors">Forgot?</a>
              </div>

              <div className="pt-4">
                <p className="text-center text-gray-500 text-sm">
                  Don't have an account? <a href="#" className="text-orange-500 font-semibold hover:text-orange-400">Sign up</a>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Auth 5: Nature Inspired - Minimal Clean */}
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
          <div className="mb-10">
            <h1 className="text-4xl font-light text-gray-900 mb-1">Natural</h1>
            <p className="text-gray-500">Inspired by Nature</p>
          </div>

          <div className="space-y-4">
            <input
              type="text"
              placeholder="Full Name"
              className="w-full px-0 py-3 border-b-2 border-gray-200 focus:outline-none focus:border-gray-900 transition-colors text-gray-900 placeholder:text-gray-400"
            />

            <input
              type="email"
              placeholder="Email Address"
              className="w-full px-0 py-3 border-b-2 border-gray-200 focus:outline-none focus:border-gray-900 transition-colors text-gray-900 placeholder:text-gray-400"
            />

            <div className="relative">
              <input
                type={showPassword5 ? "text" : "password"}
                placeholder="Password"
                className="w-full px-0 py-3 border-b-2 border-gray-200 focus:outline-none focus:border-gray-900 transition-colors text-gray-900 placeholder:text-gray-400"
              />
              <button
                onClick={() => setShowPassword5(!showPassword5)}
                className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword5 ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <button className="w-full mt-8 py-4 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-all">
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
              <button className="py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span className="text-sm font-medium text-gray-700">Google</span>
              </button>
              <button className="py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                <Apple className="w-5 h-5 text-gray-700" />
                <span className="text-sm font-medium text-gray-700">Apple</span>
              </button>
            </div>

            <p className="text-center text-sm text-gray-500 mt-6">
              Already have an account? <a href="#" className="text-gray-900 font-medium hover:underline">Sign in</a>
            </p>
          </div>
        </div>


        {/* Auth 1: Dark Elegant - Inspired by BTR.fi */}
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
                  <input
                    type="email"
                    placeholder="your@email.com"
                    className="w-full pl-12 pr-4 py-4 bg-gray-800 border border-gray-700 rounded-2xl text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Create Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type={showPassword1 ? "text" : "password"}
                    placeholder="••••••••"
                    className="w-full pl-12 pr-12 py-4 bg-gray-800 border border-gray-700 rounded-2xl text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  />
                  <button
                    onClick={() => setShowPassword1(!showPassword1)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                  >
                    {showPassword1 ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="w-5 h-5 rounded border-2 border-gray-600 bg-gray-800 flex items-center justify-center transition-all group-hover:border-orange-500">
                  <Check className={`w-4 h-4 text-orange-500 transition-all transform scale-0 ${agreed ? 'scale-100' : ''}`} />
                </div>
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="opacity-0 absolute"
                />
                <span className="text-gray-400 text-sm group-hover:text-white">I Agree To The Terms & Privacy Policy</span>
              </label>

              <button className="w-full py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-orange-500/40 transition-all shadow-md transform hover:-translate-y-1">
                Create Account
              </button>

              <div className="text-center text-gray-500 text-sm my-4">or sign up via</div>

              <div className="grid grid-cols-3 gap-3">
                <button className="py-3 bg-gray-800 border border-gray-700 rounded-2xl hover:bg-gray-700 hover:border-gray-600 transition-all flex items-center justify-center gap-2 group">
                  <svg className="w-5 h-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  <span className="text-white text-sm font-medium">Google</span>
                </button>
                <button className="py-3 bg-gray-800 border border-gray-700 rounded-2xl hover:bg-gray-700 hover:border-gray-600 transition-all flex items-center justify-center gap-2 group">
                  <Apple className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
                  <span className="text-white text-sm font-medium">Apple</span>
                </button>
                <button className="py-3 bg-blue-600 border border-blue-500 rounded-2xl hover:bg-blue-700 transition-all flex items-center justify-center gap-2 group">
                  <svg className="w-5 h-5 text-white group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.643 4.937c-.835.37-1.732.62-2.675.733.962-.576 1.7-1.49 2.048-2.578-.9.534-1.897.922-2.958 1.13-.85-.904-2.06-1.47-3.4-1.47-2.572 0-4.658 2.086-4.658 4.66 0 .364.042.718.12 1.06-3.873-.195-7.304-2.05-9.602-4.87-.4.69-.63 1.49-.63 2.342 0 1.616.823 3.043 2.072 3.878-.764-.025-1.482-.234-2.11-.583v.06c0 2.257 1.605 4.14 3.737 4.568-.39.106-.803.163-1.227.163-.3 0-.593-.028-.877-.082.593 1.85 2.313 3.198 4.352 3.234-1.595 1.25-3.604 1.995-5.786 1.995-.376 0-.747-.022-1.112-.065 2.062 1.32 4.51 2.093 7.14 2.093 8.57 0 13.255-7.098 13.255-13.254 0-.2-.005-.402-.014-.602.91-.658 1.7-1.477 2.323-2.41z"/>
                  </svg>
                  <span className="text-white text-sm font-medium">Twitter</span>
                </button>
              </div>
            </div>
          </div>
        </div>


        {/* Auth 2: Split Screen - Gradient Hero */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-2xl">
          <div className="bg-gradient-to-br from-cyan-600 via-teal-600 to-emerald-600 p-8 text-white">
            <h2 className="text-3xl font-bold mb-2">Welcome Back</h2>
            <p className="text-cyan-100">Sign in to continue your journey</p>
          </div>
          
          <div className="p-8 space-y-4">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                placeholder="Email address"
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-transparent rounded-2xl focus:outline-none focus:border-cyan-600 focus:bg-white transition-all"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword2 ? "text" : "password"}
                placeholder="Password"
                className="w-full pl-12 pr-12 py-4 bg-gray-50 border-2 border-transparent rounded-2xl focus:outline-none focus:border-cyan-600 focus:bg-white transition-all"
              />
              <button
                onClick={() => setShowPassword2(!showPassword2)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword2 ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-gray-300" />
                <span className="text-gray-600">Remember me</span>
              </label>
              <a href="#" className="text-cyan-600 font-semibold hover:text-cyan-700">Forgot password?</a>
            </div>

            <button className="w-full py-4 bg-gradient-to-r from-cyan-600 to-teal-600 text-white rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 group">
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
              <button className="py-3 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span className="font-semibold text-gray-700">Google</span>
              </button>
              <button className="py-3 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                <Apple className="w-5 h-5 text-gray-700" />
                <span className="font-semibold text-gray-700">Apple</span>
              </button>
            </div>

            <p className="text-center text-sm text-gray-600 mt-6">
              Don't have an account? <a href="#" className="text-cyan-600 font-semibold hover:text-cyan-700">Sign up</a>
            </p>
          </div>
        </div>

        {/* Auth 3: Minimal Centered - Clean & Modern */}
        <div className="bg-white rounded-3xl p-8 shadow-xl">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-3xl mx-auto mb-4 flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Create Account</h2>
            <p className="text-gray-600 text-sm">Get started in seconds</p>
          </div>

          <div className="space-y-4">
            <input
              type="text"
              placeholder="Full Name"
              className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-600 transition-all"
            />
            <input
              type="email"
              placeholder="Email Address"
              className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-600 transition-all"
            />
            <div className="relative">
              <input
                type={showPassword3 ? "text" : "password"}
                placeholder="Password"
                className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-600 transition-all"
              />
              <button
                onClick={() => setShowPassword3(!showPassword3)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword3 ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <button className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all">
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
              <button className="w-full py-3 bg-white border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-all flex items-center justify-center gap-3">
                <Chrome className="w-5 h-5" />
                <span className="font-semibold text-gray-700">Continue with Google</span>
              </button>
              <button className="w-full py-3 bg-black text-white rounded-xl hover:bg-gray-800 transition-all flex items-center justify-center gap-3">
                <Apple className="w-5 h-5" />
                <span className="font-semibold">Continue with Apple</span>
              </button>
            </div>

            <p className="text-center text-xs text-gray-500 mt-6">
              By signing up, you agree to our <a href="#" className="text-blue-600 hover:underline">Terms</a> and <a href="#" className="text-blue-600 hover:underline">Privacy Policy</a>
            </p>
          </div>
        </div>

        

      </div>
    </div>
  );
}
