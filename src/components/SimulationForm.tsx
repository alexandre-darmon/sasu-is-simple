import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { SimulationData } from "@/pages/Index";

interface SimulationFormProps {
  data: SimulationData;
  onChange: (data: SimulationData) => void;
}

const formatNumber = (value: number): string => {
  return new Intl.NumberFormat("fr-FR").format(value);
};

const parseNumber = (value: string): number => {
  return parseFloat(value.replace(/[^\d.-]/g, "")) || 0;
};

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

  return (
    <div className="space-y-6">
      <div>
        <Label className="text-base font-medium mb-4 block">
          Mode de facturation
        </Label>
        <RadioGroup
          value={data.billingType}
          onValueChange={(value: "daily" | "annual") => 
            updateData({ billingType: value })
          }
          className="flex flex-row space-x-6"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="daily" id="daily" />
            <Label htmlFor="daily">Je facture à la journée</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="annual" id="annual" />
            <Label htmlFor="annual">Chiffre d'affaires annuel</Label>
          </div>
        </RadioGroup>
      </div>

      {data.billingType === "daily" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="dailyRate">🤑 TJM (€ HT)</Label>
            <Input
              id="dailyRate"
              type="number"
              value={data.dailyRate || ""}
              onChange={(e) => 
                updateData({ dailyRate: parseFloat(e.target.value) || 0 })
              }
              placeholder="500"
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="workDays">📆 Nombre de jours travaillés</Label>
            <Input
              id="workDays"
              type="number"
              value={data.workDays || ""}
              onChange={(e) => 
                updateData({ workDays: parseInt(e.target.value) || 0 })
              }
              placeholder="220"
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="annualRevenue">💸 Chiffre d'affaires annuel HT (€)</Label>
            <Input
              id="annualRevenue"
              type="text"
              value={data.annualRevenue ? formatNumber(data.annualRevenue) : ""}
              onChange={(e) => 
                updateData({ annualRevenue: parseNumber(e.target.value) })
              }
              placeholder="100 000"
              className="mt-1"
              disabled={data.billingType === "daily"}
            />
          </div>
        </div>
      )}

      {data.billingType === "annual" && (
        <div>
          <Label htmlFor="annualRevenue">💸 Chiffre d'affaires annuel HT (€)</Label>
          <Input
            id="annualRevenue"
            type="text"
            value={data.annualRevenue ? formatNumber(data.annualRevenue) : ""}
            onChange={(e) => 
              updateData({ annualRevenue: parseNumber(e.target.value) })
            }
            placeholder="100 000"
            className="mt-1"
          />
        </div>
      )}

      <div>
        <div className="flex items-center space-x-2 mb-1">
          <Label htmlFor="annualExpenses">Charges annuelles (€)</Label>
          <div className="relative group">
            <span className="text-blue-500 cursor-help">ℹ️</span>
            <div className="absolute left-0 bottom-6 hidden group-hover:block bg-popover text-popover-foreground p-2 rounded shadow-lg text-xs w-48 z-10">
              Ces charges ne comprennent pas les salaires et charges sociales qui sont calculés séparément.
            </div>
          </div>
        </div>
        <Input
          id="annualExpenses"
          type="text"
          value={data.annualExpenses ? formatNumber(data.annualExpenses) : ""}
          onChange={(e) => 
            updateData({ annualExpenses: parseNumber(e.target.value) })
          }
          placeholder="20 000"
          className="mt-1"
        />
      </div>

      {data.result > 0 && (
        <>
          <Card className="bg-accent/10 border-accent/30">
            <CardContent className="pt-6">
              <div className="flex justify-between items-center">
                <span className="font-medium">Résultat avant impôts :</span>
                <span className="text-xl font-bold text-accent">
                  {formatNumber(data.result)} €
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-secondary/10 border-secondary/30">
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Répartition Dividendes/Salaire</span>
                  <span className="text-sm text-muted-foreground">
                    {100 - data.salaryPercentage}% / {data.salaryPercentage}%
                  </span>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground mb-2">
                  <span>💸 Dividendes</span>
                  <span>💰 Salaire</span>
                </div>
                <Slider
                  value={[data.salaryPercentage]}
                  onValueChange={(value) => updateData({ salaryPercentage: value[0] })}
                  max={100}
                  min={0}
                  step={5}
                  className="w-full"
                />
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default SimulationForm;