import { useState } from "react";
import { videos } from "../data/content";
import { useLanguage } from "../i18n/LanguageContext";

// Accepts either a plain embed URL (https://www.youtube.com/embed/VIDEO_ID)
// or a full <iframe> snippet copied from YouTube's "Share > Embed" button —
// pasting the whole snippet is a common mistake, so we pull the real src
// out of it instead of trying to use the HTML string as a URL.
function resolveEmbedUrl(value) {
  if (!value) return "";
  const match = value.match(/src=["']([^"']+)["']/);
  return match ? match[1] : value.trim();
}

// Pulls the YouTube video id out of an embed URL, so we can show a static
// thumbnail first instead of loading the (heavy) YouTube player for every
// card the moment the page loads. Returns null for non-YouTube embeds.
function youtubeId(src) {
  const match = src.match(/youtube(?:-nocookie)?\.com\/embed\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

function withAutoplay(src) {
  const sep = src.includes("?") ? "&" : "?";
  return `${src}${sep}autoplay=1`;
}

// Paste a real embed URL (YouTube: https://www.youtube.com/embed/VIDEO_ID,
// Twitch clip embed, etc.) into a video's `embedUrl` in data/content.js and
// the card will switch from a placeholder to a live preview automatically.
export default function Videos() {
  const { t } = useLanguage();
  const [playing, setPlaying] = useState(() => new Set());

  const play = (id) => {
    setPlaying((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  return (
    <section id="videos" className="section videos">
      <div className="section-inner">
        <p className="eyebrow">{t.videos.eyebrow}</p>
        <h2>{t.videos.heading}</h2>

        <div className="videos__grid">
          {videos.map((video, i) => {
            const src = resolveEmbedUrl(video.embedUrl);
            const ytId = src ? youtubeId(src) : null;
            const isPlaying = playing.has(video.id);
            const copy = t.videos.items?.[i];
            const title = copy?.title || `${t.videos.titlePrefix}${video.id}`;

            let body;
            if (!src) {
              body = (
                <div className="video-card__placeholder">
                  <span className="play-icon" aria-hidden="true" />
                  <span>{t.videos.addEmbedLabel}</span>
                </div>
              );
            } else if (ytId && !isPlaying) {
              // Lightweight facade: a thumbnail + play button, no iframe (and
              // no YouTube player JS) until the user actually asks for it.
              body = (
                <button
                  type="button"
                  className="video-card__thumb"
                  style={{
                    backgroundImage: `url(https://i.ytimg.com/vi/${ytId}/hqdefault.jpg)`,
                  }}
                  onClick={() => play(video.id)}
                  aria-label={title}
                >
                  <span className="play-icon play-icon--thumb" aria-hidden="true" />
                </button>
              );
            } else {
              body = (
                <iframe
                  src={ytId ? withAutoplay(src) : src}
                  title={title}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              );
            }

            return (
              <div className="video-card" key={video.id}>
                <div className="video-card__frame">{body}</div>
                <p className="video-card__title">{title}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
