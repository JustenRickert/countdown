import { useEffect, useState } from "preact/hooks";
import "./app.css";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const range = (n: number) => Array.from({ length: n }).map((_, i) => i);

const numberToSoundFilenames = (n: number) => {
  if (n < 21) {
    return [`${n}.m4a`];
  }
  const tens = 10 * Math.floor(n / 10);
  const ones = n % 10;
  if (ones === 0) return [`${tens}.m4a`];
  return [`${tens}.m4a`, `${ones}.m4a`];
};

const soundFiles: Record<string, HTMLAudioElement> = Object.fromEntries(
  [...new Set(range(61).flatMap(numberToSoundFilenames))].map((filename) => {
    const audio = new Audio(`sounds/${filename}`);
    audio.load();
    return [filename, audio];
  }),
);

const playSoundFile = (filename: string) => {
  return new Promise<void>((resolve) => {
    const audio = soundFiles[filename];
    audio.pause();
    audio.currentTime = 0;
    audio.play();
    audio.addEventListener("ended", () => resolve());
  });
};

export function App() {
  const [countdown, setCountdown] = useState(60);
  const [started, setStart] = useState(false);

  useEffect(() => {
    if (!started) return;
    const handle = setInterval(() => {
      setCountdown((i) => i - 1);
    }, 1e3);
    return () => {
      clearInterval(handle);
    };
  }, [started]);

  useEffect(() => {
    if (!started) return;
    const [tensSound, onesSound] = numberToSoundFilenames(countdown);
    playSoundFile(tensSound);
    if (onesSound) wait(300).then(() => playSoundFile(onesSound));
  }, [started, countdown]);

  return (
    <>
      <section id="center">
        {countdown}
        {!started && <button onClick={() => setStart(true)}>Start</button>}
      </section>
    </>
  );
}
