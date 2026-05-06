import { Link } from "react-router-dom";
import {
  UserX,
  SmartphoneNfc,
  KeyRound,
  Megaphone,
  ClipboardList,
  Plug,
  Bot,
  BellRing,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const services = [
  {
    title: "Anonymous Messaging",
    description:
      "Send private WhatsApp messages without revealing your number. End-to-end and identity-free.",
    path: "/anonymous-message",
    icon: UserX,
  },
  {
    title: "E-WhatsApp SIM",
    description:
      "Spin up virtual WhatsApp numbers on demand — perfect for testing, travel and privacy.",
    path: "/e-whatsapp-sim",
    icon: SmartphoneNfc,
  },
  {
    title: "OTP Service",
    description:
      "Deliver one-time passwords over WhatsApp with sub-second latency and 99.9% delivery.",
    path: "/otp-service",
    icon: KeyRound,
  },
  {
    title: "Marketing & Leads",
    description:
      "Capture, segment and nurture leads with rich WhatsApp campaigns that actually convert.",
    path: "/marketing-leads",
    icon: Megaphone,
  },
  {
    title: "Bulk Surveys",
    description:
      "Run large-scale surveys and collect structured responses straight inside the chat.",
    path: "/bulk-surveys",
    icon: ClipboardList,
  },
  {
    title: "API Integration",
    description:
      "Drop WhatsApp into your stack with a clean REST API, webhooks and generous SDKs.",
    path: "/api-integration",
    icon: Plug,
  },
  {
    title: "Trading Bot",
    description:
      "Automate alerts, orders and portfolio pings through a conversational WhatsApp bot.",
    path: "/trading-bot",
    icon: Bot,
  },
  {
    title: "Alerts Service",
    description:
      "Push real-time, priority-aware notifications your users will never miss.",
    path: "/alerts-service",
    icon: BellRing,
  },
];

export default function ServicesSection() {
  return (
    <section id="services" className="py-20 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Everything WhatsApp, under one roof
          </h2>
          <p className="mt-4 text-lg text-foreground/70">
            Eight production-ready services, one consistent API. Pick a tile to
            dive in.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({ title, description, path, icon: Icon }) => (
            <Link key={path} to={path} className="group focus:outline-none">
              <Card className="h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-lg group-focus-visible:ring-2 group-focus-visible:ring-ring border-border/60">
                <CardHeader>
                  <div className="w-12 h-12 rounded-xl bg-whatsapp-light/10 flex items-center justify-center mb-2 transition-colors group-hover:bg-whatsapp-light/20">
                    <Icon className="h-6 w-6 text-whatsapp-light" />
                  </div>
                  <CardTitle className="text-lg">{title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-foreground/70">{description}</p>
                  <span className="mt-4 inline-flex items-center text-sm font-medium text-whatsapp-light">
                    Explore
                    <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
