/** True when the browser can play WebM or MP4 (LNAW-140 ProductLoop). */
export function detectVideoSupport(): boolean {
  if (typeof document === "undefined") return true;
  const video = document.createElement("video");
  return (
    video.canPlayType("video/webm") !== "" ||
    video.canPlayType("video/mp4") !== ""
  );
}
