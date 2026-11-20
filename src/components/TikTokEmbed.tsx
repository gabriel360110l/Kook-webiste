"use client";

import { Play, Video } from "lucide-react";
import { setConsent, useConsent } from "@/lib/consent";
import { tiktokVideoId } from "@/lib/tiktok";
import { useT } from "./I18nProvider";

/** Speelt een TikTok-video af, maar pas na toestemming (TikTok plaatst cookies). */
export function TikTokEmbed({ url, author, thumbnail }: { url: string; author?: string; thumbnail?: string }) {
  const consent = useConsent();
  const t = useT();
  const id = tiktokVideoId(url);

  if (!id) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 font-semibold transition hover:border-primary/40">
        <Video className="h-5 w-5 text-accent" /> {t("Bekijk de video op TikTok")}
      </a>
    );
  }

  if (!consent.externalMedia) {
    return (
      <div className="relative mx-auto aspect-[9/16] w-full max-w-[325px] overflow-hidden rounded-3xl bg-ink-deep text-on-ink">
        {thumbnail && <img src={thumbnail} alt="" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover opacity-40 blur-sm" />}
        <div className="relative flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-background/15 ring-1 ring-background/30">
            <Play className="ml-1 h-7 w-7" />
          </span>
          <p className="font-semibold">{t("Video van {who}", { who: author ? `@${author.replace(/^@/, "")}` : "TikTok" })}</p>
          <p className="text-sm text-on-ink/70">{t("Als je de video afspeelt, plaatst TikTok cookies en ziet TikTok dat je kijkt.")}</p>
          <button onClick={() => setConsent({ externalMedia: true })} className="rounded-xl bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition hover:scale-[1.02]">
            {t("Video's toestaan en afspelen")}
          </button>
          <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm underline underline-offset-4 text-on-ink/80">{t("Of open op TikTok")}</a>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[325px] overflow-hidden rounded-3xl bg-ink-deep">
      <iframe
        src={`https://www.tiktok.com/player/v1/${id}?music_info=1&description=1&rel=0`}
        title={t("TikTok-video")}
        className="aspect-[9/16] w-full"
        allow="encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
      />
    </div>
  );
}
