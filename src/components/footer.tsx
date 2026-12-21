import Link from "next/link";
import { GraduationCap, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#27272a] bg-[#18181b] text-[#d4d4d8]">
      <div className="mx-auto w-full max-w-7xl px-6 py-14 sm:px-8 lg:px-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#be123c] text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <span className="font-display block text-lg font-bold text-[#fafafa]">
                  Priority Acadamy
                </span>
                <span className="block text-[11px] text-[#a1a1aa]">
                  Engineering Admissions Guidance
                </span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-[#a1a1aa]">
              Practical, clear guidance for 2nd PUC and Class 12 students across
              India exploring B.E./B.Tech engineering admissions in Bengaluru.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#f4f4f5] transition hover:bg-[#be123c] hover:border-[#be123c] hover:text-white"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#f4f4f5] transition hover:bg-[#be123c] hover:border-[#be123c] hover:text-white"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
                </svg>
              </a>
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#f4f4f5] transition hover:bg-[#be123c] hover:border-[#be123c] hover:text-white"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 5c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z" />
                </svg>
              </a>
              <a
                href="https://www.facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#f4f4f5] transition hover:bg-[#be123c] hover:border-[#be123c] hover:text-white"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Admissions Pathways */}
          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-[#fafafa]">
              Admissions &amp; Tools
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/colleges" className="hover:text-[#fda4af] transition-colors">
                  Bengaluru College Directory
                </Link>
              </li>
              <li>
                <Link href="/admissions" className="hover:text-[#fda4af] transition-colors">
                  Engineering Admissions
                </Link>
              </li>
              <li>
                <Link href="/courses" className="hover:text-[#fda4af] transition-colors">
                  Engineering Branches
                </Link>
              </li>
              <li>
                <Link href="/fees" className="hover:text-[#fda4af] transition-colors">
                  Fee Structure Explorer
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-[#fda4af] transition-colors">
                  Compare Colleges
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Legal */}
          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-[#fafafa]">
              Information &amp; Policies
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="hover:text-[#fda4af] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#fda4af] transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  href="/admissions#enquiry-form"
                  className="hover:text-[#fda4af] transition-colors"
                >
                  Admission Enquiry
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-[#fda4af] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#fda4af] transition-colors">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-[#fda4af] transition-colors">
                  Disclaimer
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Desk */}
          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-[#fafafa]">
              Counselling Helpdesk
            </h4>
            <ul className="space-y-3 text-sm text-[#a1a1aa]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#fb7185]" />
                <span>
                  2nd Floor, Indiranagar / MG Road Counselling Hub, Bengaluru,
                  Karnataka 560038
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#fb7185]" />
                <span>+91-80-4120-1100 (Mon–Sat, 9:30 AM – 6:30 PM)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#fb7185]" />
                <span>admissions@priorityacadamybengaluru.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-[#71717a] sm:text-left">
          <p>
            © {new Date().getFullYear()} Priority Acadamy. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
