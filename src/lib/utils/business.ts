/**
 * The business entity for structured data (JSON-LD), built from src/config/business.json,
 * config.toml (name, logo, email, phone) and social.json. One shared @id lets every page
 * and Service point to the same business.
 */
import business from "@/config/business.json";
import social from "@/config/social.json";
import config from ".astro/config.generated.json";
import { plainify } from "./textConverter";

export const areaServed = business.areaServed;

// Stable identifier of the business, e.g. https://beekai.netlify.app/#business
export const businessId = (site: URL | string) =>
  new URL("/#business", site).href;

// Short reference used by WebPage publisher and Service provider
export const businessRef = (site: URL | string) => ({
  "@type": business.type,
  "@id": businessId(site),
  name: config.site.title,
  url: new URL("/", site).href,
});

// "[hello@x.com](mailto:hello@x.com)" -> "hello@x.com"; empty stays empty
const plain = (value?: string) => (value ? plainify(value).trim() : "");

// The full business entity, for the pages listed in fullEntityPaths
export const businessEntity = (site: URL | string) => {
  const { email, phone } = config.settings.contactInfo;
  const logo = new URL(
    config.site.logo || "/images/favicons/web-app-manifest-512x512.png",
    site,
  ).href;
  return {
    ...businessRef(site),
    description: business.description,
    slogan: business.slogan,
    logo,
    image: new URL(config.opengraph.image, site).href,
    priceRange: business.priceRange,
    email: plain(email),
    telephone: plain(phone),
    address: {
      "@type": "PostalAddress",
      addressRegion: business.addressRegion,
      addressCountry: business.addressCountry,
    },
    areaServed: business.areaServed,
    founder: business.founders.map((person) => ({
      "@type": "Person",
      ...person,
    })),
    knowsAbout: business.knowsAbout,
    sameAs: social.main
      .filter((item) => item.enable && item.url)
      .map((item) => item.url),
  };
};

export const isFullEntityPage = (pathname: string) =>
  business.fullEntityPaths.includes(pathname);
