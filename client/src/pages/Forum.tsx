import { Layout } from "@/components/Layout";
import { useForumCategories } from "@/hooks/use-forum";
import { Link } from "wouter";
import { MessageSquare, ChevronRight, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function Forum() {
  const { data: categories, isLoading } = useForumCategories();

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-2">Форум сообщества</h1>
        <p className="text-muted-foreground">Обсуждайте стратегии, задавайте вопросы и помогайте другим.</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-4">
          {categories?.map((category, idx) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Link href={`/forum/${category.id}`}>
                <div className="bg-card hover:bg-muted/30 p-6 rounded-2xl border cursor-pointer transition-colors flex items-center justify-between group">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-primary/10 text-primary rounded-xl">
                      <MessageSquare className="size-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold group-hover:text-primary transition-colors">
                        {category.name}
                      </h3>
                      <p className="text-muted-foreground">{category.description}</p>
                    </div>
                  </div>
                  <ChevronRight className="text-muted-foreground group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </Layout>
  );
}
