import { useState, useEffect } from "react";
import { z } from "zod";
import * as Tabs from "@radix-ui/react-tabs";
import SimulationForm from "@/components/SimulationForm";
import SimulationResults from "@/components/SimulationResults";
import AboutPage from "@/components/AboutPage";
import { AuthorWordmark, ProductMark } from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";

// URL parameters validation schema
const urlParamsSchema = z.object({
  billingType: z.enum(['daily', 'annual']).optional(),
  workDays: z.coerce.number().min(0).max(365).optional(),
  dailyRate: z.coerce.number().min(0).max(100000).optional(),
  annualRevenue: z.coerce.number().min(0).max(10000000).optional(),
  annualExpenses: z.coerce.number().min(0).max(10000000).optional(),
  salaryPercentage: z.coerce.number().min(0).max(100).optional(),
});

export interface SimulationData {
  billingType: "daily" | "annual";
  workDays?: number;
  dailyRate?: number;
  annualRevenue: number;
  annualExpenses: number;
  result: number;
  salaryPercentage: number;
}

const Index = () => {
  const [simulationData, setSimulationData] = useState<SimulationData>({
    billingType: "annual",
    annualRevenue: 0,
    annualExpenses: 0,
    result: 0,
    salaryPercentage: 30,
  });

  // Load data from URL parameters on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    
    // Create object from URL params for validation
    const paramsObject: Record<string, string> = {};
    urlParams.forEach((value, key) => {
      paramsObject[key] = value;
    });

    // Validate URL parameters
    const validationResult = urlParamsSchema.safeParse(paramsObject);
    
    if (!validationResult.success) {
      // Invalid parameters - ignore them silently for better UX
      console.warn('Invalid URL parameters detected and ignored:', validationResult.error.errors);
      return;
    }

    const validatedParams = validationResult.data;
    
    if (validatedParams.billingType || validatedParams.annualRevenue || validatedParams.annualExpenses) {
      const newData: SimulationData = {
        billingType: validatedParams.billingType || "annual",
        workDays: validatedParams.workDays,
        dailyRate: validatedParams.dailyRate,
        annualRevenue: validatedParams.annualRevenue || 0,
        annualExpenses: validatedParams.annualExpenses || 0,
        result: 0,
        salaryPercentage: validatedParams.salaryPercentage ?? 30,
      };

      // Calculate annual revenue if billing daily
      if (newData.billingType === "daily" && newData.workDays && newData.dailyRate) {
        newData.annualRevenue = newData.workDays * newData.dailyRate;
      }
      
      // Calculate result
      newData.result = newData.annualRevenue - newData.annualExpenses;
      
      setSimulationData(newData);
    }
  }, []);

  const tabClass =
    "focus-ring h-11 border-b-2 sm:h-[60px] sm:focus-visible:-outline-offset-2 border-transparent px-1 text-[0.9375rem] text-body transition-colors hover:text-foreground data-[state=active]:border-foreground data-[state=active]:text-foreground";

  return (
    <Tabs.Root defaultValue="simulation" className="flex min-h-screen flex-col">
      <header className="border-b bg-background">
        <div className="page flex flex-wrap items-center gap-x-6">
          <div className="flex items-center gap-3 py-3">
            <ProductMark className="h-9 w-9" />
            <span className="text-lg font-medium tracking-title">SASU IS Simple</span>
          </div>
          <Tabs.List className="order-last -mb-px flex basis-full gap-5 self-end sm:order-none sm:ml-auto sm:basis-auto" aria-label="Navigation principale">
            <Tabs.Trigger value="simulation" className={tabClass}>Simulation</Tabs.Trigger>
            <Tabs.Trigger value="about" className={tabClass}>À propos</Tabs.Trigger>
          </Tabs.List>
          <ThemeToggle className="-mr-3 ml-auto sm:ml-0" />
        </div>
      </header>

      <main className="grow">
        <Tabs.Content value="simulation" tabIndex={-1} className="outline-none">
          <div className="page py-10 sm:py-14">
            <p className="meta">SASU à l'IS</p>
            <h1 className="mt-3 max-w-[18ch] text-[min(2.125rem,12vw)] font-semibold leading-[1.08] tracking-display sm:text-[2.9375rem]">
              Salaire ou dividendes&nbsp;? Déplacez le curseur.
            </h1>
            <p className="mt-4 max-w-[56ch] text-lg leading-relaxed text-body">
              Le simulateur de rémunération du président de SASU à l'impôt sur les sociétés. Changez la répartition, votre net se recalcule aussitôt.
            </p>

            <div className="mt-10 grid gap-10 lg:grid-cols-[300px_minmax(0,1fr)]">
              <section aria-label="Vos informations financières" className="lg:sticky lg:top-8 lg:self-start">
                <SimulationForm data={simulationData} onChange={setSimulationData} />
              </section>
              <section aria-label="Résultats de la simulation" className="min-w-0">
                <SimulationResults data={simulationData} onChange={setSimulationData} />
              </section>
            </div>
          </div>
        </Tabs.Content>

        <Tabs.Content value="about" tabIndex={-1} className="outline-none">
          <AboutPage />
        </Tabs.Content>
      </main>

      <footer className="border-t">
        <div className="page flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-[80ch] text-sm text-body">
            Ces calculs sont indicatifs et ne remplacent pas les conseils d'un expert-comptable agréé.
          </p>
          <a
            href="https://www.linkedin.com/in/alexdarmon"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Alex Darmon, profil LinkedIn"
            className="focus-ring flex min-h-11 shrink-0 items-center"
          >
            <AuthorWordmark className="h-[19px] w-auto" />
          </a>
        </div>
      </footer>
    </Tabs.Root>
  );
};

export default Index;
