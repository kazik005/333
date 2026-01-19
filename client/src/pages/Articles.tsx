import { Layout } from "@/components/Layout";
import { useArticles } from "@/hooks/use-articles";
import { Link } from "wouter";
import { format } from "date-fns";
import { Loader2, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { Article } from "@shared/schema";

export default function Articles() {
  const { data: articles, isLoading } = useArticles();

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-2 text-foreground">Финансовые статьи</h1>
        <p className="text-muted-foreground">Экспертная аналитика, руководства и обновления рынка.</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-8">
          {articles?.map((article: Article & { author?: { username: string } }, idx: number) => (
            <Link key={article.id} href={`/articles/${article.slug}`}>
              <motion.article
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="group cursor-pointer bg-card rounded-2xl overflow-hidden border shadow-sm hover:shadow-xl transition-all duration-300 h-full flex flex-col"
              >
                <div className="h-48 bg-muted relative overflow-hidden">
                  {article.imageUrl ? (
                    <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                  <span className="absolute bottom-4 left-4 z-20 px-3 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full">
                    {article.category}
                  </span>
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                    <Calendar className="size-3" />
                    {article.createdAt && format(new Date(article.createdAt), "dd.MM.yyyy")}
                    <span>•</span>
                    <span>Автор: {article.author?.username || "Редакция"}</span>
                  </div>
                  <h2 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">
                    {article.title}
                  </h2>
                  <p className="text-muted-foreground line-clamp-3 mb-4 flex-1">
                    {article.summary}
                  </p>
                  <span className="text-sm font-semibold text-primary group-hover:underline">Читать далее →</span>
                </div>
              </motion.article>
            </Link>
          ))}
        </div>
      )}
    </Layout>
  );
}
