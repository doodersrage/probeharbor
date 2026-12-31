import { useEffect, useState } from "preact/hooks";
import { fmt } from "../i18n/format";
import type { DeviceDetailMessages } from "../i18n/messages/app/deviceDetail";
import type { CameraStatus, StillKind } from "../lib/db/camera";
import ClipPlayer from "./ClipPlayer";

const POLL_MS = 5_000;
/** Movement pictures arrive without anyone asking, so an open page looks for them. */
const REFRESH_MS = 30_000;
/** The camera checks in once a minute; after three missed checks, say so. */
const LATE_MS = 3.5 * 60_000;

/** Movement pictures can arrive while someone waits for theirs. */
const newestAsked = (s: CameraStatus) => s.stills.find((p) => p.source === "request")?.id ?? null;

interface Props {
  deviceId: string;
  initial: CameraStatus;
  /** Owners and members. Taking pictures also needs the plan; deleting doesn't. */
  canControl: boolean;
  hasPlan: boolean;
  dailyLimit: number;
  dailyClips: number;
  text: DeviceDetailMessages["camera"];
  locale?: string;
}

/** The latest pictures and clips from a camera board, and buttons to ask for one. */
export default function CameraCard(props: Props) {
  const { deviceId, canControl, hasPlan, dailyLimit, dailyClips, text, locale } = props;
  const [status, setStatus] = useState(props.initial);
  const [selected, setSelected] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  /** What the page is waiting for; only shown while it waits. */
  const [asked, setAsked] = useState<StillKind>(props.initial.waitingFor);
  const [savingMotion, setSavingMotion] = useState(false);
  /** Newest asked-for picture when one was asked for: a different one is the answer. */
  const [before, setBefore] = useState<string | null | undefined>(
    props.initial.waiting ? newestAsked(props.initial) : undefined,
  );
  const [message, setMessage] = useState<{ text: string; bad: boolean } | null>(null);
  const [broken, setBroken] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const when = (iso: string) =>
    new Date(iso).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" });
  const latest = status.stills[0] ?? null;
  const shown = status.stills.find((s) => s.id === selected) ?? latest;
  const late = now - Date.parse(status.lastCheckAt) > LATE_MS;

  async function refresh(): Promise<CameraStatus | null> {
    try {
      const response = await fetch(
        `/api/camera/capture?device_id=${encodeURIComponent(deviceId)}`,
        { credentials: "same-origin" },
      );
      if (!response.ok) return null;
      const next = (await response.json()) as CameraStatus;
      setStatus(next);
      setNow(Date.now());
      return next;
    } catch {
      return null; // offline for a moment: the next tick tries again
    }
  }

  useEffect(() => {
    const look = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const timer = setInterval(look, REFRESH_MS);
    document.addEventListener("visibilitychange", look);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", look);
    };
  }, [deviceId]);

  // While a picture is on its way, look for it every 5 s.
  useEffect(() => {
    if (before === undefined) return;
    let stopped = false;
    // The request is used up a moment before its picture is saved, so one
    // look without either proves nothing.
    let misses = 0;
    const timer = setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      const next = await refresh();
      if (stopped || !next) return;
      const newest = newestAsked(next);
      if (newest && newest !== before) {
        setSelected(null);
        setBefore(undefined);
        const clip = next.stills.find((s) => s.id === newest)?.kind === "clip";
        setMessage({ text: clip ? text.clipArrived : text.arrived, bad: false });
      } else if (next.waiting) {
        misses = 0;
      } else if (++misses >= 3) {
        setBefore(undefined);
        setMessage({ text: text.noAnswer, bad: true });
      }
    }, POLL_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [before]);

  async function take(kind: StillKind) {
    setAsking(true);
    setAsked(kind);
    setMessage(null);
    try {
      const response = await fetch("/api/camera/capture", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ device_id: deviceId, kind }),
      });
      if (response.ok) setBefore(newestAsked(status));
      else {
        const limited =
          response.status === 429 &&
          ((await response.json().catch(() => ({}))) as { error?: string }).error === "limit";
        const full =
          kind === "clip"
            ? fmt(text.clipLimit, { count: String(dailyClips) })
            : fmt(text.limit, { count: String(dailyLimit) });
        setMessage({ text: limited ? full : text.failed, bad: true });
      }
    } catch {
      setMessage({ text: text.failed, bad: true });
    } finally {
      setAsking(false);
    }
  }

  async function setMotion(enabled: boolean) {
    setSavingMotion(true);
    setMessage(null);
    try {
      const response = await fetch("/api/camera/motion", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ device_id: deviceId, enabled }),
      });
      if (!response.ok) throw new Error("not saved");
      setStatus((s) => ({ ...s, motion: enabled }));
      setMessage({ text: enabled ? text.motionOn : text.motionOff, bad: false });
    } catch {
      setMessage({ text: text.motionFailed, bad: true });
    } finally {
      setSavingMotion(false);
    }
  }

  async function remove(id: string, kind: StillKind) {
    const clip = kind === "clip";
    if (!window.confirm(clip ? text.clipDeleteConfirm : text.deleteConfirm)) return;
    try {
      const response = await fetch(`/api/camera/stills/${encodeURIComponent(id)}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      // 404: someone else deleted it already.
      if (!response.ok && response.status !== 404) throw new Error("not deleted");
      setStatus((s) => ({ ...s, stills: s.stills.filter((still) => still.id !== id) }));
      setSelected(null);
      setMessage({ text: clip ? text.clipDeleted : text.deleted, bad: false });
      void refresh();
    } catch {
      setMessage({ text: text.deleteFailed, bad: true });
    }
  }

  const waiting = before !== undefined;
  const isClip = shown?.kind === "clip";
  return (
    <div data-testid="camera-card">
      {shown ? (
        <figure class="m-0 mb-3">
          {isClip ? (
            <ClipPlayer
              key={shown.id}
              src={`/api/camera/stills/${shown.id}`}
              width={shown.width}
              height={shown.height}
              alt={fmt(text.clipAlt, { time: when(shown.takenAt) })}
              text={text}
            />
          ) : broken === shown.id ? (
            <p class="alert-warning m-0" role="alert">
              {text.loadError}
            </p>
          ) : (
            <a href={`/api/camera/stills/${shown.id}`} target="_blank" rel="noopener">
              <img
                key={shown.id}
                src={`/api/camera/stills/${shown.id}`}
                width={shown.width}
                height={shown.height}
                alt={fmt(text.alt, { time: when(shown.takenAt) })}
                class="block h-auto w-full max-w-2xl rounded"
                onError={() => setBroken(shown.id)}
              />
            </a>
          )}
          <figcaption class="mt-2 text-sm">
            {fmt(isClip ? text.clipCaption : shown.id === latest?.id ? text.latest : text.older, {
              time: when(shown.takenAt),
            })}
            {shown.source === "motion" && ` ${text.movedCaption}`}
          </figcaption>
        </figure>
      ) : (
        <p class="card-subtitle mb-3">{text.none}</p>
      )}

      <div class="flex flex-wrap gap-2">
        {canControl && hasPlan && (
          <button
            type="button"
            class="btn-secondary"
            onClick={() => void take("still")}
            disabled={asking || waiting}
          >
            {waiting && asked === "still" ? text.waiting : text.take}
          </button>
        )}
        {canControl && hasPlan && status.clips && (
          <button
            type="button"
            class="btn-secondary"
            onClick={() => void take("clip")}
            disabled={asking || waiting}
          >
            {waiting && asked === "clip" ? text.waiting : text.clipTake}
          </button>
        )}
        {isClip && shown && (
          <a class="btn-ghost" href={`/api/camera/stills/${shown.id}`} download>
            {text.clipSave}
          </a>
        )}
        {canControl && shown && (
          <button type="button" class="btn-ghost" onClick={() => void remove(shown.id, shown.kind)}>
            {isClip ? text.clipDelete : text.delete}
          </button>
        )}
      </div>
      <p
        class={`mt-2 mb-0 text-sm ${message?.bad ? "text-[var(--color-warning)]" : ""}`}
        role="status"
      >
        {waiting
          ? asked === "clip"
            ? text.clipWaitingHint
            : text.waitingHint
          : (message?.text ?? "")}
      </p>
      {canControl && (hasPlan || status.motion) && (
        <div class="mt-3 text-sm">
          <label class="flex items-start gap-2">
            <input
              type="checkbox"
              class="mt-1"
              checked={status.motion}
              disabled={savingMotion}
              aria-describedby="camera-motion-hint"
              onChange={(event) => {
                const box = event.currentTarget;
                const enabled = box.checked;
                box.checked = status.motion; // shown as on only once it's saved
                void setMotion(enabled);
              }}
            />
            <span>{text.motionToggle}</span>
          </label>
          <p class="mt-1 mb-0 text-xs text-[var(--color-text-muted)]" id="camera-motion-hint">
            {text.motionHint}
          </p>
        </div>
      )}
      {!hasPlan && (
        <p class="mt-2 mb-0 text-sm">
          {text.needsPro}{" "}
          <a class="text-link" href="/dashboard/plans">
            {text.plans}
          </a>
        </p>
      )}
      {late && (
        <p class="mt-2 mb-0 text-sm text-[var(--color-warning)]" data-testid="camera-late">
          {fmt(text.late, { time: when(status.lastCheckAt) })}
        </p>
      )}

      {status.stills.length > 1 && (
        <details class="mt-3 text-sm">
          <summary class="cursor-pointer">{text.earlier}</summary>
          <ul class="m-0 mt-2 list-none space-y-1 p-0">
            {status.stills.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  class="text-link"
                  aria-pressed={s.id === shown?.id}
                  onClick={() => setSelected(s.id)}
                >
                  {when(s.takenAt)}
                </button>
                {s.kind === "clip" && ` · ${text.clip}`}
                {s.source === "motion" && ` · ${text.moved}`}
              </li>
            ))}
          </ul>
        </details>
      )}
      <p class="mt-3 mb-0 text-xs text-[var(--color-text-muted)]">{text.privacy}</p>
    </div>
  );
}
