import { useEffect, useCallback } from "react";

interface VideoPlayerProps {
  youtubeId: string;
  watermarkText: string;
}

export default function VideoPlayer({ youtubeId, watermarkText }: VideoPlayerProps) {
  // Disable right-click on video area
  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
  }, []);

  // Disable PrintScreen (best effort)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "PrintScreen") {
        e.preventDefault();
        navigator.clipboard.writeText("");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div
      className="relative rounded-xl overflow-hidden bg-foreground/5 no-select"
      onContextMenu={handleContextMenu}
    >
      {/* YouTube iframe */}
      <div className="aspect-video">
        <iframe
          src={`https://www.youtube.com/embed/${youtubeId}?rel=0&modestbranding=1`}
          title="Course video"
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>

      {/* Dynamic watermark overlay */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 flex flex-wrap gap-x-24 gap-y-16 items-center justify-center rotate-[-20deg] scale-125 opacity-[0.08]">
          {Array.from({ length: 12 }).map((_, i) => (
            <span
              key={i}
              className="text-foreground text-sm font-medium whitespace-nowrap select-none"
            >
              {watermarkText}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
