import { Layout } from "../components/Layout.tsx";
import { Portrait } from "../components/Portrait.tsx";
import { ExecutiveBrief, ProofStrip } from "../components/ProofAndBrief.tsx";
import { INTRO, PERSON, PLACE, ROLE } from "../data/profile.ts";
import { STRINGS } from "../i18n.ts";
import type { AliasSlug } from "../routes.ts";

export function AliasPage({ slug }: { slug: AliasSlug }) {
  const t = STRINGS.en;
  return (
    <Layout lang="en" otherLanguage={{ href: "/de/", lang: "de" }}>
      <section className="intro" aria-labelledby="name">
        <div className="intro-head">
          <p className="kicker">@{slug}</p>
          <h1 id="name">
            {PERSON.name} <span className="nee">née {PERSON.birthName}</span>
          </h1>
          <div className="intro-meta">
            <p className="role">{ROLE.en}</p>
            <p className="place">{PLACE.en}</p>
          </div>
          <Portrait lang="en" />
        </div>
        <ProofStrip lang="en" baseHref="/" />
        <p className="lede">{INTRO.en}</p>
        <ul className="contact">
          <li>
            <a href="/">{t.fullPortfolio}</a>
          </li>
          <li>
            <a href="/de/" hrefLang="de" lang="de">
              {t.germanPortfolio}
            </a>
          </li>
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
            <a href={PERSON.x}>X (@zuhalsicim)</a>
          </li>
          <li>
            <a href={PERSON.xing}>XING</a>
          </li>
          <li>
            <a href={PERSON.orcid}>ORCID</a>
          </li>
        </ul>
      </section>

      <ExecutiveBrief lang="en" baseHref="/" />
    </Layout>
  );
}
