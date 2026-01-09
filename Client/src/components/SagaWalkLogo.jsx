import React from 'react';

const SagaWalkLogo = ({ className = "h-8 w-8", showText = true, textColor = "text-black", textSize = "text-xl" }) => {
    return (
        <div className="flex items-center gap-3 select-none">
            {/* Badge Style Logo */}
            <div className={`relative ${className} flex-shrink-0`}>
                <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                    {/* Outer Frame */}
                    <rect x="2" y="2" width="44" height="44" stroke="black" strokeWidth="3" fill="white" />

                    {/* Top Orange Accent Bar */}
                    <rect x="2" y="2" width="44" height="8" fill="#FF6B35" />

                    {/* SW Monogram */}
                    <text
                        x="24"
                        y="32"
                        fontFamily="monospace"
                        fontSize="20"
                        fontWeight="900"
                        textAnchor="middle"
                        fill="black"
                        style={{ letterSpacing: '-2px' }}
                    >
                        SW
                    </text>

                    {/* Bottom Corner Detail */}
                    <rect x="38" y="38" width="6" height="6" fill="#00D9FF" />
                </svg>
            </div>

            {showText && (
                <div className={`font-mono font-bold tracking-tighter uppercase ${textColor} ${textSize} leading-none`}>
                    <span>SagaWalk</span>
                </div>
            )}
        </div>
    );
};

export default SagaWalkLogo;
