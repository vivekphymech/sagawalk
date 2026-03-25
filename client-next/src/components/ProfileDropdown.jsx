"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, User, ChevronDown, ExternalLink } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "@/firebase/firebaseconfig";
import { useRouter } from "next/navigation";

const ProfileDropdown = ({ user }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);
    const router = useRouter();

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Close on Escape
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === "Escape") setIsOpen(false);
        };
        document.addEventListener("keydown", handleEscape);
        return () => document.removeEventListener("keydown", handleEscape);
    }, []);

    const handleSignOut = async () => {
        try {
            await signOut(auth);
            router.push("/login");
        } catch (err) {
            console.error("Sign out error:", err);
        }
    };

    if (!user) return null;

    const displayName = user.displayName || "User";
    const email = user.email || "";
    const photoURL = user.photoURL || null;
    const initials = displayName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

    return (
        <div ref={dropdownRef} className="relative">
            {/* Profile Trigger Button */}
            <button
                id="profile-dropdown-trigger"
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-1.5 te-button px-1.5 py-1 group"
                aria-haspopup="true"
                aria-expanded={isOpen}
            >
                {/* Avatar */}
                <div className="w-6 h-6 border-2 border-black rounded-full overflow-hidden bg-[#FF6B35] flex items-center justify-center flex-shrink-0">
                    {photoURL ? (
                        <img
                            src={photoURL}
                            alt={displayName}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                        />
                    ) : (
                        <span className="text-[10px] font-black text-white tracking-tight">
                            {initials}
                        </span>
                    )}
                </div>

                {/* Chevron indicator */}
                <ChevronDown
                    className={`w-3 h-3 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                    strokeWidth={3}
                />
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.96 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                        className="absolute right-0 top-full mt-2 w-72 z-[100]"
                    >
                        <div className="border-3 border-black bg-white shadow-[6px_6px_0_0_rgba(0,0,0,1)]">
                            {/* Orange accent bar */}
                            <div className="h-1.5 bg-[#FF6B35]" />

                            {/* User Info Section */}
                            <div className="p-4 border-b-2 border-black/10">
                                <div className="flex items-center gap-3">
                                    {/* Larger avatar */}
                                    <div className="w-11 h-11 border-2 border-black rounded-full overflow-hidden bg-[#FF6B35] flex items-center justify-center flex-shrink-0">
                                        {photoURL ? (
                                            <img
                                                src={photoURL}
                                                alt={displayName}
                                                className="w-full h-full object-cover"
                                                referrerPolicy="no-referrer"
                                            />
                                        ) : (
                                            <span className="text-sm font-black text-white">
                                                {initials}
                                            </span>
                                        )}
                                    </div>

                                    {/* Name & Email */}
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-black text-black truncate leading-tight">
                                            {displayName}
                                        </p>
                                        <p className="text-[11px] text-black/50 truncate mt-0.5 font-medium">
                                            {email}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Menu Items */}
                            <div className="py-1.5">
                                {/* History Link */}
                                <button
                                    onClick={() => {
                                        setIsOpen(false);
                                        router.push("/history");
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-[#FAF8F3] transition-colors group"
                                >
                                    <div className="w-5 h-5 border-2 border-black/20 flex items-center justify-center group-hover:border-black/40 transition-colors">
                                        <ExternalLink className="w-3 h-3 text-black/40 group-hover:text-black/70" strokeWidth={2.5} />
                                    </div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-black/60 group-hover:text-black transition-colors">
                                        My Projects
                                    </span>
                                </button>

                                {/* Divider */}
                                <div className="mx-4 h-px bg-black/8" />

                                {/* Sign Out */}
                                <button
                                    id="sign-out-button"
                                    onClick={handleSignOut}
                                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-[#FF6B35]/5 transition-colors group"
                                >
                                    <div className="w-5 h-5 border-2 border-[#FF6B35]/30 flex items-center justify-center group-hover:border-[#FF6B35]/60 transition-colors">
                                        <LogOut className="w-3 h-3 text-[#FF6B35]/60 group-hover:text-[#FF6B35]" strokeWidth={2.5} />
                                    </div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-[#FF6B35]/60 group-hover:text-[#FF6B35] transition-colors">
                                        Sign Out
                                    </span>
                                </button>
                            </div>

                            {/* Bottom accent */}
                            <div className="flex">
                                <div className="flex-1 h-1 bg-[#00D9FF]" />
                                <div className="w-4 h-1 bg-black" />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ProfileDropdown;
