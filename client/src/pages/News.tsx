import { Layout } from "@/components/Layout";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { format } from "date-fns";
import { Loader2, Calendar, Newspaper } from "lucide-react";
import { motion } from "framer-motion";
import { News as NewsType } from "@shared/schema";

export default function News() {
  const { data: news, isLoading } = useQuery<NewsType[]>({
    queryKey: ["/api/news"]
  });

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-2">Новости финансов</h1>
        <p className="text-muted-foreground">Последние события из мира экономики и финансов.</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-8">
          {news?.map((item, idx) => (
            <Link key={item.id} href={`/news/${item.slug}`}>
              <motion.article
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="group cursor-pointer bg-card rounded-2xl overflow-hidden border shadow-sm hover:shadow-xl transition-all duration-300 h-full flex flex-col"
              >
                <div className="h-48 bg-muted relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                  <span className="absolute bottom-4 left-4 z-20 px-3 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full">
                    {item.category}
                  </span>
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                    <Calendar className="size-3" />
                    {item.createdAt && format(new Date(item.createdAt), "dd.MM.yyyy")}
                  </div>
                  <h2 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-muted-foreground line-clamp-3 mb-4 flex-1">
                    {item.summary}
                  </p>
                  <span className="text-sm font-semibold text-primary group-hover:underline">Читать новость →</span>
                </div>
              </motion.article>
            </Link>
          ))}
          {(!news || news.length === 0) && (
            <div className="col-span-2 text-center py-20 bg-muted/30 rounded-3xl border border-dashed">
              <Newspaper className="size-12 mx-auto mb-4 text-muted-foreground opacity-20" />
              <p className="text-muted-foreground">Новостей пока нет.</p>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
}
