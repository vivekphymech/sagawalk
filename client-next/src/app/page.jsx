import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import PricingSection from "@/components/PricingSection";
import Newsletter from "@/components/Newsletter";
import Footer from "@/components/Footer";
import LandingAnimations from "@/components/LandingAnimations";

// SEO Metadata for the landing page
export const metadata = {
  title: 'SagaWalk - Build Beautiful Mobile Apps with AI | No Code Required',
  description: 'Transform your ideas into stunning mobile applications using natural language. SagaWalk is the AI-powered app builder that turns conversations into fully functional apps in minutes.',
  keywords: ['AI app builder', 'no code mobile app', 'mobile app generator', 'AI development', 'app creator', 'natural language programming'],
  openGraph: {
    title: 'SagaWalk - Build Beautiful Mobile Apps with AI',
    description: 'Transform your ideas into stunning mobile applications using natural language. No coding required.',
    type: 'website',
    locale: 'en_US',
    siteName: 'SagaWalk',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SagaWalk - AI Mobile App Builder',
    description: 'Build stunning mobile apps by just describing them. Powered by AI.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

// This is now a SERVER COMPONENT - no 'use client' = full SEO benefits
// Google sees all the HTML content immediately without JavaScript
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F3] te-landing">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Mono:wght@300;400;500&display=swap');
        
        .te-landing, .te-landing * {
          font-family: 'DM Mono', 'Space Mono', monospace !important;
        }

        .te-grid-bg {
          background-color: #FAF8F3;
          background-image: 
            linear-gradient(#E5E5E5 1px, transparent 1px),
            linear-gradient(90deg, #E5E5E5 1px, transparent 1px);
          background-size: 20px 20px;
        }

        .te-dot-matrix {
          background-image: radial-gradient(#000 1px, transparent 1px);
          background-size: 4px 4px;
          opacity: 0.1;
        }

        .te-border {
          border: 2px solid #000;
        }

        .te-border-b {
          border-bottom: 2px solid #000;
        }

        .te-shadow-hover {
          transition: all 0.2s ease;
        }

        .te-shadow-hover:hover {
          transform: translate(-2px, -2px);
          box-shadow: 4px 4px 0 0 #000;
        }

        .te-button {
          background-color: #FF6B35;
          color: white;
          border: 2px solid #000;
          text-transform: uppercase;
          font-weight: bold;
          letter-spacing: 0.05em;
          transition: all 0.2s;
        }

        .te-button:hover {
          background-color: #FF8F5C;
          transform: translate(-2px, -2px);
          box-shadow: 4px 4px 0 0 #000;
        }

        .te-card {
           background-color: #FFFFFF;
           border: 2px solid #000;
           box-shadow: 4px 4px 0 0 rgba(0,0,0,0.1);
           transition: all 0.2s;
        }
        
        .te-card:hover {
           transform: translateY(-2px);
           box-shadow: 6px 6px 0 0 #000;
        }

        ::selection {
          background-color: #FF6B35;
          color: white;
        }
      `}</style>

      {/* Client component for scroll animations - doesn't block SEO */}
      <LandingAnimations />

      <Navbar />
      <main>
        <Hero />
        <Features />
        <PricingSection />
        <Newsletter />
      </main>
      <Footer />
    </div>
  );
}
