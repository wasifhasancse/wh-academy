/**
 * Converts YouTube, Vimeo, direct video, or generic iframe URLs
 * into a safe embed configuration with autoplay disabled.
 */
export function getEmbedVideoUrl(url) {
  if (!url || typeof url !== "string") {
    return { type: "direct", embedUrl: "" };
  }

  const trimmed = url.trim();

  const withoutAutoplay = (videoUrl) => {
    const hashIndex = videoUrl.indexOf("#");
    const hash = hashIndex >= 0 ? videoUrl.slice(hashIndex) : "";
    const urlWithoutHash =
      hashIndex >= 0 ? videoUrl.slice(0, hashIndex) : videoUrl;
    const queryIndex = urlWithoutHash.indexOf("?");
    if (queryIndex < 0) return videoUrl;
    const path = urlWithoutHash.slice(0, queryIndex);
    const query = urlWithoutHash
      .slice(queryIndex + 1)
      .split("&")
      .filter((param) => param.split("=")[0].toLowerCase() !== "autoplay")
      .join("&");
    return `${path}${query ? `?${query}` : ""}${hash}`;
  };

  // Validate http/https scheme
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { type: "direct", embedUrl: "" };
    }
  } catch {
    return { type: "direct", embedUrl: "" };
  }

  // YouTube
  const youtubeMatch = trimmed.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube-nocookie\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
  );
  if (youtubeMatch && youtubeMatch[1]) {
    return {
      type: "youtube",
      embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeMatch[1]}?rel=0&autoplay=0`,
    };
  }

  // Vimeo
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?([0-9]+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      type: "vimeo",
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=0`,
    };
  }

  // Direct HTML5 video file
  if (/\.(mp4|webm|ogg)($|\?)/i.test(trimmed)) {
    return {
      type: "direct",
      embedUrl: withoutAutoplay(trimmed),
    };
  }

  // Generic iframe fallback
  return {
    type: "iframe",
    embedUrl: withoutAutoplay(trimmed),
  };
}
