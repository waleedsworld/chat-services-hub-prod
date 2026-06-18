import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Home, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="text-center max-w-md">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-whatsapp-light/10">
          <Compass className="h-8 w-8 text-whatsapp-light" aria-hidden="true" />
        </div>
        <h1 className="text-6xl font-bold tracking-tight text-foreground">404</h1>
        <p className="mt-4 text-xl text-muted-foreground">
          We couldn&apos;t find the page you were looking for.
        </p>
        <p className="mt-1 text-sm text-muted-foreground/80 break-all">
          {location.pathname}
        </p>
        <Button asChild className="mt-8 bg-whatsapp-light hover:bg-whatsapp-dark text-white">
          <Link to="/">
            <Home className="mr-2 h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>
        </Button>
      </div>
    </main>
  );
};

export default NotFound;
