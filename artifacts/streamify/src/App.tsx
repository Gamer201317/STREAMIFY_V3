import { Switch, Route, Router as WouterRouter } from "wouter";
import { LibraryProvider } from "@/contexts/LibraryContext";
import Home from "@/pages/Home";
import Player from "@/pages/Player";
import SeriesDetail from "@/pages/SeriesDetail";
import CollectionDetail from "@/pages/CollectionDetail";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/player" component={Player} />
      <Route path="/series/:id" component={SeriesDetail} />
      <Route path="/collection/:id" component={CollectionDetail} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <LibraryProvider>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Router />
      </WouterRouter>
    </LibraryProvider>
  );
}

export default App;
