export interface Article {
  slug: string;
  title: string;
  date: string;
  displayDate: string;
  excerpt: string;
  /**
   * Markdown-lite: "## " for headings, "- " for bullets, blank line between
   * paragraphs, *text* for italics, and "{{figure:key}}" on its own line for a
   * photo from the article's inline figures (see ArticleDetail).
   */
  content: string;
}

export const articles: Article[] = [
  {
    slug: "sabani-okinawa-traditional-outrigger-fishing-boat",
    title: "The Sabani",
    date: "2026-05-01",
    displayDate: "May 2026",
    excerpt:
      "Notes from a trip to Okinawa's Yaeyama Islands on the sabani, the traditional fishing and sailing boat of the Ryukyu Islands: its narrow hull, how fishermen rode out storms, and its nail-free plank joinery.",
    content: `During my April 2026 trip to Okinawa's Yaeyama Islands (Taketomi, Iriomote and Ishigaki), I spotted a wooden boat at anchor just offshore that resembled a Pacific proa. It had a small outrigger and a dramatic sheerline. I later read that this was a sabani (サバニ, also written 鱶舟), the traditional fishing and sailing boat of the Ryukyu Islands.

{{figure:anchored}}

When I saw the sabani anchored off Taketomi Island, the first things that caught my attention were the narrow hullform and dramatic sheerline. The narrow hull makes the sabani efficient under sail or paddle, and the outrigger on the boat I saw added stability, although traditional sabani are generally single hulled. Because the sabani is small and easily blown around in a storm, fishermen would sometimes turn their boats upside down on purpose and ride out the storm in the air pocket under the overturned hull (Jarvis). The sabani's distinctively raised stern helps the boat handle the large swells that roll in off the open Pacific beyond the islands' reefs.

Later in the trip, at Yaima Village on Ishigaki Island, I came across several sabani hulls on the hard and was able to see the construction up close. Sabani were originally carved from a single log, a construction method known as kuribune (dugout boat). In 1737 the Ryukyu Kingdom banned kuribune construction to protect its forests and encouraged hagibune, boats built from several planks joined together. In the late 1800s builders developed the hon-hagi technique, which joins the planks without any metal fasteners, using wooden keys called chigiri (fundō) and bamboo nails ("サバニとは"). See the photos for a visual of this joinery.

{{figure:hull|shelter}}

## Works Cited

Jarvis, Steve. "Traditional Sabani Boating in Itoman." *Visit Okinawa Japan*, Okinawa Convention and Visitors Bureau, 20 Dec. 2021, visitokinawajapan.com/travel-inspiration/traditional-sabani-boating-itoman/.

"サバニとは [What Is a Sabani?]." *Hentona Sabani*, 6 Jan. 2026, www.hentonasabani.jp/sabani.`,
  },
  {
    slug: "phk-20-performance-expedition-sailboat",
    title: "PHK 20: Designing a Performance Expedition Sailboat",
    date: "2020-06-01",
    displayDate: "June 2020",
    excerpt:
      "Our UBC Naval Architecture and Marine Engineering capstone: a 20 m performance expedition sailboat designed to explore the world under sail, from arctic passages to the tropics.",
    content: `During my Masters of Naval Architecture and Marine Engineering at UBC we were required to complete a capstone design project in which my teammates and I designed an expedition sailboat to meet the following mission statement:

"Explore the world by sail in a fast, capable, comfortable performance expedition yacht. Feel at home planing down ocean swell, tacking through a narrow channel, navigating an arctic passage, cruising through the tropics and entertaining guests. Act as a home base for the land-based expedition pursuits by its owners and their guests."

The expedition sailing yacht is expected to sail all over the globe except the regions that are covered with ice. The yacht will be equipped with all the required machinery that the client demands for his expedition purposes. It will be self-sufficient for a period of four months while having four persons onboard.`,
  },
];

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);
