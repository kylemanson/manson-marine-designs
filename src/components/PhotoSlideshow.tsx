import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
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
const buttonStyle =
  "flex items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";

// Photos change by themselves, and stop while the pointer or keyboard focus is on them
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

      <button
        type="button"
        aria-label="Previous photo"
        onClick={() => api?.scrollPrev()}
        className={`${buttonStyle} absolute left-3 top-1/2 h-10 w-10 -translate-y-1/2`}
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        type="button"
        aria-label="Next photo"
        onClick={() => api?.scrollNext()}
        className={`${buttonStyle} absolute right-3 top-1/2 h-10 w-10 -translate-y-1/2`}
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center rounded-full bg-black/50 px-2">
        {photos.map((photo, i) => (
          <button
            key={photo.src}
            type="button"
            aria-label={`Photo ${i + 1} of ${photos.length}`}
            aria-current={i === current}
            onClick={() => api?.scrollTo(i)}
            className="flex h-7 w-6 items-center justify-center"
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${i === current ? "bg-white" : "bg-white/50"}`}
            />
          </button>
        ))}
        <button
          type="button"
          aria-label={playing ? "Pause slideshow" : "Play slideshow"}
          onClick={() => setPlaying(!playing)}
          className="flex h-7 w-7 items-center justify-center text-white"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
      </div>
    </Carousel>
  );
};

export default PhotoSlideshow;
