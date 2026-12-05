import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const enabled = useRef(true);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const start = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !enabled.current || document.hidden || !audio.paused) return;
    // Autoplay may be denied before a trusted click or keypress; the next gesture retries.
    void audio.play().catch(() => {});
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = .2;
    const interact = (event: Event) => {
      if (event.target instanceof Element && event.target.closest('[data-music-control]')) return;
      start();
    };
    const visibility = () => { if (document.hidden) audio.pause(); else start(); };
    document.addEventListener('pointerdown', interact);
    document.addEventListener('keydown', interact);
    document.addEventListener('visibilitychange', visibility);
    start();
    return () => {
      document.removeEventListener('pointerdown', interact);
      document.removeEventListener('keydown', interact);
      document.removeEventListener('visibilitychange', visibility);
      audio.pause();
    };
  }, [start]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      enabled.current = false;
      audio.pause();
    } else {
      enabled.current = true;
      if (audio.error) { setFailed(false); audio.load(); }
      start();
    }
  };

  return <>
    <audio ref={audioRef} data-testid="background-music" preload="metadata" loop
      src={`${import.meta.env.BASE_URL}audio/utaipei-school-song-soft.mp3`}
      onPlay={() => { setPlaying(true); setFailed(false); }} onPause={() => setPlaying(false)}
      onError={() => { setFailed(true); setPlaying(false); }} />
    <button type="button" data-music-control onClick={toggle} aria-pressed={playing}
      aria-label={playing ? '關閉背景音樂' : '播放背景音樂'}
      title={failed ? '音樂暫時無法載入，點此重試' : playing ? '校歌背景音樂播放中 · 點此關閉' : '臺北市立大學校歌 · 點擊播放'}
      className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold transition-colors ${playing ? 'bg-[#003B8E]/10 text-[#003B8E]' : 'text-[#526576] hover:bg-[#003B8E]/10'}`}>
      {playing ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
      <span className="hidden sm:inline">音樂</span>
    </button>
  </>;
}
