import { GITHUB, MAKER, SITE_URL, TEAM } from "./data"

/** schema.org JSON-LD for search and AI answer engines. Its feature list follows the home
 *  page's slides, so the markup never claims what the visible page doesn't say. */
const GRAPH = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: "minmux",
      inLanguage: "en",
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#app`,
      name: "minmux",
      url: `${SITE_URL}/`,
      description:
        "A fast, cross-platform terminal for people who run Claude Code, Codex and OpenCode all day. Agents run in your own shell; minmux shows which one needs you, what each is doing, what it changed and the pull requests it opened, and lets you answer from your phone.",
      applicationCategory: "DeveloperApplication",
      applicationSubCategory: "Terminal emulator",
      operatingSystem: "macOS, Linux, Windows, WSL",
      isAccessibleForFree: true,
      license: "https://opensource.org/licenses/MIT",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      downloadUrl: `${GITHUB}#install`,
      installUrl: `${GITHUB}#install`,
      sameAs: [GITHUB],
      image: `${SITE_URL}/media/og.png`,
      featureList: [
        "Run Claude Code, Codex and OpenCode, unmodified, in your own shell",
        "Status and native notifications when an agent needs input",
        "Agents panel: sub-agents, token counts and the processes each session runs",
        "Search past agent sessions and resume one",
        "Folder and file tabs that list the changed files and show their diffs",
        "Fleet graph of repos, pull requests and the agents working on them",
        "Review and merge pull requests through your own gh",
        "Answer agents from your phone over Tailscale",
      ],
      author: { "@id": `${SITE_URL}/#maker` },
      contributor: { "@type": "Organization", name: TEAM.name, url: TEAM.url },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#maker`,
      name: MAKER.name,
      url: MAKER.url,
    },
  ],
}

// `<` escaped so the JSON can never close the script element
const JSON_LD = JSON.stringify(GRAPH).replace(/</g, "\\u003c")

export function StructuredData() {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON_LD }} />
}
