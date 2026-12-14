"use client";
import { track } from "@/lib/track";

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & { event: string; params?: Record<string, unknown> };
export function TrackLink({ event, params, onClick, ...rest }: Props) {
  return (
    <a
      {...rest}
      onClick={(e) => {
        track(event, params);
        onClick?.(e);
      }}
    />
  );
}
