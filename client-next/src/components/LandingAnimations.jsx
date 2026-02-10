"use client";

import { useEffect } from "react";

// This is a small client component just for animations
// It doesn't contain any content - just adds animation behavior
// This pattern keeps the main page as a Server Component for SEO
export default function LandingAnimations() {
    useEffect(() => {
        // Intersection Observer for scroll animations
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("animate-fade-in");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1 }
        );

        const elements = document.querySelectorAll(".animate-on-scroll");
        elements.forEach((el) => observer.observe(el));

        // Smooth scrolling for anchor links
        const handleAnchorClick = function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href')?.substring(1);
            if (!targetId) return;

            const targetElement = document.getElementById(targetId);
            if (!targetElement) return;

            const offset = window.innerWidth < 768 ? 100 : 80;
            window.scrollTo({
                top: targetElement.offsetTop - offset,
                behavior: 'smooth'
            });
        };

        const anchors = document.querySelectorAll('a[href^="#"]');
        anchors.forEach(anchor => anchor.addEventListener('click', handleAnchorClick));

        return () => {
            elements.forEach((el) => observer.unobserve(el));
            anchors.forEach(anchor => anchor.removeEventListener('click', handleAnchorClick));
        };
    }, []);

    // This component renders nothing - it just adds behavior
    return null;
}
