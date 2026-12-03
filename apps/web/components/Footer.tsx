import Link from "next/link";
import { Compass, HeartHandshake, Lock, MapPin, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-pine text-ivory/85 border-t border-white/10 mt-24 relative z-10">
      <div className="max-w-content mx-auto px-6 lg:px-12 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          {/* Col 1: Brand & Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-sm bg-forest text-ivory flex items-center justify-center shadow-subtle">
                <Compass className="w-5 h-5 text-ivory" />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-xl font-normal tracking-tight text-white">
                  Trekking Adventure Nepal
                </span>
                <span className="text-xs uppercase tracking-wider text-ivory/60 font-sans font-medium">
                  Pokhara • Gandaki Province
                </span>
              </div>
            </div>
            <p className="text-sm text-ivory/75 leading-relaxed font-sans">
              Locally owned and Sherpa-guided mountain agency based in Lakeside Pokhara. Dedicated to ethical employment, certified guide leadership, and respectful Himalayan exploration since 2012.
            </p>
            <div className="flex items-center gap-2 text-xs text-ivory/70 pt-1 font-sans">
              <MapPin className="w-4 h-4 text-terracotta shrink-0" />
              <span>Lakeside-6, Baidam Road, Pokhara, Nepal</span>
            </div>
          </div>

          {/* Col 2: Premier Expeditions */}
          <div>
            <h3 className="font-sans text-xs font-bold text-ivory/90 mb-4 tracking-wider uppercase">
              Premier Expeditions
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/70 font-sans">
              <li>
                <Link href="/routes/annapurna-base-camp" className="hover:text-terracotta transition-colors">
                  Annapurna Base Camp (ABC)
                </Link>
              </li>
              <li>
                <Link href="/routes/annapurna-circuit" className="hover:text-terracotta transition-colors">
                  Annapurna Circuit & Thorong La
                </Link>
              </li>
              <li>
                <Link href="/routes/mardi-himal" className="hover:text-terracotta transition-colors">
                  Mardi Himal Ridge
                </Link>
              </li>
              <li>
                <Link href="/routes/khopra-danda" className="hover:text-terracotta transition-colors">
                  Khopra Danda & Khayer Lake
                </Link>
              </li>
              <li>
                <Link href="/routes/mohare-danda" className="hover:text-terracotta transition-colors">
                  Mohare Danda Community Trek
                </Link>
              </li>
              <li>
                <Link href="/routes/ghorepani-poon-hill" className="hover:text-terracotta transition-colors">
                  Ghorepani Poon Hill Sunrise
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Practical & Planning */}
          <div>
            <h3 className="font-sans text-xs font-bold text-ivory/90 mb-4 tracking-wider uppercase">
              Practical & Planning
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/70 font-sans">
              <li>
                <Link href="/permits" className="hover:text-terracotta transition-colors">
                  Permits Guide (ACAP & e-TIMS)
                </Link>
              </li>
              <li>
                <Link href="/permits#transport" className="hover:text-terracotta transition-colors">
                  Trailhead Transport Options
                </Link>
              </li>
              <li>
                <Link href="/inquire" className="hover:text-terracotta transition-colors">
                  Custom Itinerary Inquiry
                </Link>
              </li>
              <li className="pt-2 border-t border-white/10">
                <Link
                  href="/admin/login"
                  className="inline-flex items-center gap-1.5 text-xs text-ivory/60 hover:text-ivory transition-colors"
                  title="Agency Staff & Mountain Desk Portal"
                >
                  <Lock className="w-3.5 h-3.5 text-terracotta" />
                  <span>Staff Portal</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Ethical Standards */}
          <div className="space-y-4">
            <h3 className="font-sans text-xs font-bold text-ivory/90 tracking-wider uppercase">
              Our Ethical Charter
            </h3>
            <div className="space-y-3.5 text-xs text-ivory/75 font-sans">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  All guides are certified by the Nepal Tourism Board and hold wilderness first-aid credentials.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <HeartHandshake className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  IPPG fair porter wages, high-altitude gear allowances, and full medical insurance included on every trek.
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-ivory/60 gap-4 font-sans">
          <p>© {new Date().getFullYear()} Trekking Adventure Nepal. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/admin/login" className="hover:text-ivory transition-colors">
              Staff Portal
            </Link>
            <p className="italic font-sans text-ivory/70">
              &ldquo;Take only memories, leave only footprints.&rdquo;
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
