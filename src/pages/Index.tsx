import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, Calculator } from "lucide-react";
import SimulationForm from "@/components/SimulationForm";
import SimulationResults from "@/components/SimulationResults";
import AboutPage from "@/components/AboutPage";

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

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <Calculator className="h-8 w-8 text-primary mr-3" />
              <h1 className="text-3xl font-bold text-foreground">
                SASU IS Simple
              </h1>
            </div>
            <p className="text-muted-foreground text-lg">
              Votre mix parfait salaire-dividendes en quelques clics.
            </p>
          </div>

          <Tabs defaultValue="simulation" className="w-full">
            <TabsContent value="simulation" className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                  <Card>
                    <CardHeader>
                      <CardTitle>Paramètres de simulation</CardTitle>
                      <CardDescription>
                        Renseignez vos données pour calculer votre rémunération optimale
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <SimulationForm
                        data={simulationData}
                        onChange={setSimulationData}
                      />
                    </CardContent>
                  </Card>
                </div>

                <div className="lg:col-span-2">
                  <SimulationResults data={simulationData} />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="about">
              <AboutPage />
            </TabsContent>

            {/* Footer */}
            <div className="mt-16 pt-8 border-t border-border">
              <div className="flex flex-col items-center space-y-4">
                <TabsList className="grid w-full max-w-md grid-cols-2">
                  <TabsTrigger value="simulation">📊 Simulation</TabsTrigger>
                  <TabsTrigger value="about">ℹ️ À propos</TabsTrigger>
                </TabsList>
                
                <p className="text-xs text-muted-foreground text-center opacity-60">
                  Ces calculs sont indicatifs et ne remplacent pas les conseils d'un expert-comptable.
                </p>
                <p className="text-xs text-muted-foreground text-center">
                  Fait avec 🧡 par <a href="https://www.linkedin.com/in/alexdarmon" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Alex</a>
                </p>
              </div>
            </div>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Index;