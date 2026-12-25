"use client";

// Force dynamic rendering to prevent SSR prerender issues with Firebase auth
export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import { signInWithPopup, onAuthStateChanged } from 'firebase/auth';
import { auth, authProvider } from '@/firebase/firebaseconfig';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { userService } from '@/services/firestoreService';
import { clientPaymentService } from '@/services/paymentService';
import { clearSessionCache } from '@/services/sessionService';
import SagaWalkLogo from '@/components/SagaWalkLogo';

function Login() {
    const router = useRouter();
    const [user, setUser] = useState('');
    const [isHovered, setIsHovered] = useState(false);
    const [checkingSession, setCheckingSession] = useState(true); // Start true: assume we need to check
    const [redirecting, setRedirecting] = useState(false);

    /**
     * Determine where to send an authenticated user.
     * Checks subscription status and routes accordingly.
     */
    const routeAuthenticatedUser = async (firebaseUser) => {
        try {
            setRedirecting(true);

            // Verify token with backend first
            const token = await firebaseUser.getIdToken();
            const res = await axios.post('/api/auth', {}, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.status !== 200) {
                // Backend rejected the token — session is invalid
                setRedirecting(false);
                setCheckingSession(false);
                return;
            }

            // Check subscription status
            const subStatus = await clientPaymentService.getSubscriptionStatus();

            if (subStatus.hasSubscription) {
                console.log('✅ Active subscription found, going to appbuilder');
                router.push('/appbuilder');
            } else {
                console.log('⚠️ No subscription, going to pricing');
                router.push('/pricing');
            }
        } catch (err) {
            console.error('Session routing error:', err);
            // Fail-open for routing: show login form instead of blocking
            setRedirecting(false);
            setCheckingSession(false);
        }
    };

    const sendTokenToBackend = async (token) => {
        try {
            console.log('Sending token to backend...');

            const res = await axios.post('/api/auth', {}, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            console.log('Backend response:', res.status);

            if (res.status === 200) {
                const subStatus = await clientPaymentService.getSubscriptionStatus();
                if (subStatus.hasSubscription) {
                    console.log('Authentication successful, navigating to appbuilder');
                    router.push('/appbuilder');
                } else {
                    console.log('Authentication successful, navigating to pricing');
                    router.push('/pricing');
                }
            }
        } catch (err) {
            console.error('Backend authentication error:', err);
            alert('Backend authentication failed. Please try again.');
        }
    }

    const handleGoogleSignin = async () => {
        try {
            console.log('Starting Google sign-in...');

            const response = await signInWithPopup(auth, authProvider);
            const user = response.user;

            console.log('Google sign-in successful:', user.email);

            // Clear session cache so subscription data is fresh after sign-in
            clearSessionCache();

            const token = await user.getIdToken();
            console.log('Token obtained successfully');

            await sendTokenToBackend(token);

        } catch (err) {
            console.error('Google sign-in error:', err);
            alert('Sign-in failed: ' + err.message);
        }
    }

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            setUser(firebaseUser);

            if (firebaseUser) {
                // User is already signed in — auto-redirect
                console.log('🔄 Existing session detected, routing...');
                await routeAuthenticatedUser(firebaseUser);
            } else {
                // No existing session — show the login form
                setCheckingSession(false);
                setRedirecting(false);
            }
        });

        return () => unsubscribe();
    }, []);

    // Show loading overlay while checking existing session
    if (checkingSession || redirecting) {
        return (
            <div className="relative min-h-screen bg-[#FAF8F3] overflow-hidden flex items-center justify-center px-4">
                {/* Grid Background Pattern */}
                <div
                    className="absolute inset-0 opacity-[0.03]"
                    style={{
                        backgroundImage: `
                            linear-gradient(to right, black 1px, transparent 1px),
                            linear-gradient(to bottom, black 1px, transparent 1px)
                        `,
                        backgroundSize: '40px 40px'
                    }}
                />

                <div className="relative w-full max-w-md">
                    <div className="flex justify-center mb-8">
                        <div className="border-4 border-black bg-white p-6 shadow-[8px_8px_0_0_rgba(0,0,0,1)]">
                            <SagaWalkLogo className="w-16 h-16" showText={false} />
                        </div>
                    </div>

                    <div className="bg-white border-4 border-black shadow-[8px_8px_0_0_rgba(0,0,0,1)] overflow-hidden">
                        <div className="h-3 bg-[#00D9FF]" />
                        <div className="p-8 flex flex-col items-center space-y-4">
                            <div className="w-8 h-8 border-4 border-[#FF6B35] border-t-transparent animate-spin" />
                            <p className="font-mono text-sm font-bold uppercase tracking-widest text-black/60">
                                {redirecting ? 'Redirecting...' : 'Checking session...'}
                            </p>
                            <p className="font-sans text-xs text-black/40 text-center">
                                Verifying your authentication securely
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="relative min-h-screen bg-[#FAF8F3] overflow-hidden flex items-center justify-center px-4">
            {/* Grid Background Pattern */}
            <div
                className="absolute inset-0 opacity-[0.03]"
                style={{
                    backgroundImage: `
            linear-gradient(to right, black 1px, transparent 1px),
            linear-gradient(to bottom, black 1px, transparent 1px)
          `,
                    backgroundSize: '40px 40px'
                }}
            />

            {/* Floating Accent Elements */}
            <div className="absolute top-10 left-10 w-20 h-20 border-4 border-[#FF6B35] opacity-20" />
            <div className="absolute bottom-10 right-10 w-32 h-32 border-4 border-[#00D9FF] opacity-20" />
            <div className="absolute top-1/4 right-1/4 w-16 h-16 bg-black opacity-5" />

            {/* Main Login Container */}
            <div className="relative w-full max-w-md">
                {/* Logo Section */}
                <div className="flex justify-center mb-8">
                    <div className="border-4 border-black bg-white p-6 shadow-[8px_8px_0_0_rgba(0,0,0,1)] hover:shadow-[12px_12px_0_0_rgba(0,0,0,1)] transition-all duration-300">
                        <SagaWalkLogo className="w-16 h-16" showText={false} />
                    </div>
                </div>

                {/* Login Card */}
                <div className="relative bg-white border-4 border-black shadow-[8px_8px_0_0_rgba(0,0,0,1)] overflow-hidden">
                    {/* Orange Accent Bar */}
                    <div className="h-3 bg-[#FF6B35]" />

                    {/* Content */}
                    <div className="p-8 space-y-6">
                        {/* Title */}
                        <div className="text-center space-y-2">
                            <h1 className="text-3xl font-mono font-black uppercase tracking-tighter text-black">
                                SagaWalk
                            </h1>
                            <div className="flex items-center justify-center gap-2">
                                <div className="h-[2px] w-8 bg-black" />
                                <p className="text-xs font-mono uppercase tracking-widest text-black/60">
                                    Authentication
                                </p>
                                <div className="h-[2px] w-8 bg-black" />
                            </div>
                        </div>

                        {/* Welcome Message */}
                        <div className="text-center py-4">
                            <p className="font-mono text-sm text-black/70 leading-relaxed">
                                Sign in to access your workspace
                                <br />
                                and start building
                            </p>
                        </div>

                        {/* Google Sign-in Button */}
                        <button
                            onClick={handleGoogleSignin}
                            onMouseEnter={() => setIsHovered(true)}
                            onMouseLeave={() => setIsHovered(false)}
                            className="w-full group"
                        >
                            <div className={`
                w-full flex items-center justify-center gap-3
                px-6 py-3.5
                bg-white border-3 border-gray-400
                font-medium text-gray-700
                transition-all duration-200
                ${isHovered
                                    ? 'border-gray-500 shadow-lg bg-gray-50'
                                    : 'shadow-md'
                                }
              `}>
                                <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                </svg>
                                <span className="text-sm font-medium">
                                    Sign in with Google
                                </span>
                            </div>
                        </button>

                        {/* Divider */}
                        <div className="flex items-center gap-3 py-2">
                            <div className="flex-1 h-[1px] bg-black/10" />
                            <div className="w-2 h-2 bg-[#00D9FF] rotate-45" />
                            <div className="flex-1 h-[1px] bg-black/10" />
                        </div>

                        {/* Footer Info */}
                        <div className="text-center space-y-2">
                            <p className="font-mono text-[10px] uppercase tracking-widest text-black/40">
                                Secured Access
                            </p>
                            <p className="font-sans text-xs text-black/50 leading-relaxed">
                                By signing in, you agree to our{' '}
                                <span className="text-black font-medium underline decoration-[#00D9FF] decoration-2 underline-offset-2 cursor-pointer">
                                    Terms
                                </span>
                                {' '}and{' '}
                                <span className="text-black font-medium underline decoration-[#00D9FF] decoration-2 underline-offset-2 cursor-pointer">
                                    Privacy Policy
                                </span>
                            </p>
                        </div>
                    </div>

                    {/* Cyan Accent Corner */}
                    <div className="absolute bottom-0 right-0 w-12 h-12 bg-[#00D9FF]" />
                </div>
            </div>
        </div>
    );
}

export default Login;



