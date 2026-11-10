# Counter POS search setup

The public site is currently configured for https://react-pos-six.vercel.app/.
Update the canonical URL, sitemap, robots file, and share image URLs if the public
domain changes.

## Google Search Console

1. In Search Console, add the URL-prefix property https://react-pos-six.vercel.app/.
2. Choose the HTML tag verification method and copy the verification token.
3. Add the supplied token as a google-site-verification meta tag in index.html.
4. Deploy the site, return to Search Console, and select Verify.
5. Submit https://react-pos-six.vercel.app/sitemap.xml.
6. Use URL Inspection to request indexing of the home and privacy pages.

The project cannot complete account verification without the token from the
property owner. A Vercel subdomain is not a DNS zone the project owner controls,
so use the HTML tag method unless you later connect a custom domain.

## Crawling policy

public/robots.txt permits crawling of public pages and blocks app routes such
as checkout, inventory, account, and admin screens. The wildcard rule also
allows AI crawlers to read public pages; it does not grant access to signed-in
workspace data.

## Business directories

Directory submissions require owner-controlled accounts and accurate public
business details. Before submitting, prepare the final product name, website,
support email, logo, description, and business category. Do not publish a home
address or claim a physical storefront unless the business is eligible and
actually serves customers there.

can you create a one line commit