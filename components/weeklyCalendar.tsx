"use client";
import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const START_HOUR = 6;
const END_HOUR = 23;
const SLOT_MINUTES = 30;
const SLOT_COUNT = ((END_HOUR - START_HOUR) * 60) / SLOT_MINUTES;

function hourLabel(slotIndex: number): string | null {
  if (slotIndex % 2 !== 0) return null;
  const hour = START_HOUR + slotIndex / 2;
  const ampm = hour >= 12 ? "pm" : "am";
  const h = hour > 12 ? hour - 12 : hour;
  return `${h}${ampm}`;
}

function todayDayIndex(): number {
  const day = new Date().getDay();
  return day === 0 ? 6 : day - 1;
}

export function WeeklyCalendar() {
  const [busySlots, setBusySlots] = React.useState<Set<string>>(new Set());
  const [isDragging, setIsDragging] = React.useState(false);
  const [dragMode, setDragMode] = React.useState<"add" | "remove">("add");
  const [isSaving, setIsSaving] = React.useState(false);
  const [saveSuccess, setSaveSuccess] = React.useState(false);
  const [isLoaded, setIsLoaded] = React.useState(false);
  const gridRef = React.useRef<HTMLDivElement>(null);
  const today = todayDayIndex();

  React.useEffect(() => {
    fetch("/api/busy-times")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.slots)) {
          setBusySlots(new Set(data.slots));
        }
        setIsLoaded(true);
      })
      .catch(() => setIsLoaded(true));
  }, []);

  React.useEffect(() => {
    const stop = () => setIsDragging(false);
    document.addEventListener("mouseup", stop);
    document.addEventListener("touchend", stop);
    return () => {
      document.removeEventListener("mouseup", stop);
      document.removeEventListener("touchend", stop);
    };
  }, []);

  const slotKey = (day: number, slot: number) => `${day}-${slot}`;

  const applySlot = (key: string, mode: "add" | "remove") => {
    setBusySlots((prev) => {
      const next = new Set(prev);
      if (mode === "add") next.add(key);
      else next.delete(key);
      return next;
    });
  };

  const handleMouseDown = (day: number, slot: number) => {
    const key = slotKey(day, slot);
    const mode = busySlots.has(key) ? "remove" : "add";
    setDragMode(mode);
    setIsDragging(true);
    applySlot(key, mode);
  };

  const handleMouseEnter = (day: number, slot: number) => {
    if (!isDragging) return;
    applySlot(slotKey(day, slot), dragMode);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    const el = document.elementFromPoint(touch.clientX, touch.clientY);
    if (!el) return;
    const key = (el as HTMLElement).dataset.slotKey;
    if (key) applySlot(key, dragMode);
  };

  const handleTouchStart = (day: number, slot: number) => {
    const key = slotKey(day, slot);
    const mode = busySlots.has(key) ? "remove" : "add";
    setDragMode(mode);
    setIsDragging(true);
    applySlot(key, mode);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      await fetch("/api/busy-times", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slots: Array.from(busySlots) }),
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mt-2">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-muted-foreground">Click or drag to mark busy times</p>
        <Button
          size="sm"
          variant="outline"
          onClick={handleSave}
          disabled={isSaving || !isLoaded}
        >
          {isSaving ? "Saving…" : saveSuccess ? "Saved" : "Save"}
        </Button>
      </div>

      <div
        ref={gridRef}
        className="flex gap-px select-none"
        onTouchMove={handleTouchMove}
        onTouchEnd={() => setIsDragging(false)}
      >
        {/* Time label column */}
        <div className="flex flex-col pt-6 w-10 shrink-0">
          {Array.from({ length: SLOT_COUNT }, (_, i) => (
            <div key={i} className="h-5 flex items-start justify-end pr-1.5">
              <span className="text-[10px] leading-none text-muted-foreground -translate-y-px">
                {hourLabel(i)}
              </span>
            </div>
          ))}
        </div>

        {/* Day columns */}
        {DAYS.map((day, dayIndex) => (
          <div key={day} className="flex-1 flex flex-col min-w-0">
            <div
              className={cn(
                "h-6 flex items-center justify-center mb-px",
              )}
            >
              <span
                className={cn(
                  "text-[11px] font-medium",
                  dayIndex === today
                    ? "text-foreground font-semibold"
                    : "text-muted-foreground"
                )}
              >
                {day}
              </span>
            </div>

            {Array.from({ length: SLOT_COUNT }, (_, slotIndex) => {
              const key = slotKey(dayIndex, slotIndex);
              const isBusy = busySlots.has(key);
              const isHourBoundary = slotIndex % 2 === 0;

              return (
                <div
                  key={slotIndex}
                  data-slot-key={key}
                  className={cn(
                    "h-5 cursor-pointer transition-colors duration-75",
                    isHourBoundary ? "border-t border-border/40" : "border-t border-border/20",
                    isBusy
                      ? "bg-slate-800"
                      : dayIndex === today
                      ? "bg-amber-50/80 hover:bg-slate-200"
                      : "bg-white/50 hover:bg-slate-100"
                  )}
                  onMouseDown={() => handleMouseDown(dayIndex, slotIndex)}
                  onMouseEnter={() => handleMouseEnter(dayIndex, slotIndex)}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    handleTouchStart(dayIndex, slotIndex);
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
