import React, { useRef, useState, useEffect } from "react";

export default function ClientSlider() {
  const sliderRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);

  const originalSlider = [
    { name: "CamboTech", img: "/client/cambotech.png" },
    { name: "Camintel", img: "/client/camintel.png" },
    { name: "Emerald HUB", img: "/client/emeraldhub.jpg" },
    { name: "Ezecom", img: "/client/ezecom.webp" },
    { name: "Khmer24", img: "/client/khmer24.png" },
    { name: "Loma", img: "/client/loma.jpg" },
    { name: "Naki", img: "/client/naki.jpg" },
    { name: "Sabay", img: "/client/saby.png" },
    { name: "TechnoKhmer", img: "/client/technokhmer.jpg" },
  ];

  // Quadruple items to ensure seamless infinite looping on all screen sizes
  const slider = [
    ...originalSlider,
    ...originalSlider,
    ...originalSlider,
    ...originalSlider,
  ];

  // Smooth continuous auto-scroll using requestAnimationFrame
  useEffect(() => {
    const sliderElement = sliderRef.current;
    if (!sliderElement) return;

    let animationFrameId;
    const scrollSpeed = 1;

    const scrollContinuous = () => {
      if (!isPaused) {
        sliderElement.scrollLeft += scrollSpeed;
        if (sliderElement.scrollLeft >= sliderElement.scrollWidth / 2) {
          sliderElement.scrollLeft = 0;
        }
      }
      animationFrameId = requestAnimationFrame(scrollContinuous);
    };

    animationFrameId = requestAnimationFrame(scrollContinuous);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPaused]);

  return (
    <div
      className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      <div
        ref={sliderRef}
        className="flex items-center gap-10 sm:gap-14 overflow-x-auto py-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] select-none cursor-grab active:cursor-grabbing"
      >
        {slider.map((client, index) => (
          <div
            key={index}
            className="shrink-0 flex items-center justify-center h-8 sm:h-9 px-3 group/partner transition-transform duration-200 hover:scale-105"
            title={client.name}
          >
            <img
              src={client.img}
              alt={client.name}
              className="h-6 sm:h-7 w-auto max-w-[110px] sm:max-w-[130px] object-contain grayscale opacity-55 group-hover/partner:opacity-100 group-hover/partner:grayscale-0 transition-all duration-300 pointer-events-none rounded"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
