// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, commitSource, pinned } from "../github.ts";
import type { Project } from "../types.ts";

const repo = "tenant-guard";
const commit = "8c9376b409071586599c1e4a0e743c86285977cb";

export const tenantGuard: Project = {
  slug: repo,
  area: "llm",
  commit,
  summary: {
    en: "Multi-tenancy and OIDC auth for FastAPI. With PostgreSQL row-level security, {0 of 252|isolation} cross-tenant attempts got through.",
    de: "Mandantentrennung und OIDC-Authentifizierung für FastAPI. Mit Row-Level Security in PostgreSQL kamen {0 von 252|isolation} mandantenübergreifenden Versuchen durch.",
  },
  question:
    "Can one tenant of a multi-tenant API read or change another tenant's data, even through an endpoint that forgets the tenant filter?",
  answer:
    "Not with row-level security underneath. I attacked my own API {252 times|isolation}, through the real endpoints and through deliberately buggy ones. With only the app's SQLAlchemy filter, {108|isolation} attempts got through, all of them through the buggy endpoints. With PostgreSQL row-level security, {none|isolation} did. Against a real Keycloak, {13 of 13|tokens} bad tokens were rejected, and the whole guard adds {0.61 ms|overhead} per request at p50.",
  measured: [
    "{3 tenants|isolation} with {3 roles|isolation} each. Every tenant attacks every other tenant's records: list, get, change, delete, and a chat request with a spoofed tenant header. The buggy endpoints run raw SQL or an ORM query that opts out of the filter.",
    "Four configurations: filter plus row-level security (shipped), row-level security only, filter only, and neither. Neither is the harness check: there, {72 of 72|isolation} reads must get through, and they do.",
    "The application connects as a PostgreSQL role that is not a superuser and cannot bypass row-level security. Each transaction sets the tenant with SET LOCAL.",
    "Bad tokens sent to a real Keycloak in CI: expired, wrong issuer, wrong audience, alg=none, a user without a tenant, a payload with the tenant switched, signed with an old key after rotation, and more.",
    "Overhead: the same endpoint with and without the guard, {3,000|overhead} requests each.",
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
    },
    unit: { en: "attempts", de: "Versuche" },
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
