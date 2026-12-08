import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { Mic } from "lucide-react";
import { useAppSettings } from "@/lib/app-settings";
import { useVoiceWait } from "@/hooks/use-voice-wait";

const MAX_AUDIO_BYTES = 2 * 1024 * 1024;
const MIME_TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];

interface HoldToTalkButtonProps {
  disabled: boolean;
  onAudio: (audio: Blob, filename: string) => void;
  onUnavailable: () => void;
  onError: (reason: "recording" | "too_large") => void;
  autoFocus?: boolean;
  processing?: boolean;
}

export function HoldToTalkButton({ disabled, onAudio, onUnavailable, onError, autoFocus = false, processing = false }: HoldToTalkButtonProps) {
  const { t } = useAppSettings();
  const slow = useVoiceWait(processing);
  const hintId = useId();
  const [supported, setSupported] = useState(false);
  const [recording, setRecording] = useState(false);
  const held = useRef(false);
  const starting = useRef(false);
  const mounted = useRef(true);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const chunks = useRef<Blob[]>([]);
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (autoFocus && supported) buttonRef.current?.focus(); }, [autoFocus, supported]);

  useEffect(() => {
    mounted.current = true;
    const ok = Boolean(navigator.mediaDevices && "MediaRecorder" in window);
    setSupported(ok);
    if (!ok) onUnavailable();
    return () => {
      mounted.current = false;
      held.current = false;
      if (recorder.current?.state === "recording") recorder.current.stop();
      stream.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const stop = () => {
    held.current = false;
    if (recorder.current?.state === "recording") recorder.current.stop();
  };

  const start = async () => {
    if (disabled || held.current || starting.current || recording) return;
    held.current = true;
    starting.current = true;
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!held.current || !mounted.current) {
        media.getTracks().forEach((track) => track.stop());
        return;
      }
      stream.current = media;
      chunks.current = [];
      const mimeType = MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type));
      const mediaRecorder = mimeType ? new MediaRecorder(media, { mimeType }) : new MediaRecorder(media);
      recorder.current = mediaRecorder;
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.current.push(event.data);
      };
      mediaRecorder.onstop = () => {
        media.getTracks().forEach((track) => track.stop());
        stream.current = null;
        recorder.current = null;
        if (mounted.current) setRecording(false);
        const audio = new Blob(chunks.current, { type: mediaRecorder.mimeType || "audio/webm" });
        if (!mounted.current) return;
        if (!audio.size) onError("recording");
        else if (audio.size > MAX_AUDIO_BYTES) onError("too_large");
        else onAudio(audio, mediaRecorder.mimeType.includes("mp4") ? "question.mp4" : "question.webm");
      };
      mediaRecorder.onerror = () => {
        media.getTracks().forEach((track) => track.stop());
        if (mounted.current) onError("recording");
      };
      mediaRecorder.start();
      setRecording(true);
    } catch (error) {
      held.current = false;
      if (!mounted.current) return;
      if (error instanceof DOMException && (error.name === "NotFoundError" || error.name === "NotAllowedError")) {
        onUnavailable();
      } else {
        onError("recording");
      }
    } finally {
      starting.current = false;
    }
  };

  const pointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (disabled) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    void start();
  };
  const keyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if ((event.key === " " || event.key === "Enter") && !event.repeat) {
      event.preventDefault();
      void start();
    }
  };
  const keyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      stop();
    }
  };


  return (
    <div className="flex flex-col items-center gap-2 py-2">
      <Button variant="unstyled"
        ref={buttonRef}
        type="button"
        aria-label={recording ? t("listening") : t("holdToTalk")}
        aria-pressed={recording}
        aria-describedby={hintId}
        disabled={disabled || !supported}
        onPointerDown={pointerDown}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
        onKeyDown={keyDown}
        onKeyUp={keyUp}
        onBlur={stop}
        onContextMenu={(event) => event.preventDefault()}
        className={`flex size-28 touch-none select-none items-center justify-center rounded-full border-4 border-primary disabled:opacity-60 ${recording ? "animate-pulse bg-accent text-accent-foreground" : "bg-primary text-primary-foreground"}`}
      >
        <Mic aria-hidden className="size-12 shrink-0" />
      </Button>
      <p aria-hidden className="text-center text-lg font-bold">{recording ? t("listening") : t("holdToTalk")}</p>
      <p id={hintId} className="text-center text-sm text-muted-foreground">{t("holdToTalkHint")}</p>
      {slow && <p role="status" className="text-center text-sm text-muted-foreground">{t("voiceSlow")}</p>}
      <p role="status" aria-live="polite" className={`min-h-7 text-center font-bold ${recording ? "animate-pulse text-primary" : ""}`}>
        {recording ? t("listening") : ""}
      </p>
    </div>
  );
}
