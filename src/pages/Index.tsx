import { useState, useEffect } from "react";
import { z } from "zod";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, Calculator } from "lucide-react";
import SimulationForm from "@/components/SimulationForm";
import SimulationResults from "@/components/SimulationResults";
import AboutPage from "@/components/AboutPage";
import logo from "@/assets/logo.png";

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
        salaryPercentage: validatedParams.salaryPercentage || 30,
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

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <header className="text-center mb-8">
            <div className="flex items-center justify-center mb-4 gap-4">
              <img src={logo} alt="SASU IS Simple Logo" className="h-16 w-16" />
              <h1 className="text-3xl font-bold text-foreground">
                SASU IS Simple - Simulateur de Rémunération
              </h1>
            </div>
            <p className="text-muted-foreground text-lg">
              Optimisez votre rémunération : trouvez le mix salaire-dividendes parfait pour votre SASU à l'Impôt sur les Sociétés
            </p>
          </header>

          <Tabs defaultValue="simulation" className="w-full">
            <TabsContent value="simulation" className="space-y-8">
              <main>
                <section className="grid grid-cols-1 lg:grid-cols-3 gap-8" aria-label="Simulateur de rémunération SASU">
                  <article className="lg:col-span-1">
                    <Card>
                      <CardHeader>
                        <CardTitle>Vos informations financières</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <SimulationForm
                          data={simulationData}
                          onChange={setSimulationData}
                        />
                      </CardContent>
                    </Card>
                  </article>

                  <section className="lg:col-span-2" aria-label="Résultats de la simulation">
                    <SimulationResults data={simulationData} />
                  </section>
                </section>
              </main>
            </TabsContent>

            <TabsContent value="about">
              <article>
                <AboutPage />
              </article>
            </TabsContent>

            {/* Footer */}
            <footer className="mt-16 pt-8 border-t border-border">
              <nav className="flex flex-col items-center space-y-4" aria-label="Navigation principale">
                <TabsList className="grid w-full max-w-md grid-cols-2">
                  <TabsTrigger value="simulation">📊 Simulation</TabsTrigger>
                  <TabsTrigger value="about">ℹ️ À propos</TabsTrigger>
                </TabsList>
                
                <p className="text-xs text-muted-foreground text-center opacity-60">
                  Ces calculs sont indicatifs et ne remplacent pas les conseils d'un expert-comptable agréé.
                </p>
                <p className="text-xs text-muted-foreground text-center">
                  Fait avec 🧡 par <a href="https://www.linkedin.com/in/alexdarmon" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline" aria-label="Profil LinkedIn d'Alex Darmon">Alex Darmon</a>
                </p>
              </nav>
            </footer>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Index;