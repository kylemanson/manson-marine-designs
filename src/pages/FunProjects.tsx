import { useEffect } from "react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import PhotoSlideshow, { type Photo } from "@/components/PhotoSlideshow";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// To add another fun project, copy one of the objects below and edit the fields.
// `link` can point to a page on this site (e.g. "/ski/") or another website.
interface FunProject {
  title: string;
  platform?: string;
  description: string;
  image?: string;
  /** Shown as a slideshow in place of `image` */
  photos?: Photo[];
  link: string;
  linkLabel: string;
}

const projects: FunProject[] = [
  {
    title: "Seacrafter (Beta)",
    platform: "Beta test version · PC (keyboard and mouse) and mobile (touch controls) · runs in the browser",
    description:
      "A blocky survival sandbox about building your own ships. Shape a hull block by block, launch her and sail between islands; how she floats, heels and sails comes from what you built. Marooned with Captain Crackers, an old parrot, you start with a small skiff and work up to tall ships, treasure charts and the port town of Crooked Keel.",
    photos: [
      { src: "/seacrafter/photos/red-sloop-interceptor-2.jpg", alt: "The red gaff sloop Interceptor under sail" },
      { src: "/seacrafter/photos/crooked-keel-harbour-4.jpg", alt: "The harbour town of Crooked Keel with a merchant ketch in port" },
      { src: "/seacrafter/photos/lofting-table.jpg", alt: "The lofting table: a schooner's lines plan with sliders for her shape" },
      { src: "/seacrafter/photos/guided-build.jpg", alt: "A sloop being built on the beach, with marks showing where the next blocks go" },
      { src: "/seacrafter/photos/viking-longship-3.jpg", alt: "A Viking longship with painted shields and a striped sail" },
      { src: "/seacrafter/photos/canal-drawbridge.jpg", alt: "A sloop passing the raised drawbridge on Crooked Keel's canal" },
      { src: "/seacrafter/photos/schooner-fjord-3.jpg", alt: "A schooner under sail below the cliffs of a northern fjord" },
      { src: "/seacrafter/photos/tavern-evening.jpg", alt: "A busy evening in the tavern at Crooked Keel" },
    ],
    link: "/seacrafter/",
    linkLabel: "Play the game",
  },
  {
    title: "Powder Days Ski Game (Beta)",
    platform: "Beta test version · PC (keyboard) and mobile (touch controls)",
    description:
      "An old-school pixel skiing game set on Whistler and Blackcomb, with a backcountry mountain beyond. Carve groomers, drop pillow lines and cliffs, send the Big Air, skim the pond, ride the halfpipe and the lifts, and skin up to the Cham Chutes for double points.",
    image: "/ski/powder-days.png",
    link: "/ski/",
    linkLabel: "Play the game",
  },
];

const FunProjects = () => {
  // the footer link is at the bottom of the page, so start this page at the top
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Fun Projects
            </h1>
            <p className="text-lg text-muted-foreground mb-12">
              Things I build for fun outside of engineering work.
            </p>

            <div className="space-y-8">
              {projects.map((project) => (
                <Card key={project.title} className="overflow-hidden">
                  {project.photos && (
                    <PhotoSlideshow
                      photos={project.photos}
                      link={project.link}
                      label={`${project.title} photos`}
                    />
                  )}
                  {project.image && !project.photos && (
                    <a href={project.link}>
                      <img
                        src={project.image}
                        alt={`${project.title} screenshot`}
                        className="w-full h-64 md:h-80 object-cover"
                        style={{ imageRendering: "pixelated" }}
                      />
                    </a>
                  )}
                  <div className="p-6">
                    <h2 className="text-2xl font-semibold text-foreground mb-1">
                      {project.title}
                    </h2>
                    {project.platform && (
                      <p className="text-sm text-muted-foreground mb-4">
                        {project.platform}
                      </p>
                    )}
                    <p className="text-muted-foreground leading-relaxed mb-6">
                      {project.description}
                    </p>
                    {/* A plain link (not a router Link) because the game is a separate static page */}
                    <Button asChild>
                      <a href={project.link}>{project.linkLabel}</a>
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default FunProjects;
