// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "tenant-guard";
const commit = "8c9376b409071586599c1e4a0e743c86285977cb";

export const tenantGuard: Project = {
  slug: repo,
  area: "llm",
  commit,
  hook: {
    en: "I attacked my own API 252 times. With ORM filters alone, buggy endpoints leaked 108 times; PostgreSQL RLS leaked zero.",
    de: "Ich griff meine eigene API 252-mal an. Mit ORM-Filtern allein ließen fehlerhafte Endpunkte 108 durch, PostgreSQL RLS null.",
    tr: "Kendi API'ma 252 kez saldırdım. Yalnızca ORM filtreleriyle hatalı uç noktalar 108 kez sızdırdı; PostgreSQL RLS sıfır.",
  },
  badge: { en: "108 leaks → 0", de: "108 Lecks → 0", tr: "108 sızıntı → 0" },
  summary: {
    en: "Multi-tenancy and OIDC auth for FastAPI. With PostgreSQL row-level security, {0 of 252|isolation} cross-tenant attempts got through.",
    de: "Mandantentrennung und OIDC-Authentifizierung für FastAPI. Mit Row-Level Security in PostgreSQL kamen {0 von 252|isolation} mandantenübergreifenden Versuchen durch.",
    tr: "FastAPI için çok kiracılı mimari ve OIDC kimlik doğrulama. PostgreSQL row-level security ile {252 kiracılar arası denemeden 0'ı|isolation} geçti.",
  },
  question:
    "Can one tenant of a multi-tenant API read or change another tenant's data, even through an endpoint that forgets the tenant filter?",
  answer:
    "Not when PostgreSQL row-level security enforces isolation underneath the application. Application-level ORM filters leak data as soon as a route runs raw SQL or forgets the tenant scope, whereas database-enforced row-level security blocked every cross-tenant attempt across both clean and deliberately buggy endpoints while adding sub-millisecond median overhead.",
  analysis: [
    {
      label: "Attack matrix",
      detail:
        "{3 tenants|isolation} with {3 roles|isolation} each attack every other tenant's records across list, get, update, delete, and spoofed-header chat routes, including deliberately buggy endpoints that opt out of the ORM filter or run raw SQL.",
    },
    {
      label: "Defense configurations",
      detail:
        "Four setups tested against the same {252|isolation}-attempt matrix: ORM filter plus row-level security (shipped), row-level security alone, ORM filter alone, and neither (control check ensuring {72 of 72|isolation} unprotected reads pass).",
    },
    {
      label: "Database enforcement",
      detail:
        "The application connects as a non-superuser PostgreSQL role that cannot bypass row-level security, binding the active tenant per transaction with SET LOCAL.",
    },
    {
      label: "Auth & latency setup",
      detail:
        "Invalid tokens are tested against a live Keycloak container in CI (expired, wrong issuer, wrong audience, alg=none, missing tenant, tampered payload, rotated signing key). Overhead compares the same endpoint with and without the guard over {3,000|overhead} requests each.",
    },
  ],
  results: [
    "Cross-tenant isolation ({252|isolation} attempts): {0|isolation} succeeded with filter plus row-level security or row-level security alone, {108|isolation} leaked with the ORM filter only (all through the buggy endpoints), and {198|isolation} leaked with neither.",
    "Token rejection (live Keycloak): {13 of 13|tokens} invalid or tampered tokens rejected.",
    "Request latency overhead: {0.61 ms|overhead} median (p50) added per request.",
  ],
  limits: [
    "One tenant per token. Users in several Keycloak organisations would need an explicit tenant selection step.",
    "Token revocation is not checked, so access tokens should stay short-lived.",
    "The Argo CD application is schema-checked, never synced to a real cluster.",
  ],
  reproduce: {
    commands: [
      'pip install -e ".[dev]"',
      "pytest -m integration",
      "python -m scripts.isolation_matrix",
      "python -m scripts.token_rejection keycloak",
      "python -m scripts.overhead",
    ],
    note: "The integration tests and the experiments need PostgreSQL, Redis and Keycloak. CI starts all three as containers and runs the same commands on every push.",
  },
  sources: {
    isolation: pinned(repo, commit, "results/isolation_matrix.json"),
    tokens: pinned(repo, commit, "results/token_rejection_keycloak.json"),
    overhead: pinned(repo, commit, "results/overhead.json"),
    ci: ciRun(repo, "46091987569"),
    commit: commitSource(repo, commit),
  },
  chart: {
    kind: "bars",
    title: {
      en: "Cross-tenant attempts that got through",
      de: "Mandantenübergreifende Versuche, die durchkamen",
      tr: "Sızabilen kiracılar arası denemeler",
    },
    unit: { en: "attempts", de: "Versuche", tr: "deneme" },
    scale: "linear",
    data: [
      { name: "filter + RLS", value: 0, label: "0", source: "isolation" },
      { name: "RLS only", value: 0, label: "0", source: "isolation" },
      { name: "filter only", value: 108, label: "108", source: "isolation" },
      { name: "neither", value: 198, label: "198", source: "isolation" },
    ],
  },
  stack: [
    "Python",
    "FastAPI",
    "SQLAlchemy",
    "PostgreSQL",
    "Keycloak",
    "Redis",
    "OpenTelemetry",
    "Helm",
    "Argo CD",
  ],
};
