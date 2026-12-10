'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface FloatingAIAssistantProps {
  onTap: () => void;
}

export const FloatingAIAssistant: React.FC<FloatingAIAssistantProps> = ({ onTap }) => {
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<{ pointerX: number; pointerY: number; elemX: number; elemY: number } | null>(null);

  // Initialize position to bottom-right of viewport on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const initX = Math.max(10, window.innerWidth - 75);
      const initY = Math.max(10, window.innerHeight - 140);
      setPosition({ x: initX, y: initY });
    }

    const handleResize = () => {
      if (typeof window !== 'undefined') {
        setPosition((prev) => {
          if (!prev) return null;
          return {
            x: Math.max(10, Math.min(window.innerWidth - 75, prev.x)),
            y: Math.max(10, Math.min(window.innerHeight - 140, prev.y)),
          };
        });
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!position) return;
    isDraggingRef.current = false;
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      elemX: position.x,
      elemY: position.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;

    if (Math.hypot(dx, dy) > 5) {
      isDraggingRef.current = true;
    }

    if (isDraggingRef.current) {
      const newX = Math.max(10, Math.min(window.innerWidth - 65, dragStartRef.current.elemX + dx));
      const newY = Math.max(10, Math.min(window.innerHeight - 65, dragStartRef.current.elemY + dy));
      setPosition({ x: newX, y: newY });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already lost
    }

    if (!isDraggingRef.current) {
      onTap();
    }

    dragStartRef.current = null;
    isDraggingRef.current = false;
  };

  if (!position) return null;

  return (
    <div
      style={{
        position: 'fixed',
        left: `${position.x}px`,
        top: `${position.y}px`,
        touchAction: 'none',
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      aria-label="GreenRoute AI Assistant"
      title="Tap to open GreenRoute AI Assistant"
      className="z-50 cursor-grab active:cursor-grabbing select-none"
    >
      {/* 
        NO background circle or container box! 
        Directly displays the 🤖 robot emoji icon with subtle floating & breathing animation 
      */}
      <motion.div
        animate={{
          y: [0, -6, 0, 6, 0],
          scale: [1, 1.05, 1, 1.05, 1],
        }}
        transition={{
          repeat: Infinity,
          duration: 3.5,
          ease: 'easeInOut',
        }}
        className="text-4xl sm:text-5xl drop-shadow-lg flex items-center justify-center p-1"
      >
        🤖
      </motion.div>
    </div>
  );
};
