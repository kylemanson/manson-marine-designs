import { Link, useParams } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import ArticleContent from "@/components/ArticleContent";
import { Button } from "@/components/ui/button";
import { getArticle } from "@/data/articles";
import sabaniDugout from "@/assets/sabani-dugout-shelter.jpg";
import sabaniAnchored from "@/assets/sabani-anchored-reef.jpg";
import sabaniHull from "@/assets/sabani-hull-covered.jpg";
import phk20Placemat from "@/assets/phk20-placemat.jpg";

const articleImages: Record<string, { src: string; alt: string }[]> = {
  "sabani-okinawa-traditional-outrigger-fishing-boat": [
    {
      src: sabaniDugout,
      alt: "Traditional Okinawan sabani hull preserved under an open timber shelter",
    },
    {
      src: sabaniAnchored,
      alt: "Two sabani anchored off a reef flat under overcast skies in Okinawa",
    },
    {
      src: sabaniHull,
      alt: "Sabani hull cradled on blocks ashore with a fitted cover",
    },
  ],
};

/**
 * Full-width figures shown uncropped after the article text, for drawings
 * and posters where cropping would cut off detail. `href` links to a
 * larger version for zooming in.
 */
const articleFigures: Record<
  string,
  { src: string; alt: string; caption?: string; href?: string }[]
> = {
  "phk-20-performance-expedition-sailboat": [
    {
      src: phk20Placemat,
      href: "/phk20-placemat-full.jpg",
      alt: "PHK 20 performance expedition sailboat placemat: rendering, specifications, polar diagram, general arrangement and lines plan",
      caption:
        "PHK 20 ship placemat. Team: Phil Wampold, Harshdeep Reen and Kyle Manson. Acknowledgments: Ron Holland, Dan McGreer, Jon Mikkelsen and Chris McKesson. Click to open full size.",
    },
  ],
};

const ArticleDetail = () => {
  const { slug } = useParams();
  const article = slug ? getArticle(slug) : undefined;
  const images = slug ? articleImages[slug] : undefined;
  const figures = slug ? articleFigures[slug] : undefined;

  if (!article) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="pt-24 pb-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-3xl font-bold text-foreground mb-4">
              Article not found
            </h1>
            <Button asChild variant="outline">
              <Link to="/articles">Back to Articles</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="pt-24 pb-16">
        <article className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <Link
              to="/articles"
              className="text-sm text-accent hover:underline mb-6 inline-block"
            >
              ← All articles
            </Link>
            <p className="text-sm text-accent mb-2">{article.displayDate}</p>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-8">
              {article.title}
            </h1>
            {images && images.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
                {images.map((img) => (
                  <img
                    key={img.src}
                    src={img.src}
                    alt={img.alt}
                    loading="lazy"
                    className="w-full h-48 sm:h-56 object-cover rounded-xl border border-border"
                  />
                ))}
              </div>
            )}
            <ArticleContent content={article.content} />
          </div>
          {figures && figures.length > 0 && (
            <div className="max-w-5xl mx-auto mt-10 space-y-10">
              {figures.map((fig) => (
                <figure key={fig.src}>
                  <a href={fig.href ?? fig.src} target="_blank" rel="noopener noreferrer">
                    <img
                      src={fig.src}
                      alt={fig.alt}
                      loading="lazy"
                      className="w-full h-auto rounded-xl border border-border"
                    />
                  </a>
                  {fig.caption && (
                    <figcaption className="text-sm text-muted-foreground mt-3 text-center">
                      {fig.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          )}
        </article>
      </main>

      <Footer />
    </div>
  );
};

export default ArticleDetail;