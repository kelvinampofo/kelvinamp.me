import Carousel from "./components/Carousel";
import Slide from "./components/Slide";

const slides = [
  {
    title: "Walt Disney Concert Hall",
    image: "walt-disney-concert-hall",
    alt: "Walt Disney Concert Hall",
    author: "Ranjith Alingal",
    isPriority: true,
  },
  {
    title: "Calgary Central Library",
    image: "central-library",
    alt: "The interior of Calgary Central Library, Canada",
    author: "Angela Bailey",
  },
  {
    title: "Heydar Aliyev Center",
    image: "heydar-aliyev-center",
    alt: "The Heydar Aliyev Center, Baku Azerbaijan",
    author: "İltun Huseynli",
  },
  {
    title: "Kyoto Station",
    image: "kyoto-station",
    alt: "Kyoto Station (1997)",
    author: "Hiroshi Hara",
    isPriority: true,
  },
];

export default function CarouselEntry() {
  return (
    <>
      <p>A minimal CSS-based carousel.</p>

      <Carousel>
        {slides.map((slide) => (
          <Slide key={slide.title} {...slide} />
        ))}
      </Carousel>
    </>
  );
}
