import { ClaimText } from "../components/ClaimText.tsx";
import { Chart } from "../components/Chart.tsx";
import { RESULTS_API } from "../config.ts";
import { Layout } from "../components/Layout.tsx";
import { Island } from "../components/Island.tsx";
import { Portrait } from "../components/Portrait.tsx";
import { ExecutiveBrief, ProofStrip } from "../components/ProofAndBrief.tsx";
import { RuleSection } from "../components/RuleSection.tsx";
import { PR_STATES_CHECKED, PULL_REQUESTS } from "../data/open-source.ts";
import { ARTICLES, DEMOS } from "../data/pending.ts";
import {
  EDUCATION,
  INTRO,
  MORE_REPOS,
  PERSON,
  PLACE,
  ROLE,
  WORK,
  WORK_INTRO,
  WORK_NOTE,
  cvFor,
} from "../data/profile.ts";
import { PROJECTS, projectList } from "../data/projects.ts";
import { RESULTS, type Result } from "../data/results.ts";
import type { Lang, Project } from "../data/types.ts";
import { STRINGS, formatDate } from "../i18n.ts";
import { sourceOf } from "../lib/claim.ts";

function ResultRow({ result, lang }: { result: Result; lang: Lang }) {
  const t = STRINGS[lang];
  const project = result.project && PROJECTS[result.project];
  return (
    <li className="result reveal">
      <p className="claim">
        <ClaimText claim={result.claim[lang]} sources={result.sources} />
      </p>
      <p className="proof">
        <span className="proof-label">{t.proof}</span>
        {result.proof.map((id) => {
          const source = sourceOf(result.sources, id);
          return (
            <a key={id} href={source.url}>
              {source.label}
            </a>
          );
        })}
        {project && <a href={`/projects/${project.slug}/`}>{t.projectPage}</a>}
      </p>
      {project && result.chart && (
        <Chart spec={project.chart} lang={lang} sources={project.sources} />
      )}
      {result.id === "sql-accuracy" && RESULTS_API.enabled && <Island name="live" lang={lang} />}
    </li>
  );
}

function ProjectCard({ project, lang }: { project: Project; lang: Lang }) {
  const t = STRINGS[lang];
  return (
    <li className="card reveal">
      <h4>
        <a href={`/projects/${project.slug}/`}>{project.slug}</a>
      </h4>
      <p>
        <ClaimText claim={project.summary[lang]} sources={project.sources} />
      </p>
      <p className="card-links">
        <a href={`/projects/${project.slug}/`} hrefLang="en">
          {t.readProject}
        </a>
        <a href={`https://github.com/zuhalsicim/${project.slug}`}>{t.code}</a>
      </p>
    </li>
  );
}

export function Home({ lang }: { lang: Lang }) {
  const t = STRINGS[lang];
  const liveDemos = DEMOS.filter((demo) => demo.live);
  const other =
    lang === "en" ? { href: "/de/", lang: "de" as const } : { href: "/", lang: "en" as const };
  return (
    <Layout lang={lang} otherLanguage={other}>
      <Island name="automaton" lang={lang} />

      <section className="intro" aria-labelledby="name">
        <div className="intro-head">
          <h1 id="name">
            {PERSON.name}{" "}
            <span className="nee">
              {lang === "de" ? "geb." : "née"} {PERSON.birthName} · @zuhalsicim
            </span>
          </h1>
          <div className="intro-meta">
            <p className="role">{ROLE[lang]}</p>
            <p className="place">{PLACE[lang]}</p>
          </div>
          <Portrait lang={lang} />
        </div>
        <ProofStrip lang={lang} />
        <p className="lede">{INTRO[lang]}</p>
        <ul className="contact">
          <li>
            <a href={`mailto:${PERSON.email}`}>{PERSON.email}</a>
          </li>
          <li>
            <a href={PERSON.github}>GitHub</a>
          </li>
          <li>
            <a href={PERSON.linkedin}>LinkedIn</a>
          </li>
          <li>
            <a href={PERSON.huggingface}>Hugging Face</a>
          </li>
          <li>
            <a href={PERSON.xing}>XING</a>
          </li>
          <li>
            <a href={PERSON.devto}>DEV</a>
          </li>
          <li>
            <a href={PERSON.orcid}>ORCID</a>
          </li>
          <li>
            <a href={cvFor(lang)}>{t.cvPdf}</a>
          </li>
        </ul>
      </section>

      <Island name="hero" lang={lang} />

      <ExecutiveBrief lang={lang} />

      <section id="results" aria-labelledby="results-title">
        <h2 id="results-title">{t.results}</h2>
        <p className="section-lede">{t.resultsLede}</p>
        <ol className="results">
          {RESULTS.map((result) => (
            <ResultRow key={result.id} result={result} lang={lang} />
          ))}
        </ol>
      </section>

      <section id="projects" aria-labelledby="projects-title">
        <h2 id="projects-title">{t.projects}</h2>
        {(["llm", "science"] as const).map((area) => (
          <div key={area} className="area">
            <h3>{area === "llm" ? t.areaLlm : t.areaScience}</h3>
            <ul className="cards">
              {projectList
                .filter((project) => project.area === area)
                .map((project) => (
                  <ProjectCard key={project.slug} project={project} lang={lang} />
                ))}
            </ul>
          </div>
        ))}
      </section>

      {liveDemos.length > 0 && (
        <section id="demos" aria-labelledby="demos-title">
          <h2 id="demos-title">{t.demos}</h2>
          <ul className="plain">
            {liveDemos.map((demo) => (
              <li key={demo.space}>
                <a href={`https://huggingface.co/spaces/${demo.space}`}>{demo.space}</a>:{" "}
                {demo.what[lang]} <a href={`/projects/${demo.project}/`}>{t.projectPage}</a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {ARTICLES.length > 0 && (
        <section id="article" aria-labelledby="article-title">
          <h2 id="article-title">{t.article}</h2>
          <ul className="plain">
            {ARTICLES.map((article) => (
              <li key={article.url}>
                <a href={article.url} hrefLang="en">
                  {article.title[lang]}
                </a>
                , {formatDate(article.published, lang)}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="open-source" aria-labelledby="oss-title">
        <h2 id="oss-title">{t.openSource}</h2>
        <p className="section-lede">
          {t.checkedOn} {formatDate(PR_STATES_CHECKED, lang)}.
        </p>
        <ul className="contact">
          <li>
            <a href={PERSON.marketplace}>GitHub Marketplace (release-gate@v1)</a>
          </li>
          <li>
            <a href={PERSON.pypi}>PyPI (4 packages)</a>
          </li>
          <li>
            <a href={PERSON.mcpRegistry}>Official MCP Registry (sim-tools-mcp)</a>
          </li>
          <li>
            <a href={PERSON.medium}>Medium</a>
          </li>
          <li>
            <a href={PERSON.x}>X (@zuhalsicim)</a>
          </li>
        </ul>
        <table className="oss">
          <thead>
            <tr>
              <th scope="col">{t.pullRequest}</th>
              <th scope="col">{t.whatItDoes}</th>
              <th scope="col">{t.state}</th>
            </tr>
          </thead>
          <tbody>
            {PULL_REQUESTS.map((pr) => (
              <tr key={pr.url} className="reveal">
                <td>
                  <a href={pr.url}>
                    {pr.repo} #{pr.number}
                  </a>
                </td>
                <td>{pr.what[lang]}</td>
                <td>
                  <span className={`state state-${pr.state}`}>
                    {pr.state === "merged" ? t.merged : t.open}
                  </span>
                  {pr.merged && <span className="state-date">{formatDate(pr.merged, lang)}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section id="work" aria-labelledby="work-title">
        <h2 id="work-title">{t.work}</h2>
        <p>{WORK_INTRO[lang]}</p>
        <ul className="plain">
          {WORK.map((item) => (
            <li key={item.en}>{item[lang]}</li>
          ))}
        </ul>
        <p className="note">{WORK_NOTE[lang]}</p>
      </section>

      <section id="more" aria-labelledby="more-title">
        <h2 id="more-title">{t.moreRepos}</h2>
        <ul className="plain">
          {MORE_REPOS.map((repo) => (
            <li key={repo.name}>
              <a href={`https://github.com/zuhalsicim/${repo.name}`}>{repo.name}</a>:{" "}
              {repo.what[lang]}
            </li>
          ))}
        </ul>
      </section>

      <section id="education" aria-labelledby="education-title">
        <h2 id="education-title">{t.education}</h2>
        <ul className="plain">
          {EDUCATION.map((item) => (
            <li key={item.en}>{item[lang]}</li>
          ))}
        </ul>
        <p>
          <a className="cv" href={cvFor(lang)}>
            {t.cvPdf}
          </a>
        </p>
      </section>

      <RuleSection lang={lang} />
    </Layout>
  );
}
