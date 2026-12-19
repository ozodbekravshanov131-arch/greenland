import { Square, Volume2 } from 'lucide-react';
import { useSpeech } from '../hooks/useSpeech';
import { speechify, uz } from '../i18n/uz';

interface VoiceButtonProps {
  /** Uzbek text to read aloud — digits/units are converted to words automatically. */
  text: string;
  /** Idle label shown before speech starts. */
  label: string;
  /** Label shown while speaking. */
  speakingLabel?: string;
  className?: string;
}

/**
 * Big tappable voice button + animated audio-wave bars while speaking.
 * The button becomes a stop button while speech is playing.
 * Stops automatically on unmount / tab change (see useSpeech).
 */
export default function VoiceButton({
  text,
  label,
  speakingLabel,
  className = '',
}: VoiceButtonProps) {
  const { speaking, supported, speak, stop } = useSpeech();
  const speakingText = speakingLabel ?? uz.common.stop;

  if (!supported) {
    return (
      <p className={`text-center text-xs font-semibold text-amber-600 dark:text-amber-400 ${className}`}>
        {uz.common.speechUnsupported}
      </p>
    );
  }

  return (
    <div className={`flex flex-col items-center gap-2.5 ${className}`}>
      <button
        type="button"
        onClick={() => (speaking ? stop() : speak(speechify(text)))}
        aria-label={speaking ? speakingText : label}
        className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold text-white shadow transition active:scale-[0.98] ${
          speaking ? 'bg-amber-500' : 'bg-emerald-600'
        }`}
      >
        {speaking ? <Square className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
        {speaking ? speakingText : label}
      </button>
      {speaking && (
        <div
          className="voice-wave flex h-6 items-end justify-center gap-[3px] text-emerald-600 dark:text-emerald-400"
          aria-hidden="true"
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              style={{ animationDelay: `${i * 130}ms`, height: `${10 + ((i * 7) % 12)}px` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
