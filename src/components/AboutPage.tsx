const FEATURES = [
  {
    title: "Calculs à jour",
    text: "Nos calculs intègrent les derniers taux fiscaux et sociaux français, incluant l'impôt sur les sociétés, les charges patronales et salariales, ainsi que la flat tax sur les dividendes.",
  },
  {
    title: "Privé",
    text: "Aucune donnée personnelle n'est collectée ou stockée. Tous les calculs sont effectués localement dans votre navigateur.",
  },
  {
    title: "Spécialisé SASU",
    text: "Conçu spécifiquement pour les dirigeants de SASU soumises à l'impôt sur les sociétés, avec la possibilité d'ajouter d'autres statuts juridiques dans les futures versions.",
  },
  {
    title: "Avantages et inconvénients",
    text: "Chaque scénario est analysé avec ses avantages et inconvénients, vous aidant à prendre une décision éclairée en fonction de votre situation personnelle.",
  },
];

const RATES = [
  ["Impôt sur les sociétés", "15\u00a0% / 25\u00a0%"],
  ["Charges patronales", "~42\u00a0%"],
  ["Charges salariales", "~22\u00a0%"],
  ["Flat tax sur les dividendes", "31,4\u00a0%"],
  ["Abattement forfaitaire", "10\u00a0% (max 14\u00a0555\u00a0€)"],
];

const BRACKETS = [
  { range: "Jusqu'à 11\u00a0600\u00a0€", rate: 0, color: "bg-zone-1" },
  { range: "De 11\u00a0601\u00a0€ à 29\u00a0579\u00a0€", rate: 11, color: "bg-zone-2" },
  { range: "De 29\u00a0580\u00a0€ à 84\u00a0577\u00a0€", rate: 30, color: "bg-zone-3" },
  { range: "De 84\u00a0578\u00a0€ à 181\u00a0917\u00a0€", rate: 41, color: "bg-zone-4" },
  { range: "Au-delà de 181\u00a0917\u00a0€", rate: 45, color: "bg-zone-5" },
];

const LIMITS = [
  "Les taux sont approximatifs et peuvent varier selon votre situation.",
  "Ne tient pas compte des spécificités sectorielles.",
  "Les calculs sont simplifiés à des fins d'estimation.",
  "Consultez un expert-comptable pour une analyse personnalisée.",
];

const FAQ = [
  {
    question: "Comment optimiser ma rémunération en SASU à l'IS\u00a0?",
    answer:
      "Pour optimiser votre rémunération en SASU soumise à l'IS, vous devez trouver le bon équilibre entre salaire et dividendes. Le salaire génère des charges sociales (environ 64\u00a0% du brut) mais est déductible de l'IS. Les dividendes sont soumis à la flat tax de 31,4\u00a0% mais n'ont pas de charges sociales. Notre simulateur recalcule votre rémunération nette à chaque déplacement du curseur, pour comparer les répartitions.",
  },
  {
    question: "Quelle est la différence entre salaire et dividendes en SASU\u00a0?",
    answer:
      "Le salaire est soumis aux charges sociales (42\u00a0% patronales + 22\u00a0% salariales) et à l'impôt sur le revenu progressif, mais il est déductible de l'impôt sur les sociétés. Les dividendes sont prélevés sur le bénéfice net après IS (15\u00a0% ou 25\u00a0%) et sont soumis à la flat tax de 31,4\u00a0% (12,8\u00a0% IR + 18,6\u00a0% prélèvements sociaux). Les dividendes ne donnent pas de droits à la retraite.",
  },
  {
    question: "Puis-je me verser uniquement des dividendes en SASU\u00a0?",
    answer:
      "Oui, vous pouvez vous verser uniquement des dividendes en SASU. Cependant, cette stratégie présente des inconvénients\u00a0: aucun droit à la retraite, IS plus élevé (car pas de charges déductibles), et pas d'abattement forfaitaire de 10\u00a0%. Dans la plupart des cas, un mix salaire/dividendes est plus avantageux fiscalement et socialement.",
  },
  {
    question: "Comment calculer l'impôt sur les sociétés pour ma SASU\u00a0?",
    answer:
      "L'impôt sur les sociétés est calculé sur le bénéfice imposable de votre SASU. Le taux est de 15\u00a0% jusqu'à 42\u00a0500\u00a0€ de bénéfice (si CA < 10\u00a0M€), puis 25\u00a0% au-delà. Le bénéfice imposable\u00a0= Chiffre d'affaires - Charges déductibles (dont les salaires et charges sociales). Notre simulateur intègre automatiquement ces taux pour calculer votre rémunération nette.",
  },
  {
    question: "Quels sont les taux de charges sociales en SASU\u00a0?",
    answer:
      "Les charges sociales en SASU pour un dirigeant assimilé salarié sont d'environ 64\u00a0% du salaire brut\u00a0: 42\u00a0% de charges patronales et 22\u00a0% de charges salariales. Ces charges couvrent la sécurité sociale, la retraite, la prévoyance et les allocations familiales. Elles sont déductibles de l'impôt sur les sociétés, ce qui réduit l'impact fiscal global.",
  },
];

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="grid gap-x-10 gap-y-5 border-t py-10 md:grid-cols-[240px_minmax(0,1fr)] sm:py-12">
    <h2 className="text-xl font-medium tracking-title">{title}</h2>
    <div>{children}</div>
  </section>
);

const AboutPage = () => (
  <div className="page pt-10 sm:pt-14">
    <header className="pb-10 sm:pb-12">
      <p className="meta">Méthodologie · Taux 2026 · FAQ</p>
      <h1 className="mt-3 max-w-[20ch] text-[min(2.125rem,12vw)] font-semibold leading-[1.08] tracking-display sm:text-[2.9375rem]">
        Comment le calcul est fait.
      </h1>
      <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-body">
        Le simulateur aide le dirigeant de SASU à l'IS à arbitrer entre salaire et dividendes, selon la législation française.
      </p>
    </header>

    <Section title="Ce que fait l'outil">
      <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
        {FEATURES.map(({ title, text }) => (
          <div key={title}>
            <dt className="font-medium">{title}</dt>
            <dd className="mt-1.5 text-[0.9375rem] leading-relaxed text-body">{text}</dd>
          </div>
        ))}
      </dl>
    </Section>

    <Section title="Hypothèses fiscales">
      <dl className="divide-y">
        {RATES.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-6 py-3 first:pt-0 last:pb-0">
            <dt className="text-body">{label}</dt>
            <dd className="text-right font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </Section>

    <Section title="Barème de l'impôt sur le revenu">
      <table className="w-full text-left">
        <thead>
          <tr className="meta">
            <th scope="col" className="pb-3 pr-4 font-normal">Tranche de revenu imposable</th>
            <th scope="col" className="pb-3 text-right font-normal sm:pr-6 sm:text-left">Taux</th>
            <th aria-hidden="true" className="hidden w-[30%] sm:table-cell" />
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {BRACKETS.map(({ range, rate, color }) => (
            <tr key={range} className="border-t">
              <td className="py-3 pr-4 text-body">{range}</td>
              <td className="whitespace-nowrap py-3 text-right font-medium sm:pr-6 sm:text-left">{rate}&nbsp;%</td>
              <td aria-hidden="true" className="hidden sm:table-cell">
                <div className={`h-4 ${color}`} style={{ width: `max(2px, ${(rate / 45) * 100}%)` }} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>

    <Section title="Limites">
      <ul className="list-disc space-y-2 pl-5 text-body marker:text-muted-foreground">
        {LIMITS.map((limit) => <li key={limit}>{limit}</li>)}
      </ul>
    </Section>

    <Section title="Questions fréquentes">
      <div className="space-y-8">
        {FAQ.map(({ question, answer }) => (
          <div key={question}>
            <h3 className="text-lg font-medium leading-snug">{question}</h3>
            <p className="mt-2 max-w-[68ch] leading-relaxed text-body">{answer}</p>
          </div>
        ))}
      </div>
    </Section>
  </div>
);

export default AboutPage;
