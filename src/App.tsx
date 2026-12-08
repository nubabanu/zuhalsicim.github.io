// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { AliasPage } from "./pages/AliasPage.tsx";
import { Home } from "./pages/Home.tsx";
import { NotePage } from "./pages/NotePage.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { ProjectPage } from "./pages/ProjectPage.tsx";
import type { Route } from "./routes.ts";

export function App({ route }: { route: Route }) {
  switch (route.page) {
    case "home":
      return <Home lang={route.lang} />;
    case "project":
      return <ProjectPage slug={route.slug} lang={route.lang} />;
    case "note":
      return <NotePage slug={route.slug} lang={route.lang} />;
    case "alias":
      return <AliasPage slug={route.slug} />;
    case "notFound":
      return <NotFound />;
  }
}
