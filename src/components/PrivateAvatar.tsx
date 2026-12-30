import { useEffect, useState } from "react";
import { getPrivateFile } from "../api/files";

interface Props {
  url: string | null;
  token: string;
  name: string;
  size?: "small" | "large";
}
export default function PrivateAvatar({ url, token, name, size = "large" }: Props) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let active = true;
    let objectUrl = "";
    setSrc("");
    if (url) {
      getPrivateFile(url, token).then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setSrc(objectUrl);
      }).catch(() => setSrc(""));
    }
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url, token]);
  return (
    <div className={`private-avatar private-avatar-${size}`} aria-label={`${name} profile picture`}>
      {src ? <img src={src} alt={`${name}`} /> : <span aria-hidden="true">{name.trim().charAt(0).toUpperCase() || "?"}</span>}
    </div>
  );
}
