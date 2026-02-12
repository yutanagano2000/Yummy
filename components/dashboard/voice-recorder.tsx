"use client";

import { useState, useRef, useCallback } from "react";
import { IconMicrophone, IconPlayerStop, IconLoader2 } from "@tabler/icons-react";

interface VoiceRecorderProps {
  onTranscribed: (text: string) => void;
  disabled?: boolean;
}

export function VoiceRecorder({ onTranscribed, disabled }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = useCallback(async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4",
      });

      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const mimeType = mediaRecorder.mimeType;
        const blob = new Blob(chunksRef.current, { type: mimeType });

        stream.getTracks().forEach((track) => track.stop());

        setIsProcessing(true);
        try {
          const formData = new FormData();
          const extension = mimeType.includes("webm") ? "webm" : "m4a";
          formData.append("audio", blob, `recording.${extension}`);

          const res = await fetch("/api/speech/transcribe", {
            method: "POST",
            body: formData,
          });

          if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.error || "文字起こしに失敗しました");
          }

          const data = await res.json();
          if (data.text) {
            onTranscribed(data.text);
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : "エラーが発生しました");
        } finally {
          setIsProcessing(false);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      setError("マイクへのアクセスが拒否されました");
    }
  }, [onTranscribed]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, [isRecording]);

  const handleClick = useCallback(() => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || isProcessing}
        className={`p-1 sm:p-1.5 rounded-full transition-colors ${
          isRecording
            ? "bg-red-500 text-white animate-pulse"
            : isProcessing
            ? "bg-[#fce4ec] text-[#8b7082]"
            : "hover:bg-[#fce4ec] text-[#8b7082] hover:text-[#ff6b9d]"
        } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
        title={isRecording ? "録音停止" : isProcessing ? "処理中..." : "音声入力"}
      >
        {isProcessing ? (
          <IconLoader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
        ) : isRecording ? (
          <IconPlayerStop className="w-4 h-4 sm:w-5 sm:h-5" />
        ) : (
          <IconMicrophone className="w-4 h-4 sm:w-5 sm:h-5" />
        )}
      </button>
      {error && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-red-500 text-white text-xs rounded whitespace-nowrap">
          {error}
        </div>
      )}
    </div>
  );
}
