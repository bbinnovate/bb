"use client";

import type { Img } from "@/lib/cms/types";
import { useShared } from "@/legacy/ads/text";

export default function LogoMarquee() {
  const { title, firstRow, secondRow } = useShared().logos;
  return (
    <section
      id="section-3"
      className="overflow-hidden border-y bg-sand py-6 sm:py-8 lg:py-8"
    >
      <div className="container">

        {/* Heading */}
        <div className="mb-8 mx-auto w-full text-center">
          <h6 className="inline-block text-center font-outfit leading-tight text-black">
            {title}
          </h6>
        </div>

        {/* ROW 1 */}
        <div className="group relative mb-6 overflow-hidden">
          <div className="flex w-max gap-6 animate-marquee">
            {[...firstRow, ...firstRow].map((logo, i) => (
              <LogoCard logo={logo} key={i} />
            ))}
          </div>
        </div>

        {/* ROW 2 */}
        <div className="group relative overflow-hidden">
          <div className="flex w-max gap-6 animate-marquee-reverse">
            {[...secondRow, ...secondRow].map((logo, i) => (
              <LogoCard logo={logo} key={i} />
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}

function LogoCard({ logo }: { logo: Img }) {
  return (
    <div
      className="
        flex
        flex-shrink-0
        items-center
        justify-center
        overflow-hidden
        border-none
        p-3

        w-[120px]
        h-[70px]

        sm:w-[150px]
        sm:h-[80px]

        md:w-[170px]
        md:h-[90px]

        lg:w-[150px]
        lg:h-[80px]
      "
    >
      <img
        src={logo.src}
        alt={logo.alt}
        className="h-full w-full object-contain"
      />
    </div>
  );
}