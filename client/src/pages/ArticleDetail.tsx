import { Layout } from "@/components/Layout";
import { useArticle } from "@/hooks/use-articles";
import { useRoute } from "wouter";
import { format } from "date-fns";
import { Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ArticleDetail() {
  const [, params] = useRoute("/articles/:slug");
  const { data: article, isLoading } = useArticle(params?.slug || "");

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center py-20">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!article) {
    return (
      <Layout>
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold mb-2">Статья не найдена</h2>
          <Button onClick={() => window.history.back()}>Назад</Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <Button variant="ghost" onClick={() => window.history.back()} className="mb-6 gap-2">
          <ArrowLeft className="size-4" /> Назад
        </Button>

        <article className="bg-card rounded-3xl overflow-hidden shadow-sm border">
          {article.imageUrl && (
            <div className="w-full h-[400px] overflow-hidden">
              <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover" />
            </div>
          )}
          <div className="p-8 md:p-12">
            <header className="mb-8 border-b pb-8">
              <div className="flex gap-2 mb-4">
                <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full">
                  {article.category}
                </span>
              </div>
              <h1 className="text-3xl md:text-5xl font-display font-bold mb-6 leading-tight">
                {article.title}
              </h1>
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <div className="size-8 bg-secondary rounded-full flex items-center justify-center font-bold">
                    {article.author?.username?.[0]?.toUpperCase()}
                  </div>
                  <span>{article.author?.username}</span>
                </div>
                <time>{article.createdAt && format(new Date(article.createdAt), "d MMMM yyyy")}</time>
              </div>
            </header>

            <div 
              className="prose prose-lg dark:prose-invert max-w-none prose-headings:font-display prose-a:text-primary hover:prose-a:underline"
              dangerouslySetInnerHTML={{ __html: article.content }} 
            />
          </div>
        </article>
      </div>
    </Layout>
  );
}
