import React, { useState, useEffect } from 'react';
import { KarmaEffect } from '../types.ts';

interface KarmaWheelModalProps {
    isSpinning: boolean;
    onSpinComplete: (effect: KarmaEffect) => void;
    result: KarmaEffect | null;
    options: KarmaEffect[];
}

const KarmaWheelModal: React.FC<KarmaWheelModalProps> = ({ isSpinning, onSpinComplete, result, options }) => {
    const [finalAngle, setFinalAngle] = useState(0);

    useEffect(() => {
        if (isSpinning) {
            const randomIndex = Math.floor(Math.random() * options.length);
            const chosenEffect = options[randomIndex];
            const baseAngle = 360 / options.length;
            const angle = 360 * 5 - (randomIndex * baseAngle) - (baseAngle / 2); // 5 full spins + stop on item
            setFinalAngle(angle);

            setTimeout(() => {
                onSpinComplete(chosenEffect);
            }, 5000); // Corresponds to animation duration
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isSpinning]);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-gray-800 border-2 border-purple-500 rounded-2xl p-8 shadow-2xl shadow-purple-500/30 text-center transform scale-100 transition-all duration-300">
                <h2 className="font-brand text-4xl text-purple-300 mb-4">Karma Wheel</h2>
                <div className="relative w-80 h-80 mx-auto my-6 flex items-center justify-center">
                    <div className="absolute w-80 h-80 rounded-full border-4 border-yellow-400">
                        {/* Wheel segments */}
                        <div
                            className="w-full h-full rounded-full transition-transform duration-[5000ms] ease-out"
                            style={{ 
                                transform: `rotate(${isSpinning ? finalAngle : 0}deg)`,
                                background: `conic-gradient(
                                    ${options.map((opt, i) => 
                                        `${i % 2 === 0 ? '#4c1d95' : '#6d28d9'} ${i * (100 / options.length)}%, ${i % 2 === 0 ? '#4c1d95' : '#6d28d9'} ${(i + 1) * (100 / options.length)}%`
                                    ).join(', ')}
                                )`
                            }}
                        >
                            {options.map((option, i) => {
                                const angle = (360 / options.length) * i + (360 / options.length / 2);
                                return (
                                    <div key={option.id} className="absolute w-1/2 h-1/2 top-0 left-1/2 origin-bottom-left flex items-center justify-center"
                                         style={{ transform: `rotate(${angle}deg)`}}>
                                        <span className="transform -rotate-90 text-sm font-bold text-white" style={{textShadow: '1px 1px 2px black'}}>{option.name}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                     {/* Pointer */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-b-[20px] border-b-yellow-400 z-10"></div>
                </div>

                <div className="h-16 mt-4">
                    {result && (
                        <div className="animate-fade-in">
                            <p className="text-2xl font-bold text-yellow-400">{result.name}</p>
                            <p className="text-gray-300 mt-1">{result.description}</p>
                        </div>
                    )}
                </div>
            </div>
            <style>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fade-in 0.5s ease-out forwards;
                }
            `}</style>
        </div>
    );
};

export default KarmaWheelModal;