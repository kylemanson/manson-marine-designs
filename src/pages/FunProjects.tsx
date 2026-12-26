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
      "A blocky survival sandbox about building your own ships. Gather timber and stone on a volcanic island, then build a hull block by block, launch her off rollers and sail between islands. A short story starts you off: marooned by pirates with Captain Crackers, an old parrot, you build a small skiff and sail her over a buoyed course to the home island. Every block has real mass and volume, so how she floats, heels and sails comes from what you built: buoyancy, wetted-surface friction, wave resistance and sail forces by rig type. Beyond the home waters lie great islands of glaciers and fjords, jungle, limestone towers and desert mesas, with tides, currents, navigable rivers and forests that change with the climate. Four sea areas south is the port of Crooked Keel, with its castle, church, lighthouse, shipyard and two taverns that fill up at night, where villagers live in cottages with small farms and trade in ship timber, charts and livestock, fishing boats land their catch, the tavern serves beer, and a merchant ketch loads cargo for the next island. Buy a treasure chart there and follow the X to a chest of doubloons, tame a wild horse to ride overland, or lay out your own town in creative mode and watch villagers move in. Ready-made boats run from a small sailing dinghy and fishing boat to a 65 ft pilot cutter, merchant ketch, schooner, clipper, Hōkūleʻa voyaging canoe and Viking longship. Includes a sail editor, storm, working and light-wind rigs, marine charts at three scales, wind-vane self-steering, anchoring, Beaufort-scale weather with offshore storms, big offshore fish such as bluefin tuna, and wildlife from wolves and crocodiles to whales.",
    photos: [
      { src: "/seacrafter/photos/crooked-keel-harbour.jpg", alt: "The harbour of Crooked Keel with a merchant ketch at the pier" },
      { src: "/seacrafter/photos/viking-longship.jpg", alt: "A Viking longship with painted shields and a striped sail" },
      { src: "/seacrafter/photos/schooner-fjord.jpg", alt: "A schooner under sail below the cliffs of a northern fjord" },
      { src: "/seacrafter/photos/merchant-ketch.jpg", alt: "A square-rigged merchant ketch at sea" },
      { src: "/seacrafter/photos/crooked-keel-market.jpg", alt: "Market stalls and villagers in the square of Crooked Keel" },
      { src: "/seacrafter/photos/clipper.jpg", alt: "A square-rigged clipper passing a coral reef" },
      { src: "/seacrafter/photos/pilot-cutter.jpg", alt: "A pilot cutter with her number on the mainsail" },
      { src: "/seacrafter/photos/shipbuilding-beach.jpg", alt: "A hull being built on the beach" },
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
