import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SimulationData } from "@/pages/Index";
import { TrendingUp, DollarSign, Percent } from "lucide-react";

interface SimulationResultsProps {
  data: SimulationData;
}

interface ScenarioResult {
  name: string;
  icon: React.ReactNode;
  color: string;
  corporateTax: number;
  employerCharges: number;
  grossSalary: number;
  netSalary: number;
  incomeTax: number;
  netSalaryAfterTax: number;
  dividends: number;
  dividendTax: number;
  netDividends: number;
  totalPackage: number;
  advantages: string[];
  disadvantages: string[];
}

const formatNumber = (value: number): string => {
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const calculateScenarios = (result: number, salaryPercentage: number): ScenarioResult[] => {
  if (result <= 0) return [];

  // Constantes fiscales 2024
  const corporateTaxRate = 0.15; // 15% jusqu'à 42 500€, puis 25%
  const employerChargesRate = 0.45; // Approximation charges patronales
  const employeeChargesRate = 0.22; // Approximation charges salariales
  const flatTaxRate = 0.30; // PFU sur dividendes
  const marginalTaxRate = 0.30; // Approximation TMI pour salaire

  const scenarios: ScenarioResult[] = [];

  // Scénario 1: 100% dividendes
  const corporateTax1 = result > 42500 ? 
    42500 * 0.15 + (result - 42500) * 0.25 : 
    result * corporateTaxRate;
  const netResult1 = result - corporateTax1;
  const dividendTax1 = netResult1 * flatTaxRate;
  const netDividends1 = netResult1 - dividendTax1;

  scenarios.push({
    name: "100% Dividendes",
    icon: <Percent className="h-5 w-5" />,
    color: "success",
    corporateTax: corporateTax1,
    employerCharges: 0,
    grossSalary: 0,
    netSalary: 0,
    incomeTax: 0,
    netSalaryAfterTax: 0,
    dividends: netResult1,
    dividendTax: dividendTax1,
    netDividends: netDividends1,
    totalPackage: netDividends1,
    advantages: [
      "Charges sociales minimales",
      "Taux d'imposition fixe (30%)",
      "Flexibilité de versement"
    ],
    disadvantages: [
      "Pas de protection sociale",
      "Pas de droits retraite",
      "Risque en cas de contrôle fiscal"
    ]
  });

  // Scénario 2: Mixte (selon le pourcentage choisi)
  const salaryPortion = result * (salaryPercentage / 100);
  const dividendPortion = result * ((100 - salaryPercentage) / 100);
  
  const employerCharges2 = salaryPortion * employerChargesRate;
  const grossSalary2 = salaryPortion - employerCharges2;
  const netSalary2 = grossSalary2 * (1 - employeeChargesRate);
  const incomeTax2 = netSalary2 * marginalTaxRate;
  const netSalaryAfterTax2 = netSalary2 - incomeTax2;

  const corporateTax2 = dividendPortion > 42500 ? 
    42500 * 0.15 + (dividendPortion - 42500) * 0.25 : 
    dividendPortion * corporateTaxRate;
  const netDividendPortion = dividendPortion - corporateTax2;
  const dividendTax2 = netDividendPortion * flatTaxRate;
  const netDividends2 = netDividendPortion - dividendTax2;

  scenarios.push({
    name: `${salaryPercentage}% Salaire + ${100 - salaryPercentage}% Dividendes`,
    icon: <TrendingUp className="h-5 w-5" />,
    color: "primary",
    corporateTax: corporateTax2,
    employerCharges: employerCharges2,
    grossSalary: grossSalary2,
    netSalary: netSalary2,
    incomeTax: incomeTax2,
    netSalaryAfterTax: netSalaryAfterTax2,
    dividends: netDividendPortion,
    dividendTax: dividendTax2,
    netDividends: netDividends2,
    totalPackage: netSalaryAfterTax2 + netDividends2,
    advantages: [
      "Équilibre optimal",
      "Protection sociale partielle",
      "Optimisation fiscale"
    ],
    disadvantages: [
      "Complexité administrative",
      "Charges sociales partielles",
      "Gestion mixte des revenus"
    ]
  });

  // Scénario 3: 100% salaire
  const employerCharges3 = result * employerChargesRate;
  const grossSalary3 = result - employerCharges3;
  const netSalary3 = grossSalary3 * (1 - employeeChargesRate);
  const incomeTax3 = netSalary3 * marginalTaxRate;
  const netSalaryAfterTax3 = netSalary3 - incomeTax3;

  scenarios.push({
    name: "100% Salaire",
    icon: <DollarSign className="h-5 w-5" />,
    color: "warning",
    corporateTax: 0,
    employerCharges: employerCharges3,
    grossSalary: grossSalary3,
    netSalary: netSalary3,
    incomeTax: incomeTax3,
    netSalaryAfterTax: netSalaryAfterTax3,
    dividends: 0,
    dividendTax: 0,
    netDividends: 0,
    totalPackage: netSalaryAfterTax3,
    advantages: [
      "Protection sociale maximale",
      "Droits retraite complets",
      "Simplicité administrative"
    ],
    disadvantages: [
      "Charges sociales élevées",
      "Imposition progressive",
      "Moins de flexibilité"
    ]
  });

  return scenarios;
};

const SimulationResults = ({ data }: SimulationResultsProps) => {
  const scenarios = calculateScenarios(data.result, data.salaryPercentage);

  if (scenarios.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6 text-center text-muted-foreground">
          Renseignez vos données pour voir les résultats de simulation
        </CardContent>
      </Card>
    );
  }

  const bestScenario = scenarios.reduce((best, current) => 
    current.totalPackage > best.totalPackage ? current : best
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-6">
        {scenarios.map((scenario, index) => (
          <Card key={index} className={`border-l-4 border-l-${scenario.color}`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {scenario.icon}
                  <CardTitle className="text-lg">{scenario.name}</CardTitle>
                  {scenario.name === bestScenario.name && (
                    <Badge variant="secondary" className="bg-success/10 text-success border-success/20">
                      Recommandé
                    </Badge>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-foreground">
                    {formatNumber(scenario.totalPackage)} €
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Rémunération nette totale
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                    Détail des calculs
                  </h4>
                  
                  {scenario.corporateTax > 0 && (
                    <div className="flex justify-between">
                      <span>Impôt sur les sociétés</span>
                      <span className="font-medium text-destructive">- {formatNumber(scenario.corporateTax)} €</span>
                    </div>
                  )}
                  
                  {scenario.employerCharges > 0 && (
                    <div className="flex justify-between">
                      <span>Charges patronales</span>
                      <span className="font-medium text-destructive">- {formatNumber(scenario.employerCharges)} €</span>
                    </div>
                  )}
                  
                  {scenario.grossSalary > 0 && (
                    <>
                      <div className="flex justify-between">
                        <span>Salaire brut</span>
                        <span className="font-medium">{formatNumber(scenario.grossSalary)} €</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Salaire net</span>
                        <span className="font-medium">{formatNumber(scenario.netSalary)} €</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Impôt sur le revenu</span>
                        <span className="font-medium text-destructive">- {formatNumber(scenario.incomeTax)} €</span>
                      </div>
                      <div className="flex justify-between border-t pt-2">
                        <span className="font-medium">Salaire net après impôt</span>
                        <span className="font-bold">{formatNumber(scenario.netSalaryAfterTax)} €</span>
                      </div>
                    </>
                  )}
                  
                  {scenario.dividends > 0 && (
                    <>
                      <div className="flex justify-between">
                        <span>Dividendes bruts</span>
                        <span className="font-medium">{formatNumber(scenario.dividends)} €</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Flat tax (30%)</span>
                        <span className="font-medium text-destructive">- {formatNumber(scenario.dividendTax)} €</span>
                      </div>
                      <div className="flex justify-between border-t pt-2">
                        <span className="font-medium">Dividendes nets</span>
                        <span className="font-bold">{formatNumber(scenario.netDividends)} €</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-sm uppercase tracking-wide text-success mb-2">
                      Avantages
                    </h4>
                    <ul className="space-y-1 text-sm">
                      {scenario.advantages.map((advantage, i) => (
                        <li key={i} className="flex items-start">
                          <span className="text-success mr-2">•</span>
                          <span>{advantage}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-sm uppercase tracking-wide text-destructive mb-2">
                      Inconvénients
                    </h4>
                    <ul className="space-y-1 text-sm">
                      {scenario.disadvantages.map((disadvantage, i) => (
                        <li key={i} className="flex items-start">
                          <span className="text-destructive mr-2">•</span>
                          <span>{disadvantage}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-primary/5 border-primary/20">
        <CardHeader>
          <CardTitle className="text-primary">Recommandation</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed">
            {bestScenario.name === "100% Dividendes" && 
              "Pour votre situation, le versement en dividendes est optimal. Attention cependant à l'absence de protection sociale."}
            {bestScenario.name.includes("% Salaire +") && 
              "L'approche mixte offre le meilleur équilibre entre optimisation fiscale et protection sociale. C'est généralement la solution recommandée."}
            {bestScenario.name === "100% Salaire" && 
              "Bien que plus coûteux en charges, le salaire offre une protection sociale complète. Idéal si vous privilégiez la sécurité."}
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default SimulationResults;