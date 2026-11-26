import type { APIContext } from "astro";
import { getCases, getContributions, getPosts, postUrl, caseUrl } from "../lib/content";
import { site } from "../lib/site";
import { ui } from "../i18n";

// A short summary of the site in Markdown, for AI agents and LLMs (https://llmstxt.org).
export async function GET({ site: base }: APIContext) {
  const link = (path: string) => new URL(path, base).href;
  const posts = [...(await getPosts("en")), ...(await getPosts("es"))];
  const cases = await getCases("en");
  const contributions = await getContributions();
  const merged = contributions.filter(({ data }) => data.kind === "pr" && data.status === "merged");
  const mergedRepos = [...new Set(merged.map(({ data }) => data.repo))];

  const body = `# ${site.name}

> ${ui.en["site.role"]} in Zürich, working with Ruby on Rails at ${site.employer.name}. ${ui.en["site.description"]}

Bruno writes about Rails and building software for small businesses, contributes to open source (mostly Rails), and takes custom software projects. The site is in Spanish (default), English (/en/) and Italian (/it/).

## Pages

- [About](${link("/en/about/")}): who Bruno is, experience and contact
- [Work with me](${link("/en/work-with-me/")}): how a custom software project works
- [Projects](${link("/en/projects/")}): client work and side projects
- [Open source](${link("/en/open-source/")}): ${merged.length} merged pull requests in ${mergedRepos.length} repositories, including ${mergedRepos.slice(0, 5).join(", ")}

## Articles

${posts.map((post) => `- [${post.data.title}](${link(postUrl(post))}): ${post.data.description}`).join("\n")}

## Projects

${cases.map((entry) => `- [${entry.data.name}](${link(caseUrl(entry))}): ${entry.data.summary}`).join("\n")}

## Contact

- GitHub: ${site.github}
- LinkedIn: ${site.linkedin}
- Book a call: ${site.calendar}
- RSS: ${link("/en/rss.xml")} (English), ${link("/rss.xml")} (Spanish)
`;

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
