import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import { SideDrawer } from "@/components/SideDrawer";
import ServicesSection from "@/components/ServicesSection";
import Footer from "@/components/Footer";

export default function Index() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <SideDrawer />
      <main className="flex-1">
        <Hero />
        <ServicesSection />
      </main>
      <Footer />
    </div>
  );
}
