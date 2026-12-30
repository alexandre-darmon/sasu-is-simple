import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { ProductMark } from "@/components/Logo";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <main className="page flex min-h-screen flex-col justify-center">
      <ProductMark className="h-14 w-14" />
      <p className="meta mt-8">Erreur 404</p>
      <h1 className="mt-3 text-[min(2.125rem,12vw)] font-semibold leading-[1.08] tracking-display sm:text-[2.9375rem]">
        Cette page n'existe pas.
      </h1>
      <p className="mt-5">
        <a href="/" className="focus-ring inline-flex min-h-11 items-center text-lg text-brand-text underline underline-offset-4">
          Ouvrir le simulateur
        </a>
      </p>
    </main>
  );
};

export default NotFound;
