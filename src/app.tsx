import { useEffect, useState } from "preact/hooks";
import "./app.css";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const playSoundFile = (file: string) => {
  return new Promise<void>((resolve) => {
    const audio = new Audio(`sounds/${file}`);
    audio.play();
    audio.addEventListener("ended", () => resolve());
  });
};

const sequentialp = async <Fn extends () => Promise<void>>(ps: Fn[]) => {
  for (const p of ps) {
    await p();
  }
};

const numberToSoundFiles = (n: number) => {
  if (n < 21) {
    return [`${n}.m4a`];
  }
  const tens = 10 * Math.floor(n / 10);
  const ones = n % 10;
  if (ones === 0) return [`${tens}.m4a`];
  return [`${tens}.m4a`, `${ones}.m4a`];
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
    console.log("should play", countdown);
    const [tensSound, onesSound] = numberToSoundFiles(countdown);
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
