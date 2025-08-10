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

const calculateScenario = (result: number, salaryPercentage: number): ScenarioResult => {
  // Constantes fiscales 2024
  const corporateTaxRate = 0.15; // 15% jusqu'à 42 500€, puis 25%
  const employerChargesRate = 0.45; // Approximation charges patronales
  const employeeChargesRate = 0.22; // Approximation charges salariales
  const flatTaxRate = 0.30; // PFU sur dividendes
  const marginalTaxRate = 0.30; // Approximation TMI pour salaire

  // Calcul mixte selon le pourcentage choisi
  const salaryPortion = result * (salaryPercentage / 100);
  const dividendPortion = result * ((100 - salaryPercentage) / 100);
  
  const employerCharges = salaryPortion * employerChargesRate;
  const grossSalary = salaryPortion - employerCharges;
  const netSalary = grossSalary * (1 - employeeChargesRate);
  const incomeTax = netSalary * marginalTaxRate;
  const netSalaryAfterTax = netSalary - incomeTax;

  const corporateTax = dividendPortion > 42500 ? 
    42500 * 0.15 + (dividendPortion - 42500) * 0.25 : 
    dividendPortion * corporateTaxRate;
  const netDividendPortion = dividendPortion - corporateTax;
  const dividendTax = netDividendPortion * flatTaxRate;
  const netDividends = netDividendPortion - dividendTax;

  let advantages: string[] = [];
  let disadvantages: string[] = [];

  if (salaryPercentage === 0) {
    advantages = [
      "💰 Charges sociales minimales",
      "📊 Taux d'imposition fixe (30%)",
      "🎯 Flexibilité de versement"
    ];
    disadvantages = [
      "⚠️ Pas de protection sociale",
      "🚫 Pas de droits retraite",
      "🔍 Risque en cas de contrôle fiscal"
    ];
  } else if (salaryPercentage === 100) {
    advantages = [
      "🛡️ Protection sociale maximale",
      "🏦 Droits retraite complets",
      "📋 Simplicité administrative"
    ];
    disadvantages = [
      "💸 Charges sociales élevées",
      "📈 Imposition progressive",
      "🔒 Moins de flexibilité"
    ];
  } else {
    advantages = [
      "⚖️ Équilibre optimal",
      "🛡️ Protection sociale partielle",
      "💡 Optimisation fiscale"
    ];
    disadvantages = [
      "📄 Complexité administrative",
      "💸 Charges sociales partielles",
      "🔄 Gestion mixte des revenus"
    ];
  }

  return {
    name: salaryPercentage === 0 ? "100% Dividendes" : 
          salaryPercentage === 100 ? "100% Salaire" :
          `${salaryPercentage}% Salaire + ${100 - salaryPercentage}% Dividendes`,
    icon: <TrendingUp className="h-5 w-5" />,
    color: "primary",
    corporateTax,
    employerCharges,
    grossSalary,
    netSalary,
    incomeTax,
    netSalaryAfterTax,
    dividends: netDividendPortion,
    dividendTax,
    netDividends,
    totalPackage: netSalaryAfterTax + netDividends,
    advantages,
    disadvantages
  };
};

const SimulationResults = ({ data }: SimulationResultsProps) => {
  if (data.result <= 0) {
    return (
      <Card>
        <CardContent className="pt-6 text-center text-muted-foreground">
          😊 Renseignez vos données pour voir les résultats de simulation
        </CardContent>
      </Card>
    );
  }

  const scenario = calculateScenario(data.result, data.salaryPercentage);

  return (
    <div className="space-y-6">
      <Card className="border-l-4 border-l-primary">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CardTitle className="text-lg">🎯 {scenario.name}</CardTitle>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-foreground">
                💰 {formatNumber(scenario.totalPackage)} €
              </div>
              <div className="text-sm text-muted-foreground">
                Rémunération nette totale
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                🏢 {formatNumber(Math.round(scenario.totalPackage / 0.7))} €<br />
                Mon salaire brut si j'étais salarié
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                📊 Détail des calculs
              </h4>
              
              {scenario.grossSalary > 0 && (
                <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-300">
                  <h5 className="font-medium text-blue-800 mb-3">💰 Section Salaire</h5>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Base salaire ({data.salaryPercentage}% du résultat)</span>
                      <span className="font-medium">{formatNumber(data.result * (data.salaryPercentage / 100))} €</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Charges patronales</span>
                      <span className="font-medium">- {formatNumber(scenario.employerCharges)} €</span>
                    </div>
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
                      <span className="font-medium">- {formatNumber(scenario.incomeTax)} €</span>
                    </div>
                    <div className="flex justify-between border-t border-blue-200 pt-2 font-bold">
                      <span>Salaire net après impôt</span>
                      <span>{formatNumber(scenario.netSalaryAfterTax)} €</span>
                    </div>
                  </div>
                </div>
              )}
              
              {scenario.dividends > 0 && (
                <div className="bg-green-50 p-4 rounded-lg border-l-4 border-green-300">
                  <h5 className="font-medium text-green-800 mb-3">💸 Section Dividendes</h5>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Base dividendes ({100 - data.salaryPercentage}% du résultat)</span>
                      <span className="font-medium">{formatNumber(data.result * ((100 - data.salaryPercentage) / 100))} €</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Impôt sur les sociétés</span>
                      <span className="font-medium">- {formatNumber(scenario.corporateTax)} €</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Dividendes bruts</span>
                      <span className="font-medium">{formatNumber(scenario.dividends)} €</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Flat tax (30%)</span>
                      <span className="font-medium">- {formatNumber(scenario.dividendTax)} €</span>
                    </div>
                    <div className="flex justify-between border-t border-green-200 pt-2 font-bold">
                      <span>Dividendes nets</span>
                      <span>{formatNumber(scenario.netDividends)} €</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold text-sm uppercase tracking-wide text-success mb-2">
                  ✅ Avantages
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
                <h4 className="font-semibold text-sm uppercase tracking-wide text-warning mb-2">
                  ⚠️ Points d'attention
                </h4>
                <ul className="space-y-1 text-sm">
                  {scenario.disadvantages.map((disadvantage, i) => (
                    <li key={i} className="flex items-start">
                      <span className="text-warning mr-2">•</span>
                      <span>{disadvantage}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

    </div>
  );
};

export default SimulationResults;