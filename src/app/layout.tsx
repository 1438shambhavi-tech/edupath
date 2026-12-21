import type { Metadata } from "next";
import { CompareProvider } from "@/components/compare-provider";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { getCurrentSession } from "@/lib/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default:
      "EduPath Bengaluru | Engineering College Admission Platform",
    template: "%s | EduPath Bengaluru",
  },
  description:
    "Discover top engineering colleges in Bengaluru, compare B.E./B.Tech courses and indicative annual fees, and submit transparent admission enquiries across India.",
  keywords: [
    "Bengaluru engineering colleges",
    "Bengaluru engineering admissions",
    "Direct engineering admission Bangalore",
    "VTU colleges Bengaluru",
    "BTech admission after 2nd PUC",
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getCurrentSession();

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#fafafa] text-[#18181b]">
        <CompareProvider>
          <Navbar
            sessionUser={
              session
                ? { fullName: session.profile.full_name, role: session.role }
                : null
            }
          />
          <main className="flex-1">{children}</main>
          <Footer />
          <WhatsAppButton />
        </CompareProvider>
      </body>
    </html>
  );
}
