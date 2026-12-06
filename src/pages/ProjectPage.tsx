// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { ClaimText } from "../components/ClaimText.tsx";
import { Chart } from "../components/Chart.tsx";
import { Island } from "../components/Island.tsx";
import { Layout } from "../components/Layout.tsx";
import { ProjectVisual } from "../components/ProjectVisual.tsx";
import { RESULTS_API } from "../config.ts";
import { repoUrl } from "../data/github.ts";
import { PROJECTS, doiUrl } from "../data/projects.ts";
import { PROJECT_SLUGS, type ProjectSlug } from "../data/types.ts";
import { STRINGS } from "../i18n.ts";

function neighbours(slug: ProjectSlug): readonly [ProjectSlug, ProjectSlug] {
  const at = PROJECT_SLUGS.indexOf(slug);
  const count = PROJECT_SLUGS.length;
  // The list wraps around, so both neighbours always exist.
  const previous = PROJECT_SLUGS[(at - 1 + count) % count] ?? slug;
  const next = PROJECT_SLUGS[(at + 1) % count] ?? slug;
  return [previous, next];
}

/** Project pages are in English; the language link goes to the German home page. */
export function ProjectPage({ slug }: { slug: ProjectSlug }) {
  const project = PROJECTS[slug];
  const { sources } = project;
  const [previous, next] = neighbours(slug);
  return (
    <Layout lang="en" otherLanguage={{ href: "/de/#projects", lang: "de" }}>
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a> <span aria-hidden="true">/</span> <a href="/#projects">Projects</a>{" "}
        <span aria-hidden="true">/</span> <span aria-current="page">{slug}</span>
      </nav>
      <article className="project">
        <header className="project-head">
          <p className="kicker">
            {project.area === "llm" ? STRINGS.en.areaLlm : STRINGS.en.areaScience} · {slug}
          </p>
          <h1>{project.hook.en}</h1>
          <p className="question">{project.question}</p>
          <div className="project-visual">
            <ProjectVisual slug={slug} badge={project.badge.en} eager />
          </div>
        </header>

        <section aria-labelledby="answer">
          <h2 id="answer">Answer</h2>
          <p className="answer">
            <ClaimText claim={project.answer} sources={sources} />
          </p>
        </section>

        <section aria-labelledby="analysis" className="reveal">
          <h2 id="analysis">Case analysis</h2>
          <dl className="analysis">
            {project.analysis.map((item) => (
              <div key={item.label} className="analysis-row">
                <dt>{item.label}</dt>
                <dd>
                  <ClaimText claim={item.detail} sources={sources} />
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="results" className="reveal">
          <h2 id="results">Numerical results</h2>
          <Chart spec={project.chart} lang="en" sources={sources} />
          <ul className="plain results-list">
            {project.results.map((claim) => (
              <li key={claim}>
                <ClaimText claim={claim} sources={sources} />
              </li>
            ))}
          </ul>
          {slug === "sql-under-compression" && RESULTS_API.enabled && (
            <Island name="live" lang="en" />
          )}
        </section>

        <section aria-labelledby="proof" className="reveal">
          <h2 id="proof">Proof</h2>
          <p className="section-lede">
            Every file is pinned to the commit the numbers come from, so the links cannot drift.
            {project.doi !== undefined && " The DOI leads to the Zenodo archive of every release."}
          </p>
          <ul className="sources">
            {Object.entries(sources).map(([id, source]) => (
              <li key={id}>
                <a href={source.url}>{source.label}</a>
              </li>
            ))}
            {project.doi !== undefined && (
              <li>
                <a href={doiUrl(project.doi)}>{`DOI ${project.doi}`}</a>
              </li>
            )}
          </ul>
        </section>

        <section aria-labelledby="reproduce" className="reveal">
          <h2 id="reproduce">Reproduce it</h2>
          <pre className="commands">
            <code>{project.reproduce.commands.join("\n")}</code>
          </pre>
          <p>
            <ClaimText claim={project.reproduce.note} sources={sources} />
          </p>
          <p>
            {project.liveUrl && (
              <>
                <a href={project.liveUrl}>{project.liveLabel?.en ?? "Live demo"}</a>
                {" · "}
              </>
            )}
            <a href={repoUrl(slug)}>The repository on GitHub</a>
          </p>
        </section>

        <section aria-labelledby="limits" className="reveal">
          <h2 id="limits">Limits</h2>
          <ul className="plain">
            {project.limits.map((claim) => (
              <li key={claim}>
                <ClaimText claim={claim} sources={sources} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="stack" className="reveal">
          <h2 id="stack">Built with</h2>
          <ul className="tags">
            {project.stack.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
        </section>
      </article>

      <nav className="pager" aria-label="More projects">
        <a href={`/projects/${previous}/`} rel="prev">
          <span className="pager-label">Previous</span> {previous}
        </a>
        <a href={`/projects/${next}/`} rel="next">
          <span className="pager-label">Next</span> {next}
        </a>
      </nav>
    </Layout>
  );
}
