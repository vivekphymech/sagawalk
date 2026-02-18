"use client";

/**
 * OAuth Callback Page — /api/convex/oauth-redirect
 * 
 * This page is opened inside a popup window during the Convex OAuth flow.
 * It extracts the authorization code and state from the URL query params
 * and sends them back to the parent window via postMessage.
 */

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function CallbackInner() {
    const searchParams = useSearchParams();

    useEffect(() => {
        const code = searchParams.get('code');
        const state = searchParams.get('state');
        const error = searchParams.get('error');

        if (error) {
            // OAuth was denied or failed
            if (window.opener) {
                window.opener.postMessage({
                    type: 'convex-oauth-callback',
                    error: error
                }, window.location.origin);
            }
            window.close();
            return;
        }

        if (code && state) {
            // Send the code and state back to the parent window
            if (window.opener) {
                window.opener.postMessage({
                    type: 'convex-oauth-callback',
                    code,
                    state
                }, window.location.origin);
            }
            // Close the popup after a brief delay
            setTimeout(() => window.close(), 500);
        }
    }, [searchParams]);

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100vh',
            backgroundColor: '#FAF8F3',
            fontFamily: 'DM Mono, monospace'
        }}>
            <div style={{
                border: '3px solid #000',
                boxShadow: '3px 3px 0 0 #000',
                padding: '2rem',
                backgroundColor: '#fff',
                textAlign: 'center'
            }}>
                <div style={{
                    width: '24px',
                    height: '24px',
                    border: '3px solid #FF6B35',
                    borderTop: '3px solid transparent',
                    animation: 'spin 1s linear infinite',
                    margin: '0 auto 1rem'
                }} />
                <p style={{
                    fontSize: '12px',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em'
                }}>
                    CONNECTING TO CONVEX...
                </p>
                <p style={{
                    fontSize: '10px',
                    opacity: 0.5,
                    marginTop: '0.5rem',
                    textTransform: 'uppercase'
                }}>
                    THIS WINDOW WILL CLOSE AUTOMATICALLY
                </p>
            </div>
            <style>{`
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}

export default function ConvexOAuthCallback() {
    return (
        <Suspense fallback={
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100vh',
                backgroundColor: '#FAF8F3'
            }}>
                <p>Loading...</p>
            </div>
        }>
            <CallbackInner />
        </Suspense>
    );
}
