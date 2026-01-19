import { Layout } from "@/components/Layout";
import { useOffers } from "@/hooks/use-offers";
import { useArticles } from "@/hooks/use-articles";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, Star, TrendingUp, ShieldCheck, Wallet, BookOpen, CreditCard, Zap, CheckCircle2, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function Home() {
  const { data: offers } = useOffers();
  const { data: articles } = useArticles();

  const promotedOffers = offers?.filter(o => o.isPromoted).slice(0, 4);
  const recentArticles = articles?.slice(0, 3);

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden -mx-4 px-4 sm:-mx-8 sm:px-8 mb-20 bg-gradient-to-br from-primary via-blue-600 to-indigo-700 text-white rounded-b-[3rem]">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-white rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-400 rounded-full blur-[120px]" />
        </div>
        
        <div className="relative max-w-5xl mx-auto text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-md rounded-full text-sm font-semibold border border-white/20"
          >
            <Sparkles className="size-4" />
            <span>Ваш надежный финансовый гид</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-display font-bold leading-[1.1]"
          >
            Управляйте своими <br />
            <span className="text-blue-200">финансами</span> уверенно
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl md:text-2xl text-blue-50 max-w-2xl mx-auto"
          >
            Сравнивайте лучшие предложения банков, читайте экспертную аналитику и принимайте взвешенные решения.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <Link href="/offers">
              <Button size="lg" className="bg-white text-primary hover:bg-blue-50 text-lg h-14 px-8 rounded-2xl shadow-xl hover-elevate group">
                Подобрать карту
                <ArrowRight className="ml-2 size-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/calculator">
              <Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10 text-lg h-14 px-8 rounded-2xl backdrop-blur-sm">
                Кредитный калькулятор
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Trust Badges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-24 max-w-5xl mx-auto">
        {[
          { icon: ShieldCheck, label: "Безопасно", desc: "Защита данных" },
          { icon: CheckCircle2, label: "Актуально", desc: "Данные за 2026" },
          { icon: Zap, label: "Быстро", desc: "Одобрение онлайн" },
          { icon: Star, label: "Надежно", desc: "Лучшие банки" },
        ].map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 + i * 0.1 }}
            className="flex flex-col items-center p-4 bg-muted/50 rounded-2xl border border-border/50 text-center"
          >
            <item.icon className="size-8 text-primary mb-2" />
            <div className="font-bold">{item.label}</div>
            <div className="text-xs text-muted-foreground">{item.desc}</div>
          </motion.div>
        ))}
      </div>

      {/* Best Offers Section (Banki.ru style) */}
      <section className="mb-24">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-display font-bold">Лучшие предложения</h2>
            <p className="text-muted-foreground">Рекомендации наших экспертов</p>
          </div>
          <Link href="/offers">
            <Button variant="ghost" className="group">
              Все предложения <ArrowRight className="ml-2 size-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {promotedOffers?.map((offer, i) => (
            <motion.div
              key={offer.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
            >
              <Link href="/offers">
                <Card className="h-full hover-elevate cursor-pointer border-primary/20 bg-gradient-to-b from-primary/5 to-transparent">
                  <CardHeader>
                    <div className="size-12 bg-white rounded-xl shadow-sm flex items-center justify-center mb-4 border overflow-hidden">
                      {offer.imageUrl ? (
                        <img src={offer.imageUrl} alt={offer.title} className="w-full h-full object-cover" />
                      ) : (
                        <CreditCard className="size-6 text-primary" />
                      )}
                    </div>
                    <CardTitle className="text-lg">{offer.title}</CardTitle>
                    <CardDescription className="line-clamp-2">{offer.category}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-primary mb-4">{offer.interestRate || "от 0%"}</div>
                    <div className="space-y-2 text-sm text-muted-foreground border-t pt-4">
                      <div className="flex justify-between">
                        <span>Сумма</span>
                        <span className="text-foreground font-semibold">{offer.amountRange || "—"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Срок</span>
                        <span className="text-foreground font-semibold">{offer.termRange || "—"}</span>
                      </div>
                    </div>
                    <Button className="w-full mt-6 bg-primary hover:bg-primary/90 rounded-xl">Подробнее</Button>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Experts Articles Section */}
      <section className="mb-24 py-16 bg-muted/30 -mx-4 px-4 sm:-mx-8 sm:px-8 rounded-[3rem]">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl font-display font-bold">Финансовое просвещение</h2>
              <p className="text-muted-foreground">Полезные статьи и советы от редакции</p>
            </div>
            <Link href="/articles">
              <Button variant="outline" className="rounded-xl">Все статьи</Button>
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {recentArticles?.map((article, i) => (
              <motion.div
                key={article.id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Link href={`/articles/${article.slug}`}>
                  <div className="group cursor-pointer space-y-4">
                    <div className="aspect-[16/10] bg-muted rounded-2xl overflow-hidden border">
                      {article.imageUrl ? (
                        <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-blue-500/20 to-indigo-500/20" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold group-hover:text-primary transition-colors line-clamp-2">{article.title}</h3>
                      <p className="text-muted-foreground text-sm mt-2 line-clamp-2">{article.summary}</p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="mb-20">
        <Card className="bg-primary text-white border-none p-8 md:p-12 rounded-[2.5rem] overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-1/3 h-full bg-white/5 skew-x-[-20deg] translate-x-1/2 group-hover:translate-x-[45%] transition-transform duration-1000" />
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 justify-between">
            <div className="space-y-4 text-center md:text-left">
              <h2 className="text-3xl md:text-4xl font-display font-bold">Нужна помощь в выборе?</h2>
              <p className="text-xl text-blue-100 max-w-xl">
                Наши специалисты проанализируют вашу ситуацию и подберут наиболее выгодное предложение.
              </p>
            </div>
            <Button size="lg" className="bg-white text-primary hover:bg-blue-50 h-14 px-8 text-lg rounded-2xl shadow-xl hover-elevate">
              Связаться с нами
            </Button>
          </div>
        </Card>
      </section>
    </Layout>
  );
}
