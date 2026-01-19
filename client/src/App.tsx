import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Offers from "@/pages/Offers";
import Articles from "@/pages/Articles";
import ArticleDetail from "@/pages/ArticleDetail";
import Forum from "@/pages/Forum";
import ForumTopic from "@/pages/ForumTopic";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Admin from "@/pages/Admin";
import { CreditCalculator } from "@/components/CreditCalculator";
import { Layout } from "@/components/Layout";

function CalculatorPage() {
  return (
    <Layout>
      <div className="max-w-2xl mx-auto py-12">
        <CreditCalculator />
      </div>
    </Layout>
  );
}

import BusinessIdeas from "@/pages/BusinessIdeas";
import BusinessIdeaDetail from "@/pages/BusinessIdeaDetail";
import News from "@/pages/News";
import NewsDetail from "@/pages/NewsDetail";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/offers" component={Offers} />
      <Route path="/articles" component={Articles} />
      <Route path="/articles/:slug" component={ArticleDetail} />
      <Route path="/news" component={News} />
      <Route path="/news/:slug" component={NewsDetail} />
      <Route path="/business-ideas" component={BusinessIdeas} />
      <Route path="/business-ideas/:slug" component={BusinessIdeaDetail} />
      <Route path="/forum" component={Forum} />
      <Route path="/forum/:categoryId" component={ForumTopic} />
      <Route path="/forum/topic/:topicId" component={ForumTopic} />
      <Route path="/calculator" component={CalculatorPage} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/admin" component={Admin} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
