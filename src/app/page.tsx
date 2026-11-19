
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Shield, TrendingUp, Zap, ArrowRight, LayoutDashboard, Target, Bot } from 'lucide-react';
import { Logo } from '@/components/icons/logo';
import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';

const FeatureCard = ({
  icon: Icon,
  title,
  description,
  iconBg,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  iconBg: string;
}) => (
  <div className="relative p-px rounded-2xl">
    <div className="absolute inset-0 bg-gradient-to-r from-primary/50 to-accent/50 rounded-2xl opacity-20 blur-lg" />
    <div className="relative bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl h-full p-6 text-center flex flex-col items-center">
        <div className={cn("flex h-16 w-16 items-center justify-center rounded-2xl text-primary-foreground mb-4", iconBg)}>
            <Icon className="h-8 w-8" />
        </div>
        <h3 className="text-xl font-bold text-gray-100 mb-2">{title}</h3>
        <p className="text-gray-300 flex-1">{description}</p>
    </div>
  </div>
);


export default function LandingPage() {
  return (
    <div
      className="relative flex min-h-screen flex-col text-gray-100 overflow-x-hidden animate-gradient-move"
      style={{
        background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e, #4a00e0, #8e2de2, #000000)',
        backgroundSize: '400% 400%',
      }}
    >
      <header className="sticky top-0 z-50 bg-transparent backdrop-blur-md bg-black/20">
        <div className="container mx-auto flex h-20 items-center justify-between px-4 md:px-6">
          <Link href="/">
            <Logo />
          </Link>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild className="hover:bg-white/10 hover:text-white rounded-full">
              <Link href="/signin">Sign In</Link>
            </Button>
            <Button asChild className="bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 transition-opacity rounded-full">
              <Link href="/signup">Get Started Free</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 z-10">
        <section className="container mx-auto px-4 py-24 text-center md:px-6 md:py-40">
           <div className="mb-4 inline-flex items-center justify-center rounded-full bg-primary/10 px-4 py-1 text-sm font-medium text-primary border border-primary/30">
            <span className="relative flex h-3 w-3 mr-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            Free Forever. No Hidden Fees.
          </div>
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl md:text-7xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
            Financial Clarity for Modern Life.
          </h1>
          <p className="mx-auto mt-6 max-w-3xl text-lg text-gray-300">
            NeuvoPay is the all-in-one solution for tracking income, managing expenses, and achieving your savings goals with AI-powered insights. Take control of your money today.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Button size="lg" asChild className="bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 transition-opacity rounded-full text-lg px-8 py-6 shadow-lg shadow-primary/30">
              <Link href="/signup">Create Your Free Account <ArrowRight className="ml-2 h-5 w-5" /></Link>
            </Button>
          </div>
        </section>

        <section className="container mx-auto px-4 pb-20 md:px-6 md:pb-24">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Why Choose NeuvoPay?</h2>
            <p className="mt-3 text-lg text-gray-400">Powered by Rubaiyat IT Solution</p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
             <FeatureCard
                icon={Zap}
                title="Effortless Tracking"
                description="Log income and expenses in seconds. See where your money goes with intuitive charts."
                iconBg="bg-gradient-to-br from-blue-400 to-blue-600"
              />
              <FeatureCard
                icon={Bot}
                title="AI-Powered Budgets"
                description="Let our smart AI analyze your habits and create a personalized budget just for you."
                 iconBg="bg-gradient-to-tr from-purple-400 to-purple-600"
              />
              <FeatureCard
                icon={Target}
                title="Goal-Oriented Savings"
                description="Set savings goals and track your progress visually. Achieve your dreams faster."
                 iconBg="bg-gradient-to-bl from-teal-400 to-teal-600"
              />
              <FeatureCard
                icon={Shield}
                title="Secure & Private"
                description="Your financial data is encrypted and secure. We value your privacy above all."
                 iconBg="bg-gradient-to-tl from-pink-400 to-pink-600"
              />
          </div>
        </section>

        <section className="bg-black/20 backdrop-blur-sm py-20 md:py-24">
            <div className="container mx-auto px-4 md:px-6">
                 <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">One App to Rule Your Finances</h2>
                    <p className="mt-3 text-lg text-gray-400">NeuvoPay brings all your financial tools into one place.</p>
                </div>
                
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    <div className="relative">
                       <div className="absolute -inset-2 bg-gradient-to-r from-primary to-accent rounded-xl opacity-30 blur-2xl"></div>
                       <Image 
                         src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=815&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                         alt="NeuvoPay Dashboard" 
                         width={1200}
                         height={800}
                         className="relative rounded-xl shadow-2xl shadow-primary/20 border-2 border-primary/30"
                         data-ai-hint="dashboard analytics"
                        />
                    </div>
                    <div className="space-y-8">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full text-primary-foreground"><LayoutDashboard className="h-6 w-6"/></div>
                            <div>
                                <h3 className="text-xl font-bold">All-in-One Dashboard</h3>
                                <p className="text-gray-400 mt-1">Get a bird's eye view of your income, expenses, savings, and loans. Make informed decisions with our comprehensive financial summary.</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-4">
                             <div className="p-3 bg-gradient-to-r from-green-400 to-blue-500 rounded-full text-primary-foreground"><TrendingUp className="h-6 w-6"/></div>
                            <div>
                                <h3 className="text-xl font-bold">Detailed Transactions</h3>
                                <p className="text-gray-400 mt-1">Easily track every dollar. Categorize your income and expenses to understand your spending habits and find opportunities to save.</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-4">
                             <div className="p-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full text-primary-foreground"><CheckCircle className="h-6 w-6"/></div>
                            <div>
                                <h3 className="text-xl font-bold">Achieve Your Goals</h3>
                                <p className="text-gray-400 mt-1">From a dream vacation to a down payment, set savings goals and stay motivated by visualizing your progress every step of the way.</p>
                            </div>
                        </div>
                         <div className="flex items-start gap-4">
                             <div className="p-3 bg-gradient-to-r from-pink-500 to-red-500 rounded-full text-primary-foreground"><Bot className="h-6 w-6"/></div>
                            <div>
                                <h3 className="text-xl font-bold">Smart AI Planner</h3>
                                <p className="text-gray-400 mt-1">Leverage the power of AI to get personalized budget recommendations and actionable insights to improve your financial health.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

      </main>

      <footer className="border-t border-white/10 z-10 bg-black/30 backdrop-blur-sm">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 py-8 md:flex-row md:px-6">
          <p className="text-sm text-gray-400">&copy; {new Date().getFullYear()} NeuvoPay by Rubaiyat IT Solution. All rights reserved.</p>
          <div className="flex gap-4">
             <Link href="#" className="text-sm text-gray-400 hover:text-white hover:underline">Privacy Policy</Link>
             <Link href="#" className="text-sm text-gray-400 hover:text-white hover:underline">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
