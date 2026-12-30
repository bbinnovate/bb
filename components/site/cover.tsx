import Image from "next/image";
import { quiet } from "@/lib/cms/marks";
import type { Img } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

/** A blog cover. A post saved without one gets a plain gold panel, so the grid still lines up. */
export default function Cover({
  image,
  className,
  ...rest
}: {
  image: Img;
  width: number;
  height: number;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (!image.src)
    return (
      <span aria-hidden="true" className={cn("block bg-gold", className)} />
    );
  return (
    <Image
      src={image.src}
      alt={quiet(image).alt}
      unoptimized={
        !/^\/|^https:\/\/(firebasestorage|storage)\.googleapis\.com\//.test(
          image.src,
        )
      }
      className={className}
      {...rest}
    />
  );
}
