"use client";

import { useRef, useState, type ReactNode } from "react";
import { Maximize2, Minimize2, Minus, X } from "lucide-react";

export type WindowPosition = { x: number; y: number; w: number; h: number };

export function DesktopWindow({
  id,
  title,
  icon,
  zIndex,
  isActive,
  isMaximized,
  position,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onMove,
  children,
}: {
  id: string;
  title: string;
  icon: ReactNode;
  zIndex: number;
  isActive: boolean;
  isMaximized: boolean;
  position: WindowPosition;
  onFocus: (id: string) => void;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onToggleMaximize: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  children: ReactNode;
}) {
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const [dragging, setDragging] = useState(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    onFocus(id);
    if (isMaximized) return;

    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: position.x,
      origY: position.y,
    };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const maxX = Math.max(0, window.innerWidth - 140);
    const maxY = Math.max(30, window.innerHeight - 60);
    const nextX = Math.min(maxX, Math.max(0, dragRef.current.origX + dx));
    const nextY = Math.min(maxY, Math.max(30, dragRef.current.origY + dy));
    onMove(id, nextX, nextY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const style: React.CSSProperties = isMaximized
    ? {
        zIndex,
        left: 0,
        top: 30,
        width: "100%",
        height: "calc(100dvh - 30px)",
      }
    : {
        zIndex,
        left: position.x,
        top: position.y,
        width: position.w,
        height: position.h,
      };

  return (
    <section
      aria-label={title}
      className={`kali-window${isActive ? " is-active" : ""}${isMaximized ? " is-maximized" : ""}${dragging ? " is-dragging" : ""}`}
      style={style}
      onMouseDown={() => onFocus(id)}
    >
      <div
        className="kali-titlebar"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onDoubleClick={() => onToggleMaximize(id)}
      >
        <div className="kali-titlebar-left">
          <span className="kali-titlebar-icon">{icon}</span>
          <span className="kali-titlebar-text">{title}</span>
        </div>
        <div className="kali-window-controls">
          <button
            type="button"
            className="kali-win-btn"
            aria-label={`Minimize ${title}`}
            onClick={() => onMinimize(id)}
          >
            <Minus size={13} />
          </button>
          <button
            type="button"
            className="kali-win-btn"
            aria-label={isMaximized ? `Restore ${title}` : `Maximize ${title}`}
            onClick={() => onToggleMaximize(id)}
          >
            {isMaximized ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
          </button>
          <button
            type="button"
            className="kali-win-btn kali-win-close"
            aria-label={`Close ${title}`}
            onClick={() => onClose(id)}
          >
            <X size={13} />
          </button>
        </div>
      </div>
      <div className="kali-window-body">{children}</div>
    </section>
  );
}
