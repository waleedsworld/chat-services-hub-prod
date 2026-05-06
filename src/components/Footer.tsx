import { Link } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import { services } from "./ServicesSection";

export default function Footer() {
  return (
    <footer className="border-t bg-background/60 blur-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-6 w-6 text-whatsapp-light" />
              <span className="text-xl font-bold bg-gradient-to-r from-whatsapp-light to-whatsapp-dark bg-clip-text text-transparent">
                Chat Services Hub
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm text-foreground/70">
              Every WhatsApp business workflow in one place — messaging, OTP,
              surveys, alerts, leads and a live API playground.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Services</h3>
            <ul className="space-y-2">
              {services.slice(0, 4).map((s) => (
                <li key={s.path}>
                  <Link
                    to={s.path}
                    className="text-sm text-foreground/70 hover:text-foreground transition-colors"
                  >
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">More</h3>
            <ul className="space-y-2">
              {services.slice(4).map((s) => (
                <li key={s.path}>
                  <Link
                    to={s.path}
                    className="text-sm text-foreground/70 hover:text-foreground transition-colors"
                  >
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-foreground/60">
            © {new Date().getFullYear()} Chat Services Hub. Built by Waleed Ajmal.
          </p>
          <div className="flex items-center gap-6 text-sm text-foreground/60">
            <Link to="/api-integration" className="hover:text-foreground">
              API Docs
            </Link>
            <Link to="/api-testing" className="hover:text-foreground">
              API Playground
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
