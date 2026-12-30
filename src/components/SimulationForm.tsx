import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { formatNumber } from "@/lib/utils";
import { SimulationData } from "@/pages/Index";

interface SimulationFormProps {
  data: SimulationData;
  onChange: (data: SimulationData) => void;
}

const parseNumber = (value: string): number => {
  return parseFloat(value.replace(/[^\d.-]/g, "")) || 0;
};

interface FieldProps extends React.ComponentProps<typeof Input> {
  id: string;
  label: string;
  unit: string;
  hint?: string;
}

const Field = ({ id, label, unit, hint, ...props }: FieldProps) => (
  <div>
    <Label htmlFor={id} className="text-[0.9375rem]">{label}</Label>
    <div className="relative mt-2">
      <Input
        id={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="h-12 bg-card pr-14 text-lg tabular-nums md:text-lg"
        {...props}
      />
      <span className="meta pointer-events-none absolute inset-y-0 right-4 flex items-center">{unit}</span>
    </div>
    {hint && <p id={`${id}-hint`} className="mt-2 text-sm text-body">{hint}</p>}
  </div>
);

const SimulationForm = ({ data, onChange }: SimulationFormProps) => {
  const updateData = (updates: Partial<SimulationData>) => {
    const newData = { ...data, ...updates };
    
    // Calculate annual revenue if billing daily
    if (newData.billingType === "daily" && newData.workDays && newData.dailyRate) {
      newData.annualRevenue = newData.workDays * newData.dailyRate;
    }
    
    // Calculate result
    newData.result = newData.annualRevenue - newData.annualExpenses;
    
    onChange(newData);
  };

  const dailyRevenue = data.billingType === "daily" ? data.annualRevenue : 0;

  return (
    <div className="space-y-6">
      <div>
        <div id="billing-label" className="text-[0.9375rem] font-medium">Mode de facturation</div>
        <RadioGroupPrimitive.Root
          value={data.billingType}
          onValueChange={(value: "daily" | "annual") => updateData({ billingType: value })}
          aria-labelledby="billing-label"
          className="mt-2 grid grid-cols-2 gap-1 rounded-lg border bg-surface p-1"
        >
          {([["annual", "À l'année"], ["daily", "À la journée"]] as const).map(([value, label]) => (
            <RadioGroupPrimitive.Item
              key={value}
              value={value}
              className="focus-ring h-11 rounded-sm border border-transparent text-[0.9375rem] text-body transition-colors hover:text-foreground data-[state=checked]:bg-foreground data-[state=checked]:font-medium data-[state=checked]:text-background"
            >
              {label}
            </RadioGroupPrimitive.Item>
          ))}
        </RadioGroupPrimitive.Root>
      </div>

      {data.billingType === "daily" ? (
        <div className="grid grid-cols-2 gap-4">
          <Field
            id="dailyRate"
            label="TJM HT"
            unit="€"
            type="number"
            inputMode="decimal"
            value={data.dailyRate || ""}
            onChange={(e) => updateData({ dailyRate: parseFloat(e.target.value) || 0 })}
            placeholder="500"
          />
          <Field
            id="workDays"
            label="Jours facturés"
            unit="j"
            type="number"
            inputMode="numeric"
            value={data.workDays || ""}
            onChange={(e) => updateData({ workDays: parseInt(e.target.value) || 0 })}
            placeholder="220"
          />
        </div>
      ) : (
        <Field
          id="annualRevenue"
          label="Chiffre d'affaires annuel HT"
          unit="€"
          type="text"
          inputMode="numeric"
          value={data.annualRevenue ? formatNumber(data.annualRevenue) : ""}
          onChange={(e) => updateData({ annualRevenue: parseNumber(e.target.value) })}
          placeholder="100 000"
        />
      )}

      <Field
        id="annualExpenses"
        label="Charges annuelles"
        unit="€"
        hint="Hors salaires et charges sociales, calculés séparément."
        type="text"
        inputMode="numeric"
        value={data.annualExpenses ? formatNumber(data.annualExpenses) : ""}
        onChange={(e) => updateData({ annualExpenses: parseNumber(e.target.value) })}
        placeholder="20 000"
      />

      {(data.result > 0 || dailyRevenue > 0) && (
        <dl className="space-y-2 border-t pt-5">
          {data.billingType === "daily" && (
            <div className="flex items-baseline justify-between gap-4 text-body">
              <dt>Chiffre d'affaires annuel HT</dt>
              <dd className="whitespace-nowrap tabular-nums">{formatNumber(data.annualRevenue)}&nbsp;€</dd>
            </div>
          )}
          {data.result > 0 && (
            <div className="flex items-baseline justify-between gap-4">
              <dt>Résultat avant impôts</dt>
              <dd className="whitespace-nowrap text-xl font-medium tabular-nums tracking-title">
                {formatNumber(data.result)}&nbsp;€
              </dd>
            </div>
          )}
        </dl>
      )}
    </div>
  );
};

export default SimulationForm;
