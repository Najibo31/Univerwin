import React from "react";
import "./liquid-glass.css";

interface LiquidGlassProps {
  children: React.ReactNode;
  className?: string;
}

export default function LiquidGlass({
  children,
  className = "",
}: LiquidGlassProps) {
  return (
    <div className={`liquid-glass ${className}`}>
      <div className="liquid-glass__content">
        {children}
      </div>
    </div>
  );
}
