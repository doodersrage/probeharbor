import { useEffect, useRef, useState } from "preact/hooks";
import type { DeviceDetailMessages } from "../i18n/messages/app/deviceDetail";
import { readClip } from "../lib/clipFile";

interface Props {
  src: string;
  width: number;
  height: number;
  alt: string;
  text: DeviceDetailMessages["camera"];
}

type Loaded = { images: HTMLImageElement[]; frameMs: number };

async function load(src: string, urls: string[]): Promise<Loaded> {
  const response = await fetch(src, { credentials: "same-origin" });
  if (!response.ok) throw new Error("not loaded");
  const clip = readClip(new Uint8Array(await response.arrayBuffer()));
  if (!clip) throw new Error("not a clip");
  const images = await Promise.all(
    clip.frames.map(async (frame) => {
      const url = URL.createObjectURL(new Blob([frame as BlobPart], { type: "image/jpeg" }));
      urls.push(url);
      const image = new Image();
      image.src = url;
      await image.decode();
      return image;
    }),
  );
  return { images, frameMs: clip.durationMs / images.length };
}

/**
 * Plays a camera clip: browsers can't play its AVI file, so this draws the
 * pictures inside it. Shows the first one until someone presses Play, and
 * plays once. Give it a `key` per clip.
 */
export default function ClipPlayer({ src, width, height, alt, text }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [clip, setClip] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const at = useRef(0);

  const draw = (images: HTMLImageElement[]) =>
    canvas.current?.getContext("2d")?.drawImage(images[at.current]!, 0, 0, width, height);

  useEffect(() => {
    let gone = false;
    const urls: string[] = [];
    load(src, urls).then(
      (loaded) => {
        if (gone) return;
        setClip(loaded);
        draw(loaded.images);
      },
      () => !gone && setFailed(true),
    );
    return () => {
      gone = true;
      for (const url of urls) URL.revokeObjectURL(url);
    };
  }, [src]);

  useEffect(() => {
    if (!playing || !clip) return;
    const timer = setInterval(() => {
      if (at.current >= clip.images.length - 1) return setPlaying(false);
      at.current++;
      draw(clip.images);
    }, clip.frameMs);
    return () => clearInterval(timer);
  }, [playing, clip]);

  if (failed) {
    return (
      <p class="alert-warning m-0" role="alert">
        {text.clipLoadError}
      </p>
    );
  }
  return (
    <div data-testid="clip-player">
      <canvas
        ref={canvas}
        width={width}
        height={height}
        role="img"
        aria-label={alt}
        class="block h-auto w-full max-w-2xl rounded bg-[var(--color-surface-muted)]"
      />
      <button
        type="button"
        class="btn-secondary mt-2"
        disabled={!clip}
        onClick={() => {
          if (!playing && clip && at.current >= clip.images.length - 1) {
            at.current = 0;
            draw(clip.images);
          }
          setPlaying(!playing);
        }}
      >
        {!clip ? text.clipLoading : playing ? text.clipPause : text.clipPlay}
      </button>
    </div>
  );
}
