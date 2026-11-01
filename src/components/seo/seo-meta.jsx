import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE_ORIGIN = "https://react-pos-six.vercel.app";
const SHARE_IMAGE = SITE_ORIGIN + "/og-counter-pos.png";

const publicPages = {
  "/": {
    title: "Counter POS | Point of Sale for Kenyan Small Businesses",
    description:
      "Manage sales, stock, customers, services and expenses in one browser-based point of sale workspace built for small businesses in Kenya.",
  },
  "/privacy": {
    title: "Privacy Notice | Counter POS",
    description:
      "Read how Counter POS handles account, business and customer information when you use the point of sale workspace.",
  },
};

function setMeta(attribute, name, content) {
  const selector = 'meta[' + attribute + '="' + name + '"]';
  let element = document.head.querySelector(selector);

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function SeoMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const page = publicPages[pathname];
    const title = page?.title ?? "Counter POS workspace";
    const description =
      page?.description ??
      "Sign in to manage sales, stock, customers and expenses in Counter POS.";
    const pageUrl = SITE_ORIGIN + (pathname === "/" ? "/" : pathname);

    document.title = title;
    setMeta("name", "description", description);
    setMeta("name", "robots", page ? "index,follow" : "noindex,nofollow");
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", pageUrl);
    setMeta("property", "og:image", SHARE_IMAGE);
    setMeta("property", "og:type", "website");
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", SHARE_IMAGE);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = pageUrl;
  }, [pathname]);

  return null;
}

export default SeoMeta;