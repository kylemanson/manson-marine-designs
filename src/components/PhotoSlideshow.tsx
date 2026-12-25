import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";

export interface Photo {
  src: string;
  alt: string;
}

interface PhotoSlideshowProps {
  photos: Photo[];
  /** Where a click on a photo goes */
  link: string;
  label: string;
}

const SECONDS_PER_PHOTO = 5;

// Photos change by themselves, by swiping or dragging, and with the arrow keys.
// They stop while the mouse pointer or keyboard focus is on them
const PhotoSlideshow = ({ photos, link, label }: PhotoSlideshowProps) => {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    if (!api) return;
    const update = () => setCurrent(api.selectedScrollSnap());
    update();
    api.on("select", update);
    return () => {
      api.off("select", update);
    };
  }, [api]);

  // `current` is a dependency so that choosing a photo gives it its full time
  useEffect(() => {
    if (!api || !playing || hovered || focused) return;
    const timer = setTimeout(() => api.scrollNext(), SECONDS_PER_PHOTO * 1000);
    return () => clearTimeout(timer);
  }, [api, playing, hovered, focused, current]);

  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: true }}
      aria-label={label}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <CarouselContent className="ml-0">
        {photos.map((photo, i) => (
          <CarouselItem
            key={photo.src}
            className="pl-0"
            aria-label={`${i + 1} of ${photos.length}`}
            aria-hidden={i !== current}
          >
            <a href={link} tabIndex={i === current ? 0 : -1} draggable={false}>
              <img
                src={photo.src}
                alt={photo.alt}
                loading={i === 0 ? "eager" : "lazy"}
                draggable={false}
                className="w-full h-64 md:h-96 object-cover"
              />
            </a>
          </CarouselItem>
        ))}
      </CarouselContent>

      {/* Out of sight, for keyboard users: it appears when they tab to it */}
      <button
        type="button"
        aria-label={playing ? "Pause slideshow" : "Play slideshow"}
        onClick={() => setPlaying(!playing)}
        className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:bottom-3 focus-visible:right-3 focus-visible:rounded-full focus-visible:bg-black/60 focus-visible:p-2 focus-visible:text-white"
      >
        {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
      </button>
    </Carousel>
  );
};

export default PhotoSlideshow;
