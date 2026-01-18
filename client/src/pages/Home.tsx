import { Layout } from "@/components/Layout";
import { useOffers } from "@/hooks/use-offers";
import { useArticles } from "@/hooks/use-articles";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, Star, TrendingUp, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { data: offers } = useOffers();
  const { data: articles } = useArticles();

  const featuredOffers = offers?.filter(o => o.isPromoted).slice(0, 3) || [];
  const latestArticles = articles?.slice(0, 2) || [];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden mb-12 hero-gradient p-8 md:p-12 text-center md:text-left">
        <div className="max-w-2xl relative z-10">
          <motion.span 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block px-3 py-1 bg-white/50 backdrop-blur rounded-full text-xs font-semibold text-primary mb-4 border border-white/20"
          >
            Умные финансовые решения
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-display font-extrabold text-4xl md:text-6xl mb-6 leading-tight"
          >
            Найдите лучшие <br/>
            <span className="text-primary">финансовые решения</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground text-lg mb-8 max-w-lg"
          >
            Сравнивайте кредитные карты, кредиты и ипотеку. Читайте экспертную аналитику и присоединяйтесь к нашему сообществу.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start"
          >
            <Link href="/offers">
              <Button size="lg" className="rounded-xl px-8 shadow-lg shadow-primary/20 hover:shadow-primary/30">
                Посмотреть офферы
              </Button>
            </Link>
            <Link href="/articles">
              <Button size="lg" variant="outline" className="rounded-xl px-8 bg-white/50 border-white/40 hover:bg-white">
                Читать новости
              </Button>
            </Link>
          </motion.div>
        </div>
        
        {/* Abstract shapes/decoration */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3 pointer-events-none" />
      </section>

      {/* Featured Offers */}
      <section className="mb-12">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-2xl font-bold font-display">Популярные предложения</h2>
            <p className="text-muted-foreground">Лучшие ставки специально для вас</p>
          </div>
          <Link href="/offers">
            <Button variant="ghost" className="gap-2 text-primary hover:text-primary/80">
              Смотреть все <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {featuredOffers.map((offer, idx) => (
            <motion.div
              key={offer.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="group bg-card rounded-2xl p-6 border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-secondary rounded-xl text-primary">
                  {/* Category Icons */}
                  {offer.category === "Кредитные карты" && <Wallet className="size-6" />}
                  {offer.category === "Кредиты" && <TrendingUp className="size-6" />}
                  {offer.category === "Ипотека" && <ShieldCheck className="size-6" />}
                </div>
                {offer.isPromoted && (
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-bold rounded-lg flex items-center gap-1">
                    <Star className="size-3 fill-current" /> ТОП
                  </span>
                )}
              </div>
              <h3 className="font-bold text-lg mb-2 group-hover:text-primary transition-colors">{offer.title}</h3>
              <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{offer.description}</p>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <div className="text-xs text-muted-foreground">Ставка</div>
                  <div className="font-bold text-primary">{offer.interestRate}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Срок</div>
                  <div className="font-semibold">{offer.termRange}</div>
                </div>
              </div>

              <a href={offer.link} target="_blank" rel="noopener noreferrer">
                <Button className="w-full rounded-xl group-hover:bg-primary/90">Оформить сейчас</Button>
              </a>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Latest News */}
      <section>
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-2xl font-bold font-display">Последние статьи</h2>
            <p className="text-muted-foreground">Новости рынка и финансовые советы</p>
          </div>
          <Link href="/articles">
            <Button variant="ghost" className="gap-2 text-primary hover:text-primary/80">
              Перейти в блог <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {latestArticles.map((article, idx) => (
            <Link key={article.id} href={`/articles/${article.slug}`}>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + idx * 0.1 }}
                className="flex gap-4 p-4 bg-card rounded-2xl border hover:border-primary/50 transition-colors cursor-pointer group"
              >
                <div className="w-24 h-24 bg-muted rounded-xl flex-shrink-0 overflow-hidden">
                  {/* Placeholder for images */}
                  <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-muted-foreground">
                    <BookOpen className="size-8 opacity-20" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-primary mb-1">{article.category}</div>
                  <h3 className="font-bold text-lg mb-2 truncate group-hover:text-primary transition-colors">{article.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">{article.summary}</p>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </section>
    </Layout>
  );
}
