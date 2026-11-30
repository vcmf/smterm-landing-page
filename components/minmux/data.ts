/** Site-wide constants: links, credits and the install lines. */

/** Top-bar tabs on the changelog page: the home page, the docs and the changelog. */
export const TABS: { name: string; href: string }[] = [
  { name: "minmux", href: "/" },
  { name: "docs", href: "https://github.com/vcmf/minmux/tree/main/docs" },
  { name: "changelog", href: "/changelog" },
]

export const SITE_URL = "https://minmux.dev"
/** Who made minmux (credited in the footer and the metadata). */
export const MAKER = { name: "quanglee.dev", url: "https://quanglee.dev" }
export const TEAM = { name: "dim0 team", url: "https://dim0.net" }
export const INSTALL_SH =
  "curl -fsSL https://raw.githubusercontent.com/vcmf/minmux/main/install.sh | sh"
export const INSTALL_PS = "irm https://raw.githubusercontent.com/vcmf/minmux/main/install.ps1 | iex"
export const GITHUB = "https://github.com/vcmf/minmux"
