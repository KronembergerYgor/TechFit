import { initials } from "../../utils/format";

interface AvatarProps {
  name: string;
  size?: "md" | "lg";
}

/** Círculo laranja com as iniciais do nome (usado enquanto não há fotos) */
export default function Avatar({ name, size = "md" }: AvatarProps) {
  return (
    <span className={`st-avatar${size === "lg" ? " st-avatar--lg" : ""}`} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
