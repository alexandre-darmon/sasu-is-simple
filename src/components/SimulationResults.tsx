import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { SimulationData } from "@/pages/Index";
import { TrendingUp, DollarSign, Percent, Share2, ChevronDown } from "lucide-react";
import { useState } from "react";

interface SimulationResultsProps {
  data: SimulationData;
}

interface AdvantageDisadvantage {
  title: string;
  description: string;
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
  advantages: AdvantageDisadvantage[];
  disadvantages: AdvantageDisadvantage[];
  employeeCharges: number;
  taxableIncome: number;
}

const formatNumber = (value: number): string => {
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

// Fonction pour calculer l'IR progressif
const calculateProgressiveIncomeTax = (taxableIncome: number): number => {
  if (taxableIncome <= 11600) return 0;

  let tax = 0;
  const brackets = [
    { min: 0, max: 11600, rate: 0 },
    { min: 11600, max: 29579, rate: 0.11 },
    { min: 29579, max: 84577, rate: 0.30 },
    { min: 84577, max: 181917, rate: 0.41 },
    { min: 181917, max: Infinity, rate: 0.45 }
  ];

  for (const bracket of brackets) {
    if (taxableIncome > bracket.min) {
      const taxableAmount = Math.min(taxableIncome, bracket.max) - bracket.min;
      tax += taxableAmount * bracket.rate;
    }
  }
  
  return tax;
};

// Fonction pour calculer le salaire brut équivalent à partir de la rémunération nette totale
const calculateEquivalentGrossSalary = (totalNetRemuneration: number): number => {
  const abatementRate = 0.10;
  const abatementCap = 14555;
  const employeeChargesRate = 0.22;
  
  // Résolution itérative pour trouver le net imposable
  let netImposable = totalNetRemuneration * 1.2; // Estimation initiale
  let iterations = 0;
  const maxIterations = 50;
  const tolerance = 1;
  
  while (iterations < maxIterations) {
    // Calcul de l'abattement forfaitaire
    const abatementAmount = Math.min(netImposable * abatementRate, abatementCap);
    const taxableBase = netImposable - abatementAmount;
    
    // Calcul de l'IR
    const incomeTax = calculateProgressiveIncomeTax(taxableBase);
    
    // Calcul du net après impôt
    const netAfterTax = netImposable - incomeTax;
    
    // Vérification de la convergence
    if (Math.abs(netAfterTax - totalNetRemuneration) < tolerance) {
      break;
    }
    
    // Ajustement pour la prochaine itération
    const error = totalNetRemuneration - netAfterTax;
    netImposable += error * 0.5; // Facteur d'amortissement pour la convergence
    
    iterations++;
  }
  
  // Calcul du salaire brut à partir du net imposable
  const grossSalary = netImposable / (1 - employeeChargesRate);
  
  return grossSalary;
};

const calculateScenario = (result: number, salaryPercentage: number): ScenarioResult => {
  // Constantes fiscales 2024
  const corporateTaxRate = 0.15; // 15% jusqu'à 42 500€, puis 25%
  const employerChargesRate = 0.42; // Approximation charges patronales
  const employeeChargesRate = 0.22; // Approximation charges salariales
  const flatTaxRate = 0.314; // PFU sur dividendes
  const abatementRate = 0.10; // Abattement forfaitaire 10%
  const abatementCap = 14555; // Plafond abattement forfaitaire (revenus 2025)

  // Barème progressif IR 2026 (1 part)
  const calculateProgressiveIncomeTax = (taxableIncome: number): number => {
    if (taxableIncome <= 11600) return 0;

    let tax = 0;
    const brackets = [
      { min: 0, max: 11600, rate: 0 },
      { min: 11600, max: 29579, rate: 0.11 },
      { min: 29579, max: 84577, rate: 0.30 },
      { min: 84577, max: 181917, rate: 0.41 },
      { min: 181917, max: Infinity, rate: 0.45 }
    ];

    for (const bracket of brackets) {
      if (taxableIncome > bracket.min) {
        const taxableAmount = Math.min(taxableIncome, bracket.max) - bracket.min;
        tax += taxableAmount * bracket.rate;
      }
    }
    
    return tax;
  };

  // Calcul mixte selon le pourcentage choisi
  const salaryPortion = result * (salaryPercentage / 100);
  const dividendPortion = result * ((100 - salaryPercentage) / 100);
  
  const grossSalary = salaryPortion / (1 + employerChargesRate);
  const employerCharges = salaryPortion - grossSalary;
  const employeeCharges = grossSalary * employeeChargesRate;
  const netSalary = grossSalary - employeeCharges;
  
  // Calcul de la base imposable avec abattement forfaitaire
  const abatementAmount = Math.min(netSalary * abatementRate, abatementCap);
  const taxableIncome = netSalary - abatementAmount;
  
  const incomeTax = calculateProgressiveIncomeTax(taxableIncome);
  const netSalaryAfterTax = netSalary - incomeTax;

  const corporateTax = dividendPortion > 42500 ? 
    42500 * 0.15 + (dividendPortion - 42500) * 0.25 : 
    dividendPortion * corporateTaxRate;
  const netDividendPortion = dividendPortion - corporateTax;
  const dividendTax = netDividendPortion * flatTaxRate;
  const netDividends = netDividendPortion - dividendTax;

  let advantages: AdvantageDisadvantage[] = [];
  let disadvantages: AdvantageDisadvantage[] = [];

  if (salaryPercentage === 0) {
    advantages = [
      {
        title: "💰 Charges sociales minimales",
        description: "Pas de charges patronales ni salariales sur les dividendes, ce qui représente une économie significative par rapport au salaire (environ 64% d'économie sur les charges)."
      },
      {
        title: "📊 Taux d'imposition fixe (31,4%)",
        description: "La flat tax de 31,4% sur les dividendes offre une prévisibilité parfaite, contrairement au barème progressif de l'IR qui peut atteindre 45% selon vos revenus."
      },
      {
        title: "🎯 Flexibilité de versement",
        description: "Vous choisissez quand et combien verser en dividendes selon vos besoins de trésorerie, contrairement au salaire qui doit être versé mensuellement."
      }
    ];
    disadvantages = [
      {
        title: "⚠️ Pas de protection sociale",
        description: "Aucune couverture maladie, accident du travail, ou assurance chômage. Vous devez souscrire à une couverture privée ou rester affilié au régime général."
      },
      {
        title: "🚫 Pas de droits retraite",
        description: "Aucune cotisation retraite, ce qui réduit vos droits futurs. Il faudra cotiser volontairement ou constituer une épargne retraite privée."
      },
      {
        title: "🔍 Risque en cas de contrôle fiscal",
        description: "L'administration peut requalifier les dividendes en rémunération si elle estime que vous ne vous versez aucun salaire pour votre travail effectif."
      }
    ];
  } else if (salaryPercentage === 100) {
    advantages = [
      {
        title: "🛡️ Protection sociale maximale",
        description: "Couverture complète : maladie, maternité, accident du travail, chômage, et formation professionnelle. Sécurité maximale pour vous et votre famille."
      },
      {
        title: "🏦 Droits retraite complets",
        description: "Cotisations maximales pour la retraite de base et complémentaire, vous permettant de constituer des droits importants pour votre future pension."
      },
      {
        title: "📋 Simplicité administrative",
        description: "Gestion simplifiée avec uniquement des bulletins de paie à produire, pas de gestion de dividendes ni d'assemblées générales à organiser."
      }
    ];
    disadvantages = [
      {
        title: "💸 Charges sociales élevées",
        description: "Environ 64% de charges totales (patronales + salariales) sur le salaire brut, ce qui réduit significativement votre net disponible."
      },
      {
        title: "📈 Imposition progressive",
        description: "Soumis au barème progressif de l'IR (jusqu'à 45%) plus les prélèvements sociaux, alors que les dividendes bénéficient d'un taux fixe de 31,4%."
      },
      {
        title: "🔒 Moins de flexibilité",
        description: "Obligation de verser le salaire chaque mois, même si l'entreprise traverse des difficultés temporaires de trésorerie."
      }
    ];
  } else {
    advantages = [
      {
        title: "⚖️ Équilibre optimal",
        description: "Combine les avantages du salaire (protection sociale) et des dividendes (optimisation fiscale) pour maximiser votre rémunération nette totale."
      },
      {
        title: "🛡️ Protection sociale partielle",
        description: "Maintien d'une couverture sociale de base grâce au salaire, tout en optimisant la fiscalité avec une part de dividendes."
      },
      {
        title: "💡 Optimisation fiscale",
        description: "Stratégie recommandée par les experts-comptables pour équilibrer sécurité sociale et optimisation fiscale selon votre situation personnelle."
      }
    ];
    disadvantages = [
      {
        title: "📄 Complexité administrative",
        description: "Gestion double : bulletins de paie ET procédures de distribution de dividendes (AG, PV, déclarations fiscales spécifiques)."
      },
      {
        title: "💸 Charges sociales partielles",
        description: "Bien qu'optimisées, vous payez toujours des charges sociales sur la partie salaire, ce qui représente un coût non négligeable."
      },
      {
        title: "🔄 Gestion mixte des revenus",
        description: "Nécessite une planification financière plus complexe car vos revenus proviennent de deux sources avec des modalités différentes."
      }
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
    disadvantages,
    employeeCharges,
    taxableIncome
  };
};

const SimulationResults = ({ data }: SimulationResultsProps) => {
  const { toast } = useToast();
  const [expandedAdvantages, setExpandedAdvantages] = useState<Set<number>>(new Set());
  const [expandedDisadvantages, setExpandedDisadvantages] = useState<Set<number>>(new Set());

  const toggleAdvantage = (index: number) => {
    const newExpanded = new Set(expandedAdvantages);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedAdvantages(newExpanded);
  };

  const toggleDisadvantage = (index: number) => {
    const newExpanded = new Set(expandedDisadvantages);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedDisadvantages(newExpanded);
  };

  const handleShare = async () => {
    const params = new URLSearchParams();
    params.set('billingType', data.billingType);
    if (data.workDays) params.set('workDays', data.workDays.toString());
    if (data.dailyRate) params.set('dailyRate', data.dailyRate.toString());
    params.set('annualRevenue', data.annualRevenue.toString());
    params.set('annualExpenses', data.annualExpenses.toString());
    params.set('salaryPercentage', data.salaryPercentage.toString());
    
    const shareUrl = `${window.location.origin}?${params.toString()}`;
    
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast({
        title: " ✅ Lien copié !",
        description: "Le lien de partage a été copié dans le presse-papier.",
        className: "bg-green-50 border-green-200 text-green-800",
      });
    } catch (err) {
      toast({
        title: "Erreur",
        description: "Impossible de copier le lien. Veuillez réessayer.",
        variant: "destructive",
      });
    }
  };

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
              <CardTitle className="text-lg">{scenario.name}</CardTitle>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-foreground">
                🤑 {formatNumber(scenario.totalPackage)} €
              </div>
              <div className="text-sm text-muted-foreground">
                Rémunération nette totale
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                🏢 <span className="font-bold">{formatNumber(Math.round(calculateEquivalentGrossSalary(scenario.totalPackage)))} €</span><br />
                Mon salaire brut si j'étais salarié
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                  Détail des calculs
                </h4>
                <Button 
                  onClick={handleShare} 
                  variant="outline" 
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Share2 className="h-4 w-4" />
                  Partager
                </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch min-h-[300px]">
                {scenario.grossSalary > 0 && (
                  <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-300 flex flex-col">
                    <h5 className="font-medium text-blue-800 mb-3">🏢 Salaire</h5>
                    <div className="space-y-2 text-sm flex flex-col justify-between h-full">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Base salaire ({data.salaryPercentage}%)</span>
                          <span className="font-medium">{formatNumber(data.result * (data.salaryPercentage / 100))} €</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Charges patronales (42%)</span>
                          <span className="font-medium">{formatNumber(scenario.employerCharges)} €</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Salaire brut ({formatNumber(Math.round(scenario.grossSalary / 12))}€/mois)</span>
                          <span className="font-medium">{formatNumber(scenario.grossSalary)} €</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Charges salariales (22%)</span>
                          <span className="font-medium">{formatNumber(scenario.employeeCharges)} €</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Salaire net ({formatNumber(Math.round(scenario.netSalary / 12))}€/mois)</span>
                          <span className="font-medium">{formatNumber(scenario.netSalary)} €</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Base imposable</span>
                          <span className="font-medium">{formatNumber(scenario.taxableIncome)} €</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Impôt sur le revenu</span>
                          <span className="font-medium">{formatNumber(scenario.incomeTax)} €</span>
                        </div>
                      </div>
                      <div className="flex justify-between border-t border-blue-200 pt-2 font-bold mt-auto mb-3">
                        <span>Salaire net après impôt ({formatNumber(Math.round(scenario.netSalaryAfterTax / 12))}€/mois)</span>
                        <span className="whitespace-nowrap">{formatNumber(scenario.netSalaryAfterTax)}&nbsp;€</span>
                      </div>
                    </div>
                  </div>
                )}
                
                {scenario.dividends > 0 && (
                  <div className="bg-purple-50 p-4 rounded-lg border-l-4 border-purple-300 flex flex-col">
                    <h5 className="font-medium text-purple-800 mb-3">💸 Dividendes</h5>
                    <div className="space-y-2 text-sm flex flex-col justify-between h-full">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Base dividendes ({100 - data.salaryPercentage}%)</span>
                          <span className="font-medium">{formatNumber(data.result * ((100 - data.salaryPercentage) / 100))} €</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Impôt sur les sociétés</span>
                          <span className="font-medium">{formatNumber(scenario.corporateTax)} €</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Dividendes bruts</span>
                          <span className="font-medium">{formatNumber(scenario.dividends)} €</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Flat tax (31,4%)</span>
                          <span className="font-medium">{formatNumber(scenario.dividendTax)} €</span>
                        </div>
                      </div>
                      <div className="flex justify-between border-t border-purple-200 pt-2 font-bold mt-auto">
                        <span>Dividendes nets</span>
                        <span>{formatNumber(scenario.netDividends)} €</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Section Avantages et Inconvénients */}
              <div className="mt-6">
                <h4 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground mb-4">
                  Avantages et inconvénients
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-green-50 p-4 rounded-lg border-l-4 border-green-300">
                    <h5 className="font-medium text-green-800 mb-3">✅ Avantages</h5>
                    <div className="space-y-2">
                      {scenario.advantages.map((advantage, index) => (
                        <Collapsible
                          key={index}
                          open={expandedAdvantages.has(index)}
                          onOpenChange={() => toggleAdvantage(index)}
                        >
                          <CollapsibleTrigger className="flex items-center justify-between w-full text-left p-2 hover:bg-green-100 rounded transition-colors">
                            <span className="text-sm font-medium">{advantage.title}</span>
                            <ChevronDown 
                              className={`h-4 w-4 text-green-600 transition-transform ${
                                expandedAdvantages.has(index) ? 'rotate-180' : ''
                              }`} 
                            />
                          </CollapsibleTrigger>
                          <CollapsibleContent className="px-2 pb-2">
                            <p className="text-xs text-green-700 mt-1 leading-relaxed">
                              {advantage.description}
                            </p>
                          </CollapsibleContent>
                        </Collapsible>
                      ))}
                    </div>
                  </div>
                  <div className="bg-red-50 p-4 rounded-lg border-l-4 border-red-300">
                    <h5 className="font-medium text-red-800 mb-3">⚠️ Inconvénients</h5>
                    <div className="space-y-2">
                      {scenario.disadvantages.map((disadvantage, index) => (
                        <Collapsible
                          key={index}
                          open={expandedDisadvantages.has(index)}
                          onOpenChange={() => toggleDisadvantage(index)}
                        >
                          <CollapsibleTrigger className="flex items-center justify-between w-full text-left p-2 hover:bg-red-100 rounded transition-colors">
                            <span className="text-sm font-medium">{disadvantage.title}</span>
                            <ChevronDown 
                              className={`h-4 w-4 text-red-600 transition-transform ${
                                expandedDisadvantages.has(index) ? 'rotate-180' : ''
                              }`} 
                            />
                          </CollapsibleTrigger>
                          <CollapsibleContent className="px-2 pb-2">
                            <p className="text-xs text-red-700 mt-1 leading-relaxed">
                              {disadvantage.description}
                            </p>
                          </CollapsibleContent>
                        </Collapsible>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

    </div>
  );
};

export default SimulationResults;