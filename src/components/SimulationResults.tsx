import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import MixSlider from "@/components/MixSlider";
import { formatNumber } from "@/lib/utils";
import { SimulationData } from "@/pages/Index";
import { ChevronDown, Link2 } from "lucide-react";

interface SimulationResultsProps {
  data: SimulationData;
  onChange: (data: SimulationData) => void;
}

interface AdvantageDisadvantage {
  title: string;
  description: string;
}

interface ScenarioResult {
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

const formatEuros = (value: number): string => formatNumber(value, { maximumFractionDigits: 0 });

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
        title: "Charges sociales minimales",
        description: "Pas de charges patronales ni salariales sur les dividendes, ce qui représente une économie significative par rapport au salaire (environ 64\u00a0% d'économie sur les charges)."
      },
      {
        title: "Taux d'imposition fixe (31,4\u00a0%)",
        description: "La flat tax de 31,4\u00a0% sur les dividendes offre une prévisibilité parfaite, contrairement au barème progressif de l'IR qui peut atteindre 45\u00a0% selon vos revenus."
      },
      {
        title: "Flexibilité de versement",
        description: "Vous choisissez quand et combien verser en dividendes selon vos besoins de trésorerie, contrairement au salaire qui doit être versé mensuellement."
      }
    ];
    disadvantages = [
      {
        title: "Pas de protection sociale",
        description: "Aucune couverture maladie, accident du travail, ou assurance chômage. Vous devez souscrire à une couverture privée ou rester affilié au régime général."
      },
      {
        title: "Pas de droits retraite",
        description: "Aucune cotisation retraite, ce qui réduit vos droits futurs. Il faudra cotiser volontairement ou constituer une épargne retraite privée."
      },
      {
        title: "Risque en cas de contrôle fiscal",
        description: "L'administration peut requalifier les dividendes en rémunération si elle estime que vous ne vous versez aucun salaire pour votre travail effectif."
      }
    ];
  } else if (salaryPercentage === 100) {
    advantages = [
      {
        title: "Protection sociale maximale",
        description: "Couverture complète\u00a0: maladie, maternité, accident du travail, chômage, et formation professionnelle. Sécurité maximale pour vous et votre famille."
      },
      {
        title: "Droits retraite complets",
        description: "Cotisations maximales pour la retraite de base et complémentaire, vous permettant de constituer des droits importants pour votre future pension."
      },
      {
        title: "Simplicité administrative",
        description: "Gestion simplifiée avec uniquement des bulletins de paie à produire, pas de gestion de dividendes ni d'assemblées générales à organiser."
      }
    ];
    disadvantages = [
      {
        title: "Charges sociales élevées",
        description: "Environ 64\u00a0% de charges totales (patronales + salariales) sur le salaire brut, ce qui réduit significativement votre net disponible."
      },
      {
        title: "Imposition progressive",
        description: "Soumis au barème progressif de l'IR (jusqu'à 45\u00a0%) plus les prélèvements sociaux, alors que les dividendes bénéficient d'un taux fixe de 31,4\u00a0%."
      },
      {
        title: "Moins de flexibilité",
        description: "Obligation de verser le salaire chaque mois, même si l'entreprise traverse des difficultés temporaires de trésorerie."
      }
    ];
  } else {
    advantages = [
      {
        title: "Équilibre optimal",
        description: "Combine les avantages du salaire (protection sociale) et des dividendes (optimisation fiscale) pour maximiser votre rémunération nette totale."
      },
      {
        title: "Protection sociale partielle",
        description: "Maintien d'une couverture sociale de base grâce au salaire, tout en optimisant la fiscalité avec une part de dividendes."
      },
      {
        title: "Optimisation fiscale",
        description: "Stratégie recommandée par les experts-comptables pour équilibrer sécurité sociale et optimisation fiscale selon votre situation personnelle."
      }
    ];
    disadvantages = [
      {
        title: "Complexité administrative",
        description: "Gestion double\u00a0: bulletins de paie ET procédures de distribution de dividendes (AG, PV, déclarations fiscales spécifiques)."
      },
      {
        title: "Charges sociales partielles",
        description: "Bien qu'optimisées, vous payez toujours des charges sociales sur la partie salaire, ce qui représente un coût non négligeable."
      },
      {
        title: "Gestion mixte des revenus",
        description: "Nécessite une planification financière plus complexe car vos revenus proviennent de deux sources avec des modalités différentes."
      }
    ];
  }

  return {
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

const Euros = ({ value }: { value: number }) => (
  <span className="whitespace-nowrap">{formatEuros(value)}&nbsp;€</span>
);

// Same colour for an amount in the breakdown bar and in its ledger total.
const DIVIDENDS_COLOR = "bg-zone-4";
const SALARY_COLOR = "bg-zone-2";

const Swatch = ({ color }: { color: string }) => (
  <span className={`inline-block h-2.5 w-2.5 shrink-0 forced-color-adjust-none ${color}`} aria-hidden="true" />
);

interface LedgerLine {
  label: string;
  value: number;
  kind?: "deduction" | "subtotal" | "info";
  monthly?: boolean;
}

interface LedgerProps {
  title: string;
  color: string;
  lines: LedgerLine[];
  total: LedgerLine;
}

const Ledger = ({ title, color, lines, total }: LedgerProps) => (
  <section className="flex min-w-0 flex-col p-5 sm:p-7">
    <h3 className="text-lg font-medium tracking-title">{title}</h3>
    <dl className="mt-4 flex grow flex-col text-[0.9375rem] tabular-nums">
      {lines.map(({ label, value, kind, monthly }) => (
        <div
          key={label}
          className={`flex flex-wrap items-baseline gap-x-4 py-1.5 ${kind === "subtotal" ? "" : "text-body"}`}
        >
          <dt className="grow basis-28">
            {label}
            {monthly && <Monthly value={value} />}
          </dt>
          <dd className="ml-auto">
            {kind === "deduction" && "−\u00a0"}
            <Euros value={value} />
          </dd>
        </div>
      ))}
      <div className="mt-auto pt-3">
        <div className="flex flex-wrap md:min-h-16 items-baseline gap-x-4 border-t border-foreground pt-3 font-medium">
          <dt className="grow basis-28">
            <span className="flex items-baseline gap-2">
              <Swatch color={color} />
              {total.label}
            </span>
            {total.monthly && <Monthly value={total.value} />}
          </dt>
          <dd className="ml-auto text-lg"><Euros value={total.value} /></dd>
        </div>
      </div>
    </dl>
  </section>
);

const Monthly = ({ value }: { value: number }) => (
  <span className="meta block font-normal">{formatEuros(value / 12)}&nbsp;€/mois</span>
);

interface ArgumentsProps {
  title: string;
  sign: string;
  signClass: string;
  items: AdvantageDisadvantage[];
}

const Arguments = ({ title, sign, signClass, items }: ArgumentsProps) => (
  <section className="min-w-0 p-5 sm:p-7">
    <h3 className="text-lg font-medium tracking-title">{title}</h3>
    <div className="mt-2 divide-y">
      {items.map((item) => (
        <Collapsible key={item.title}>
          <CollapsibleTrigger className="focus-ring group flex min-h-12 w-full items-center gap-3 py-2 text-left text-[0.9375rem]">
            <span className={`w-3 shrink-0 text-center font-mono text-lg leading-none ${signClass}`} aria-hidden="true">{sign}</span>
            <span className="min-w-0 grow hyphens-auto break-words">{item.title}</span>
            <ChevronDown
              className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180"
              aria-hidden="true"
            />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <p className="max-w-[60ch] pb-4 pl-6 text-[0.9375rem] leading-relaxed text-body">{item.description}</p>
          </CollapsibleContent>
        </Collapsible>
      ))}
    </div>
  </section>
);

const SimulationResults = ({ data, onChange }: SimulationResultsProps) => {
  const { toast } = useToast();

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
        title: "Lien copié",
        description: "Il ouvre cette simulation, avec vos chiffres et votre répartition.",
      });
    } catch (err) {
      toast({
        title: "Le lien n'a pas été copié",
        description: "Votre navigateur a refusé l'accès au presse-papier. Réessayez.",
        variant: "destructive",
      });
    }
  };

  const isUntouched = !data.annualExpenses && !data.dailyRate && !data.workDays;

  const handleExample = () => {
    onChange({ ...data, billingType: "annual", annualRevenue: 100000, annualExpenses: 20000, result: 80000 });
    // The button disappears: hand focus to the slider, which announces the split.
    document.querySelector<HTMLElement>('[role="slider"]')?.focus({ preventScroll: true });
  };

  const slider = (
    <section className="glow border-b p-5 sm:p-7" aria-label="Répartition entre dividendes et salaire">
      <MixSlider
        salaryPercentage={data.salaryPercentage}
        onChange={(salaryPercentage) => onChange({ ...data, salaryPercentage })}
      />
    </section>
  );

  if (data.result <= 0) {
    return (
      <div className="overflow-hidden rounded-banner border bg-card">
        {slider}
        <div className="p-5 sm:p-7">
          <div className="meta">Rémunération nette totale</div>
          <div className="mt-2 text-[min(2.75rem,12.5vw)] font-medium leading-none sm:text-[min(4rem,80px)]" aria-hidden="true">
            <span className="cursor" />
          </div>
          {data.annualRevenue > 0 ? (
            <p className="mt-6 max-w-[48ch] text-body">
              Vos charges couvrent tout votre chiffre d'affaires&nbsp;: il ne reste rien à répartir.
            </p>
          ) : (
            <>
              <p className="mt-6 max-w-[48ch] text-body">
                Renseignez votre chiffre d'affaires et vos charges&nbsp;: le net s'affiche ici.
              </p>
              {isUntouched && (
                <Button variant="outline" className="mt-5 h-11 whitespace-normal bg-card" onClick={handleExample}>
                  Essayer avec 100&nbsp;000&nbsp;€ de CA
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  const scenario = calculateScenario(data.result, data.salaryPercentage);

  const breakdown = [
    { label: "Dividendes nets", value: scenario.netDividends, color: DIVIDENDS_COLOR },
    { label: "Salaire net", value: scenario.netSalaryAfterTax, color: SALARY_COLOR },
    { label: "Charges sociales", value: scenario.employerCharges + scenario.employeeCharges, color: "bg-muted-foreground" },
    { label: "Impôts", value: scenario.corporateTax + scenario.incomeTax + scenario.dividendTax, color: "bg-muted-foreground/50" },
  ];

  return (
    <div className="overflow-hidden rounded-banner border bg-card">
      {slider}

      <section className="border-b p-5 sm:p-7">
        <div className="flex flex-wrap items-start gap-2">
          <h2 className="meta grow basis-32">Rémunération nette totale</h2>
          <Button onClick={handleShare} variant="outline" className="-mt-3 h-11 min-w-11 shrink-0 gap-2 bg-card px-3 sm:px-4">
            <Link2 className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Partager</span>
          </Button>
        </div>
        <div className="mt-2 text-[min(2.75rem,12.5vw)] sm:mt-1 font-medium leading-none tracking-display sm:text-[min(4rem,80px)]">
          <Euros value={scenario.totalPackage} />
        </div>
        <p className="mt-4 text-body">
          L'équivalent d'un salaire brut de{" "}
          <span className="font-medium text-foreground">
            <Euros value={Math.round(calculateEquivalentGrossSalary(scenario.totalPackage))} />
          </span>{" "}
          si vous étiez salarié.
        </p>

        <div className="mt-7 flex h-8 gap-0.5" aria-hidden="true">
          {breakdown.map(({ label, value, color }) => (
            value > 0 && <div key={label} className={`min-w-0.5 forced-color-adjust-none ${color}`} style={{ flex: `${value} 1 0` }} />
          ))}
        </div>
        <dl className="breakdown mt-4">
          {breakdown.map(({ label, value, color }) => (
            <div key={label}>
              <dt className="meta flex items-center gap-2">
                <Swatch color={color} />
                {label}
              </dt>
              <dd className="mt-1 text-xl font-medium tracking-title"><Euros value={value} /></dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid divide-y border-b md:grid-cols-2 md:divide-x md:divide-y-0">
        {scenario.dividends > 0 && (
          <Ledger
            title="Dividendes"
            color={DIVIDENDS_COLOR}
            lines={[
              { label: `Base dividendes (${100 - data.salaryPercentage}\u00a0%)`, value: data.result * ((100 - data.salaryPercentage) / 100), kind: "subtotal" },
              { label: "Impôt sur les sociétés", value: scenario.corporateTax, kind: "deduction" },
              { label: "Dividendes bruts", value: scenario.dividends, kind: "subtotal" },
              { label: "Flat tax (31,4\u00a0%)", value: scenario.dividendTax, kind: "deduction" },
            ]}
            total={{ label: "Dividendes nets", value: scenario.netDividends }}
          />
        )}
        {scenario.grossSalary > 0 && (
          <Ledger
            title="Salaire"
            color={SALARY_COLOR}
            lines={[
              { label: `Base salaire (${data.salaryPercentage}\u00a0%)`, value: data.result * (data.salaryPercentage / 100), kind: "subtotal" },
              { label: "Charges patronales (42\u00a0%)", value: scenario.employerCharges, kind: "deduction" },
              { label: "Salaire brut", value: scenario.grossSalary, kind: "subtotal", monthly: true },
              { label: "Charges salariales (22\u00a0%)", value: scenario.employeeCharges, kind: "deduction" },
              { label: "Salaire net avant impôt", value: scenario.netSalary, kind: "subtotal", monthly: true },
              { label: "Base imposable", value: scenario.taxableIncome, kind: "info" },
              { label: "Impôt sur le revenu", value: scenario.incomeTax, kind: "deduction" },
            ]}
            total={{ label: "Salaire net après impôt", value: scenario.netSalaryAfterTax, monthly: true }}
          />
        )}
      </div>

      <div className="grid divide-y md:grid-cols-2 md:divide-x md:divide-y-0">
        <Arguments title="Avantages" sign="+" signClass="text-brand-text" items={scenario.advantages} />
        <Arguments title="Inconvénients" sign="−" signClass="text-muted-foreground" items={scenario.disadvantages} />
      </div>
    </div>
  );
};

export default SimulationResults;
