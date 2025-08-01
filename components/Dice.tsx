import React from 'react';

interface DiceProps {
    onRoll: () => void;
    value: number | null;
    isRolling: boolean;
    disabled?: boolean;
}

const Dice: React.FC<DiceProps> = ({ onRoll, value, isRolling, disabled }) => {
    const faces: { [key: number]: React.ReactNode } = {
        1: <div className="dot center"></div>,
        2: <><div className="dot top-left"></div><div className="dot bottom-right"></div></>,
        3: <><div className="dot top-left"></div><div className="dot center"></div><div className="dot bottom-right"></div></>,
        4: <><div className="dot top-left"></div><div className="dot top-right"></div><div className="dot bottom-left"></div><div className="dot bottom-right"></div></>,
        5: <><div className="dot top-left"></div><div className="dot top-right"></div><div className="dot center"></div><div className="dot bottom-left"></div><div className="dot bottom-right"></div></>,
        6: <><div className="dot top-left"></div><div className="dot top-right"></div><div className="dot middle-left"></div><div className="dot middle-right"></div><div className="dot bottom-left"></div><div className="dot bottom-right"></div></>,
    };

    return (
        <div className="flex justify-center items-center my-4">
             <style>{`
                .dice {
                    width: 80px;
                    height: 80px;
                    position: relative;
                    transform-style: preserve-3d;
                    transition: transform 1s, opacity 0.3s;
                }
                .dice.rolling {
                    animation: roll 1s ease-out;
                }
                @keyframes roll {
                    0% { transform: rotateX(0deg) rotateY(0deg); }
                    100% { transform: rotateX(720deg) rotateY(720deg); }
                }
                .face {
                    position: absolute;
                    width: 80px;
                    height: 80px;
                    background: #f3e8ff;
                    border: 2px solid #a855f7;
                    border-radius: 8px;
                    display: flex;
                    justify-content: space-between;
                    padding: 8px;
                    box-sizing: border-box;
                }
                .dot {
                    width: 16px;
                    height: 16px;
                    background-color: #581c87;
                    border-radius: 50%;
                    position: absolute;
                }
                .center { top: 50%; left: 50%; transform: translate(-50%, -50%); }
                .top-left { top: 12px; left: 12px; }
                .top-right { top: 12px; right: 12px; }
                .bottom-left { bottom: 12px; left: 12px; }
                .bottom-right { bottom: 12px; right: 12px; }
                .middle-left { top: 50%; left: 12px; transform: translateY(-50%); }
                .middle-right { top: 50%; right: 12px; transform: translateY(-50%); }
            `}</style>
            <div className="w-24 h-24 flex items-center justify-center">
                <div 
                    className={`dice ${isRolling ? 'rolling' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                    onClick={!disabled ? onRoll : undefined}
                >
                    <div className="face">{value ? faces[value] : faces[1]}</div>
                </div>
            </div>
        </div>
    );
};

export default Dice;
