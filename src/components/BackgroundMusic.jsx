import { useEffect, useRef } from "react";

export function BackgroundMusic({
  src = "/audio/backsound.mp3",
  volume = 0.35,
  isPlaying,
  onPlayingChange,
}) {
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = volume;
    audioRef.current = audio;

    const tryAutoplay = () => {
      audio
        .play()
        .then(() => {
          onPlayingChange?.(true);
          cleanupListeners();
        })
        .catch(() => {});
    };

    const cleanupListeners = () => {
      window.removeEventListener("pointerdown", tryAutoplay);
      window.removeEventListener("keydown", tryAutoplay);
    };

    tryAutoplay();
    window.addEventListener("pointerdown", tryAutoplay);
    window.addEventListener("keydown", tryAutoplay);

    return () => {
      cleanupListeners();
      audio.pause();
      audio.src = "";
    };
  }, [src, volume, onPlayingChange]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.play().catch(() => onPlayingChange?.(false));
    } else {
      audio.pause();
    }
  }, [isPlaying, onPlayingChange]);

  return null;
}
