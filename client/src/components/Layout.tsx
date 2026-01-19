import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, User, LogOut, Settings, LayoutDashboard, Wallet, BookOpen, MessageSquare, Calculator, Newspaper, Lightbulb } from "lucide-react";
import { CreditCalculator } from "./CreditCalculator";
import { CurrencyWidget } from "./CurrencyWidget";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { label: "Главная", href: "/", icon: LayoutDashboard },
    { label: "Офферы", href: "/offers", icon: Wallet },
    { label: "Статьи", href: "/articles", icon: BookOpen },
    { label: "Новости", href: "/news", icon: Newspaper },
    { label: "Идеи для бизнеса", href: "/business-ideas", icon: Lightbulb },
    { label: "Форум", href: "/forum", icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <div className="size-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold font-display text-xl">
                M
              </div>
              <span className="font-display font-bold text-xl tracking-tight">M-etod</span>
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <span className={`text-sm font-medium transition-colors hover:text-primary ${
                    location === item.href ? "text-primary" : "text-muted-foreground"
                  } cursor-pointer`}>
                    {item.label}
                  </span>
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-2">
                    <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <User className="size-4" />
                    </div>
                    <span className="hidden sm:inline-block font-medium">{user.username}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {user.role === 'admin' && (
                    <Link href="/admin">
                      <DropdownMenuItem className="cursor-pointer">
                        <Settings className="mr-2 size-4" />
                        Панель управления
                      </DropdownMenuItem>
                    </Link>
                  )}
                  <DropdownMenuItem onClick={() => logout.mutate()} className="text-destructive cursor-pointer">
                    <LogOut className="mr-2 size-4" />
                    Выйти
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm">Войти</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Начать</Button>
                </Link>
              </div>
            )}

            {/* Mobile Menu */}
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <div className="flex flex-col gap-4 mt-8">
                  {navItems.map((item) => (
                    <Link key={item.href} href={item.href} onClick={() => setIsMobileMenuOpen(false)}>
                      <span className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                        location === item.href ? "bg-primary/10 text-primary" : "hover:bg-muted"
                      }`}>
                        <item.icon className="size-5" />
                        {item.label}
                      </span>
                    </Link>
                  ))}
                  
                  <div className="border-t my-4" />
                  
                  <Link href="/calculator" onClick={() => setIsMobileMenuOpen(false)}>
                    <span className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium hover:bg-muted">
                      <Calculator className="size-5" />
                      Калькулятор
                    </span>
                  </Link>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="container mx-auto px-4 py-8 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Content */}
          <main className="lg:col-span-8 xl:col-span-9 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={location}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* Sidebar */}
          <aside className="hidden lg:flex flex-col gap-6 lg:col-span-4 xl:col-span-3">
            <CurrencyWidget />
            <div className="bg-card rounded-2xl p-6 shadow-sm border sticky top-24">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  <Calculator className="size-5" />
                </div>
                <h3 className="font-display font-semibold text-lg">Кредитный калькулятор</h3>
              </div>
              <CreditCalculator compact />
            </div>
            
            <div className="bg-gradient-to-br from-primary to-violet-600 rounded-2xl p-6 text-white shadow-lg">
              <h3 className="font-display font-bold text-xl mb-2">Нужна помощь?</h3>
              <p className="text-white/80 text-sm mb-4">
                Наши эксперты помогут вам выбрать лучший финансовый продукт.
              </p>
              <Button variant="secondary" className="w-full text-primary font-semibold">
                Связаться с нами
              </Button>
            </div>
          </aside>
        </div>
      </div>

      <footer className="border-t py-12 bg-muted/30">
        <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
          <p>© 2024 Финансовый портал M-etod. Все права защищены.</p>
        </div>
      </footer>
    </div>
  );
}
