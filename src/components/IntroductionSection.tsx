import React from 'react';
import { 
  Sparkles, ShieldCheck, CheckCircle2, 
  ArrowRight, Compass 
} from 'lucide-react';
import { Category } from '../types';

interface IntroductionSectionProps {
  categories: Category[];
  onNavigateHome: () => void;
  onNavigateCategories: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const IntroductionSection: React.FC<IntroductionSectionProps> = ({
  categories,
  onNavigateHome,
  onNavigateCategories,
  onOpenAuth
}) => {
  return (
    <div className="bg-white text-slate-900 selection:bg-indigo-600 selection:text-white">
      {/* 1. Main Heading / Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-indigo-950 text-white py-24 px-6 lg:px-8">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="max-w-5xl mx-auto text-center space-y-8 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold tracking-wider uppercase">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Official Introduction & Overview
          </div>
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-tight">
            Welcome to MyDigitAsset
          </h1>
          <p className="text-xl sm:text-2xl font-semibold text-indigo-200 tracking-tight">
            Your Interests. Your News. Delivered.
          </p>
          <p className="text-base sm:text-lg text-slate-300 max-w-3xl mx-auto leading-relaxed">
            Imagine receiving only the news you are interested in, without spending hours searching different newspapers and websites. That&apos;s exactly what MyDigitAsset does.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              onClick={() => onOpenAuth('register')}
              className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-indigo-500/25 text-sm inline-flex items-center gap-2"
            >
              Get Started Free <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onNavigateCategories}
              className="px-8 py-4 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl transition-all border border-slate-700 text-sm inline-flex items-center gap-2"
            >
              Explore News Categories <Compass className="w-4 h-4 text-indigo-400" />
            </button>
          </div>
        </div>
      </section>

      {/* Free Trial Announcement Banner */}
      <section className="py-16 bg-gradient-to-r from-emerald-900 via-slate-900 to-indigo-950 text-white px-6 lg:px-8 border-y border-emerald-500/20">
        <div className="max-w-5xl mx-auto rounded-3xl bg-slate-900/90 border border-emerald-500/30 p-8 sm:p-12 shadow-2xl relative overflow-hidden space-y-8">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold tracking-wider uppercase">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                3 DAYS. ZERO COST. EXPERIENCE THE DIFFERENCE
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                ENJOY MYDIGITASSET FREE FOR 3 DAYS!
              </h2>
              <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                Explore our premium news and information services absolutely FREE for 3 calendar days.
              </p>
            </div>
            <div>
              <button
                onClick={() => onOpenAuth('register')}
                className="px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold rounded-xl transition-all shadow-lg hover:shadow-emerald-500/30 text-sm whitespace-nowrap inline-flex items-center gap-2"
              >
                START FREE TRIAL <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-800 relative z-10 text-xs sm:text-sm text-slate-300">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <span>No payment required to start your free trial.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <span>Access your selected news categories.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <span>Receive daily news updates directly on Telegram.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <span>Experience the service before deciding to subscribe.</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Introductory Video Section */}
      <section className="py-24 bg-slate-50 border-b border-slate-200/60 px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600">Promotional Overview</h2>
            <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              See How MyDigitAsset Works
            </h3>
            <p className="text-sm text-slate-600">
              Watch this short introduction to understand how we bring relevant news directly to you.
            </p>
          </div>
          <div className="aspect-video bg-slate-900 rounded-3xl overflow-hidden shadow-2xl relative border border-slate-800">
            <iframe
              src="https://www.youtube.com/embed/Emlk_T4MnB4"
              title="See How MyDigitAsset Works"
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      </section>

      {/* 3. What is MyDigitAsset? */}
      <section className="py-24 px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600">Core Overview</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              What is MyDigitAsset?
            </h3>
            <div className="space-y-4 text-slate-600 leading-relaxed text-base">
              <p className="font-medium text-slate-900">
                MyDigitAsset is a personalised digital news subscription service.
              </p>
              <p>
                We help you stay informed about the subjects that matter to you. Instead of searching through hundreds of websites or receiving news that is irrelevant to you, simply select the categories you are interested in.
              </p>
              <p>
                Our system uses artificial intelligence to help collect, organise and summarise relevant news in simple English. The news is then delivered directly to your selected Telegram channels.
              </p>
              <p className="p-4 rounded-xl bg-indigo-50/80 border border-indigo-100 text-indigo-950 font-semibold text-sm">
                It&apos;s simple: You choose the subjects. We organise the news. You receive it on Telegram.
              </p>
            </div>
          </div>
          <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-800 space-y-6">
            <h4 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-400" /> Key Pillars of Our Service
            </h4>
            <ul className="space-y-4 text-sm text-slate-300">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <span><strong>Zero News Overload:</strong> Only get stories matching your chosen categories.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <span><strong>AI-Powered Curation:</strong> Automated collection and clear, concise summaries.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <span><strong>Seamless Delivery:</strong> Delivered instantly to your Telegram channel or group.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4. How Does It Work? (4-Step Visual Explanation) */}
      <section className="py-24 bg-slate-50 border-y border-slate-200/60 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600">Workflow</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              How Does It Work?
            </h3>
            <p className="text-base text-slate-600">
              Four simple steps from selection to receiving high-signal news updates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4 relative">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 font-bold text-lg flex items-center justify-center">
                01
              </div>
              <h4 className="text-lg font-bold text-slate-900">Choose Your Interests</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Explore our available news categories and select the subjects you want to follow.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4 relative">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 font-bold text-lg flex items-center justify-center">
                02
              </div>
              <h4 className="text-lg font-bold text-slate-900">AI Organises the News</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Our system uses artificial intelligence to help collect relevant news, understand its subject and organise it into the correct category.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4 relative">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 font-bold text-lg flex items-center justify-center">
                03
              </div>
              <h4 className="text-lg font-bold text-slate-900">News is Prepared</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                News is presented in simple English with a headline, short explanation, publication date and original source link.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4 relative">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 font-bold text-lg flex items-center justify-center">
                04
              </div>
              <h4 className="text-lg font-bold text-slate-900">Receive on Telegram</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Your selected news is delivered directly to Telegram so you can conveniently stay updated.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. What Kind of News Can You Receive? */}
      <section className="py-24 px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600">Specialist Coverage</h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            What Kind of News Can You Receive?
          </h3>
          <p className="text-base text-slate-600">
            Tailored categories covering business, economy, industry sectors, and national developments.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.slice(0, 6).map((cat) => (
            <div key={cat.id} className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80 space-y-3">
              <h4 className="text-lg font-bold text-slate-900">{cat.title}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{cat.description}</p>
            </div>
          ))}
        </div>

        <div className="text-center pt-4">
          <button
            onClick={onNavigateCategories}
            className="px-8 py-3.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors inline-flex items-center gap-2 shadow-sm"
          >
            Explore All News Categories <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 6. Why Choose MyDigitAsset? */}
      <section className="py-24 bg-slate-900 text-white px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-400">Advantages</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Why Choose MyDigitAsset?
            </h3>
            <p className="text-base text-slate-300">
              Designed for professionals, investors, students, and busy learners.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-slate-800/80 rounded-2xl p-6 border border-slate-700 space-y-3">
              <h4 className="text-lg font-bold text-white">Relevant Information</h4>
              <p className="text-sm text-slate-300">Follow subjects that genuinely interest you without noise.</p>
            </div>
            <div className="bg-slate-800/80 rounded-2xl p-6 border border-slate-700 space-y-3">
              <h4 className="text-lg font-bold text-white">Save Time</h4>
              <p className="text-sm text-slate-300">No need to search through multiple news websites and newspapers.</p>
            </div>
            <div className="bg-slate-800/80 rounded-2xl p-6 border border-slate-700 space-y-3">
              <h4 className="text-lg font-bold text-white">AI-Assisted Organisation</h4>
              <p className="text-sm text-slate-300">Artificial intelligence helps organise news into relevant categories.</p>
            </div>
            <div className="bg-slate-800/80 rounded-2xl p-6 border border-slate-700 space-y-3">
              <h4 className="text-lg font-bold text-white">Simple English</h4>
              <p className="text-sm text-slate-300">Understand important developments without complicated language.</p>
            </div>
            <div className="bg-slate-800/80 rounded-2xl p-6 border border-slate-700 space-y-3">
              <h4 className="text-lg font-bold text-white">Direct Telegram Delivery</h4>
              <p className="text-sm text-slate-300">Receive your selected news directly through Telegram channels.</p>
            </div>
            <div className="bg-slate-800/80 rounded-2xl p-6 border border-slate-700 space-y-3">
              <h4 className="text-lg font-bold text-white">Flexible Subscriptions</h4>
              <p className="text-sm text-slate-300">Choose individual categories instead of paying for everything.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. How Does Subscription Work? */}
      <section className="py-24 px-6 lg:px-8 max-w-5xl mx-auto text-center space-y-8">
        <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600">Subscriptions & Pricing</h2>
        <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          How Does Subscription Work?
        </h3>
        <p className="text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          MyDigitAsset allows you to subscribe to individual news categories. You choose the categories you want, explore the available free-trial option and subscribe according to the pricing displayed on our website. You do not need to subscribe to every category.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <button
            onClick={onNavigateCategories}
            className="px-6 py-3 bg-slate-900 text-white text-xs font-semibold rounded-xl hover:bg-slate-800 transition-colors"
          >
            Explore Categories
          </button>
          <button
            onClick={() => onOpenAuth('register')}
            className="px-6 py-3 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-500 transition-colors shadow-sm"
          >
            Register Now
          </button>
          <button
            onClick={() => onOpenAuth('login')}
            className="px-6 py-3 bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-200 transition-colors"
          >
            Existing Customer? Login Here
          </button>
        </div>
      </section>

      {/* 8. Final Call to Action */}
      <section className="py-24 px-6 lg:px-8 max-w-5xl mx-auto text-center space-y-6">
        <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Ready to Stay Informed?
        </h3>
        <p className="text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
          Choose the subjects you care about and let MyDigitAsset help you stay updated.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <button
            onClick={() => onOpenAuth('register')}
            className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-colors text-xs shadow-md"
          >
            Get Started
          </button>
          <button
            onClick={onNavigateCategories}
            className="px-8 py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl transition-colors text-xs"
          >
            Explore News Categories
          </button>
        </div>
      </section>
    </div>
  );
};
