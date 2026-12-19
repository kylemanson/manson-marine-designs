import { Link, useParams } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import ArticleContent, { type InlineFigure } from "@/components/ArticleContent";
import { Button } from "@/components/ui/button";
import { getArticle } from "@/data/articles";
import sabaniDugout from "@/assets/sabani-dugout-shelter.jpg";
import sabaniAnchored from "@/assets/sabani-anchored-reef.jpg";
import sabaniHull from "@/assets/sabani-hull-covered.jpg";
import phk20Placemat from "@/assets/phk20-placemat.jpg";

/**
 * Photos placed inside the article text, keyed by slug and then by the key
 * used in the article's "{{figure:key}}" blocks.
 */
const articleInlineFigures: Record<string, Record<string, InlineFigure>> = {
  "sabani-okinawa-traditional-outrigger-fishing-boat": {
    anchored: {
      src: sabaniAnchored,
      alt: "Two sabani anchored off a reef flat under overcast skies",
      caption: "Two sabani at anchor off Taketomi Island.",
    },
    hull: {
      src: sabaniHull,
      alt: "Sabani hull on concrete blocks ashore under a fitted cover, showing its raised stern and sheerline",
      caption: "A sabani on the hard, showing the raised stern and sheerline.",
    },
    shelter: {
      src: sabaniDugout,
      alt: "Weathered wooden sabani hull preserved under an open timber shelter",
      caption: "An older sabani preserved under a shelter at Yaima Village, Ishigaki.",
    },
  },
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
  const inlineFigures = slug ? articleInlineFigures[slug] : undefined;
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
            <ArticleContent content={article.content} figures={inlineFigures} />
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