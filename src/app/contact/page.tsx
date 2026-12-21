import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/enquiry-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getBranches, getCollegesRaw } from "@/lib/data/repository";
import { getWhatsAppUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact Us & Admission Helpdesk",
  description:
    "Reach Priority Acadamy admission counsellors via enquiry form, phone, email, or WhatsApp for engineering admission guidance.",
};

export default async function ContactPage() {
  const [colleges, branches] = await Promise.all([
    getCollegesRaw(),
    getBranches(),
  ]);

  const waUrl = getWhatsAppUrl(
    "Hello Priority Acadamy, I would like to speak with an engineering admission counsellor."
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-10 sm:px-8 lg:px-12 space-y-10">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#18181b] sm:text-4xl">
          Contact Priority Acadamy
        </h1>
        <p className="max-w-2xl text-sm text-stone-600 sm:text-base">
          Have questions about 12th PCM eligibility, hostel availability, or
          annual fee structures? Reach our team below.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="space-y-4 lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
          <Card>
            <CardContent className="p-6 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#be123c]" />
                <div>
                  <p className="font-bold text-[#18181b]">Bengaluru Office</p>
                  <p className="text-stone-600">
                    2nd Floor, Indiranagar / MG Road Counselling Hub, Bengaluru,
                    Karnataka 560038
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#be123c]" />
                <div>
                  <p className="font-bold text-[#18181b]">Phone Support</p>
                  <p className="text-stone-600">+91-80-4120-1100</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#be123c]" />
                <div>
                  <p className="font-bold text-[#18181b]">Email</p>
                  <p className="text-stone-600">
                    admissions@priorityacadamybengaluru.in
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#be123c]" />
                <div>
                  <p className="font-bold text-[#18181b]">Counselling Hours</p>
                  <p className="text-stone-600">
                    Monday – Saturday, 9:30 AM to 6:30 PM IST
                  </p>
                </div>
              </div>
              <Button asChild variant="success" className="w-full">
                <a href={waUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-8">
          <EnquiryForm
            colleges={colleges}
            branches={branches}
            defaultAdmissionType="Management Quota"
            heading="Send a Counselling or Admission Enquiry"
            showPassoutYear
          />
        </div>
      </div>
    </div>
  );
}
