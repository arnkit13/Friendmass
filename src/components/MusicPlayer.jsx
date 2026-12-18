import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';

export default function MusicPlayer() {
  const audioRef = useRef(null);
  const userMutedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [audioUnavailable, setAudioUnavailable] = useState(false);

  useEffect(() => {
    if (!statusMessage) return undefined;
    const timer = setTimeout(() => setStatusMessage(''), 4500);
    return () => clearTimeout(timer);
  }, [statusMessage]);

  const startPlayback = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || audioUnavailable || userMutedRef.current) return false;

    try {
      audio.volume = 0.45;
      await audio.play();
      setIsPlaying(true);
      setStatusMessage('');
      return true;
    } catch {
      return false;
    }
  }, [audioUnavailable]);

  useEffect(() => {
    let active = true;

    const unlockOnInteraction = async () => {
      if (!active || userMutedRef.current) return;
      const started = await startPlayback();
      if (started) {
        window.removeEventListener('pointerdown', unlockOnInteraction);
        window.removeEventListener('keydown', unlockOnInteraction);
      }
    };

    startPlayback().then((started) => {
      if (!started && active) {
        window.addEventListener('pointerdown', unlockOnInteraction, { passive: true });
        window.addEventListener('keydown', unlockOnInteraction, { passive: true });
      }
    });

    return () => {
      active = false;
      window.removeEventListener('pointerdown', unlockOnInteraction);
      window.removeEventListener('keydown', unlockOnInteraction);
    };
  }, [startPlayback]);

  const handleToggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audioUnavailable) {
      setStatusMessage(
        'No music file found at public/music/christmas.mp3. You can still RSVP normally!'
      );
      return;
    }

    if (isPlaying) {
      userMutedRef.current = true;
      audio.pause();
      setIsPlaying(false);
      return;
    }

    userMutedRef.current = false;
    const started = await startPlayback();
    if (!started) {
      setIsPlaying(false);
      setStatusMessage(
        'Unable to play audio. Please check your browser sound settings.'
      );
    }
  };

  const handleAudioError = () => {
    setIsPlaying(false);
    setAudioUnavailable(true);
  };

  return (
    <div className="music-player-wrap">
      <audio
        ref={audioRef}
        src="/music/christmas.mp3"
        loop
        preload="auto"
        onError={handleAudioError}
      />

      <button
        type="button"
        onClick={handleToggle}
        className={`music-toggle-btn ${isPlaying ? 'music-toggle-btn--playing' : ''}`}
        aria-label={isPlaying ? 'Mute Christmas music' : 'Play Christmas music'}
        aria-pressed={isPlaying}
      >
        {isPlaying ? <Volume2 size={18} /> : <VolumeX size={18} />}
        <span>{isPlaying ? 'Music On' : 'Play Music'}</span>
        <Music size={14} aria-hidden="true" />
      </button>

      {statusMessage && (
        <div className="music-status-toast" role="status" aria-live="polite">
          {statusMessage}
        </div>
      )}
    </div>
  );
}
