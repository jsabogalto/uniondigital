const BASE = process.env.NEXT_PUBLIC_IMAGEKIT_URL;

export default function VideoIK({ path, width = 1280, fondo = false, className = "" }) {
  const url = `${BASE}/${path}`;
  const tr = `w-${width},q-60${fondo ? ",ac-none" : ""}`;

  return (
    <video
      className={className}
      src={`${url}?tr=${tr}`}
      poster={`${url}/ik-thumbnail.jpg?tr=w-${width}`}
      preload="metadata"
      playsInline
      {...(fondo
        ? { autoPlay: true, muted: true, loop: true }
        : { controls: true })}
    />
  );
}