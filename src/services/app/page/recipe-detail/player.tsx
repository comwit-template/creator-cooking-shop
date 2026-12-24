"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from "react";
import { PauseIcon, PlayIcon } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import {
  stepAt,
  timecode,
  videoSource,
  type RecipeView,
} from "@/lib/commerce";
import { storefrontText as text } from "@/lib/ui-text";

export type PlayerHandle = { seek(step: number): void };
type Props = {
  recipe: RecipeView;
  step: number;
  onStep(step: number): void;
  ref: Ref<PlayerHandle>;
};

/** 영상 주소가 있으면 영상을, 없으면 단계 사진을 같은 자리에서 이어 보여 준다. */
export function Player(props: Props) {
  const source = videoSource(props.recipe.video);
  return source ? (
    <VideoPlayer {...props} source={source} />
  ) : (
    <PhotoPlayer {...props} />
  );
}

function Caption({ recipe, step }: { recipe: RecipeView; step: number }) {
  const { at, title, text: body } = recipe.steps[step];
  return (
    <div className="ls-caption" key={step}>
      <b>{timecode(at)}</b>
      <strong>{title}</strong>
      <p>{body}</p>
    </div>
  );
}

function PhotoPlayer({ recipe, step, onStep, ref }: Props) {
  const [playing, setPlaying] = useState(false);
  const last = recipe.steps.length - 1;
  useImperativeHandle(ref, () => ({ seek: () => setPlaying(false) }), []);
  const turn = (next: number) => {
    setPlaying(false);
    onStep(Math.min(last, Math.max(0, next)));
  };
  return (
    <div className="ls-player" data-playing={playing || undefined}>
      {recipe.steps.map(({ image, title }, i) => (
        <img
          key={image.url + i}
          src={image.url}
          width={image.width}
          height={image.height}
          alt={i === step ? title : ""}
          data-shown={i === step || undefined}
          loading={i <= step + 1 ? "eager" : "lazy"}
        />
      ))}
      <Button
        variant="plain"
        size="none"
        className="ls-tap"
        aria-label="이전 단계"
        disabled={step === 0}
        onClick={() => turn(step - 1)}
      />
      <Button
        variant="plain"
        size="none"
        className="ls-tap"
        aria-label="다음 단계"
        disabled={step === last}
        onClick={() => turn(step + 1)}
      />
      <Caption recipe={recipe} step={step} />
      <div className="ls-reel-bar">
        <span className="ls-ticks" aria-hidden="true">
          {recipe.steps.map(({ at }, i) => (
            <i
              key={at}
              data-state={
                i < step ? "past" : i === step ? "current" : undefined
              }
            >
              <b
                onAnimationEnd={() =>
                  step < last ? onStep(step + 1) : setPlaying(false)
                }
              />
            </i>
          ))}
        </span>
        <Button
          variant="plain"
          size="none"
          aria-label={playing ? text.pause : text.play}
          onClick={() => {
            if (!playing && step === last) onStep(0);
            setPlaying(!playing);
          }}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </Button>
      </div>
    </div>
  );
}

const YOUTUBE = "https://www.youtube-nocookie.com";

/** 눌러야 영상을 불러온다. 재생한 시각이 단계 시작을 지나면 옆의 상품도 그 단계로 바뀐다. */
function VideoPlayer({
  recipe,
  step,
  onStep,
  ref,
  source,
}: Props & { source: NonNullable<ReturnType<typeof videoSource>> }) {
  const [startAt, setStartAt] = useState<number | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const started = startAt !== null;

  const send = (message: object) =>
    frame.current?.contentWindow?.postMessage(
      JSON.stringify({ id: "recipe", ...message }),
      YOUTUBE,
    );
  useImperativeHandle(ref, () => ({
    seek(next) {
      const { at } = recipe.steps[next];
      if (video.current) video.current.currentTime = at;
      if (started && source.kind === "youtube")
        send({ event: "command", func: "seekTo", args: [at, true] });
    },
  }));

  // 최신 step 을 읽는 구독 하나만 둔다. 유튜브는 재생 시각을 메시지로 알려 준다.
  const follow = useRef<(seconds: number) => void>(() => {});
  useEffect(() => {
    follow.current = (seconds) => {
      const next = stepAt(recipe.steps, seconds);
      if (next !== step) onStep(next);
    };
  });
  useEffect(() => {
    if (!started || source.kind !== "youtube") return;
    const listen = (event: MessageEvent) => {
      if (event.origin !== YOUTUBE || typeof event.data !== "string") return;
      try {
        const seconds = JSON.parse(event.data)?.info?.currentTime;
        if (typeof seconds === "number") follow.current(seconds);
      } catch {
        // 유튜브가 보내는 다른 형식의 메시지는 쓰지 않는다.
      }
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, [started, source.kind]);

  const { image, at } = recipe.steps[step];
  return (
    <div className="ls-player" data-video={started || undefined}>
      {!started ? (
        <>
          <img
            src={image.url}
            width={image.width}
            height={image.height}
            alt=""
            data-shown=""
          />
          <Caption recipe={recipe} step={step} />
          <Button
            variant="plain"
            size="none"
            className="ls-play"
            aria-label="영상 재생"
            onClick={() => setStartAt(at)}
          >
            <PlayIcon />
          </Button>
        </>
      ) : source.kind === "youtube" ? (
        <iframe
          ref={frame}
          title={`${recipe.title} 영상`}
          src={`${YOUTUBE}/embed/${source.id}?${new URLSearchParams({
            start: String(startAt),
            autoplay: "1",
            playsinline: "1",
            enablejsapi: "1",
            rel: "0",
          })}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          onLoad={() => send({ event: "listening" })}
        />
      ) : (
        <video
          ref={video}
          src={source.url}
          poster={recipe.cover.url}
          controls
          autoPlay
          playsInline
          onLoadedMetadata={({ currentTarget }) => {
            currentTarget.currentTime = startAt;
          }}
          onTimeUpdate={({ currentTarget }) => {
            if (!currentTarget.seeking)
              follow.current(currentTarget.currentTime);
          }}
        />
      )}
    </div>
  );
}
