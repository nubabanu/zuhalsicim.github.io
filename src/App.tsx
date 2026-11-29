import { Home } from "./pages/Home.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { ProjectPage } from "./pages/ProjectPage.tsx";
import type { Route } from "./routes.ts";

export function App({ route }: { route: Route }) {
  switch (route.page) {
    case "home":
      return <Home lang={route.lang} />;
    case "project":
      return <ProjectPage slug={route.slug} />;
    case "notFound":
      return <NotFound />;
  }
}
