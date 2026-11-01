import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";
import { StaticRouter } from "react-router";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outputDirectory = resolve(projectRoot, "dist");
const htmlPath = resolve(outputDirectory, "index.html");

const vite = await createServer({
  configFile: resolve(projectRoot, "vite.config.js"),
  root: projectRoot,
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

function renderApplication(App, AuthProvider, location) {
  return renderToString(
    React.createElement(
      StaticRouter,
      { location },
      React.createElement(
        AuthProvider,
        null,
        React.createElement(App),
      ),
    ),
  );
}

function insertRenderedPage(template, markup) {
  const rootElement = '<div id="root"></div>';
  if (!template.includes(rootElement)) {
    throw new Error("Could not find the Vite root element in dist/index.html.");
  }
  return template.replace(
    rootElement,
    '<div id="root" data-prerendered="true">' + markup + "</div>",
  );
}

function setMeta(html, attribute, key, value) {
  const quote = '["' + String.fromCharCode(39) + ']';
  const expression = new RegExp(
    '<meta\\s+' + attribute + '=' + quote + key + quote +
      '\\s+content=' + quote + '[^"\\x27]*' + quote + '\\s*\\/?>',
    "i",
  );
  const replacement = '<meta ' + attribute + '="' + key + '" content="' + value + '" />';
  if (!expression.test(html)) {
    throw new Error('Could not update the ' + attribute + '="' + key + '" metadata tag.');
  }
  return html.replace(expression, replacement);
}
function setCanonical(html, url) {
  const expression = /<link\s+rel=["']canonical["']\s+href=["'][^"']*["']\s*\/?>/i;
  if (!expression.test(html)) {
    throw new Error("Could not update the canonical link.");
  }
  return html.replace(expression, '<link rel="canonical" href="' + url + '" />');
}

function setTitle(html, title) {
  return html.replace(/<title>[^<]*<\/title>/i, "<title>" + title + "</title>");
}

function removeApplicationSchema(html) {
  return html.replace(
    /\s*<script\s+type=["']application\/ld\+json["']>[\s\S]*?<\/script>/i,
    "",
  );
}

function makePrivateAppShell(html) {
  let output = html;
  output = setTitle(output, "Counter POS workspace");
  output = setMeta(
    output,
    "name",
    "description",
    "Sign in to manage sales, stock, customers and expenses in Counter POS.",
  );
  output = setMeta(output, "name", "robots", "noindex,nofollow");
  output = output.replace(
    /\s*<link\s+rel=["']canonical["'][^>]*>/i,
    "",
  );
  output = output.replace(
    /\s*<meta\s+(?:property|name)=["'](?:og:[^"']+|twitter:[^"']+)["'][^>]*>/gi,
    "",
  );
  return removeApplicationSchema(output);
}

try {
  const [{ default: App }, { AuthProvider }] = await Promise.all([
    vite.ssrLoadModule("/src/App.jsx"),
    vite.ssrLoadModule("/src/auth/auth-provider.jsx"),
  ]);

  const template = await readFile(htmlPath, "utf8");
  const landingMarkup = renderApplication(App, AuthProvider, "/");
  const privacyMarkup = renderApplication(App, AuthProvider, "/privacy");

  const landingHtml = insertRenderedPage(template, landingMarkup);
  await writeFile(htmlPath, landingHtml, "utf8");

  let privacyHtml = insertRenderedPage(template, privacyMarkup);
  privacyHtml = setTitle(privacyHtml, "Privacy Notice | Counter POS");
  privacyHtml = setMeta(
    privacyHtml,
    "name",
    "description",
    "Read how Counter POS handles account, business and customer information when you use the point of sale workspace.",
  );
  privacyHtml = setCanonical(
    privacyHtml,
    "https://react-pos-six.vercel.app/privacy",
  );
  privacyHtml = setMeta(
    privacyHtml,
    "property",
    "og:title",
    "Privacy Notice | Counter POS",
  );
  privacyHtml = setMeta(
    privacyHtml,
    "property",
    "og:description",
    "Read how Counter POS handles account, business and customer information when you use the point of sale workspace.",
  );
  privacyHtml = setMeta(
    privacyHtml,
    "property",
    "og:url",
    "https://react-pos-six.vercel.app/privacy",
  );
  privacyHtml = setMeta(
    privacyHtml,
    "name",
    "twitter:title",
    "Privacy Notice | Counter POS",
  );
  privacyHtml = setMeta(
    privacyHtml,
    "name",
    "twitter:description",
    "Read how Counter POS handles account, business and customer information when you use the point of sale workspace.",
  );
  await writeFile(resolve(outputDirectory, "privacy.html"), privacyHtml, "utf8");

  const appShellHtml = makePrivateAppShell(template);
  await writeFile(resolve(outputDirectory, "app.html"), appShellHtml, "utf8");

  await mkdir(outputDirectory, { recursive: true });
  console.log("Pre-rendered the landing page and privacy notice.");
} finally {
  await vite.close();
}