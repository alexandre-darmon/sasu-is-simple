import * as SliderPrimitive from "@radix-ui/react-slider";

interface MixSliderProps {
  salaryPercentage: number;
  onChange: (salaryPercentage: number) => void;
}

const TICKS = Array.from({ length: 11 }, (_, i) => i * 10);

const MixSlider = ({ salaryPercentage, onChange }: MixSliderProps) => (
  <div>
    <div className="flex items-end justify-between">
      <div>
        <div className="meta text-body">Dividendes</div>
        <div className="text-2xl font-medium tabular-nums tracking-title">{100 - salaryPercentage}&nbsp;%</div>
      </div>
      <div className="text-right">
        <div className="meta text-body">Salaire</div>
        <div className="text-2xl font-medium tabular-nums tracking-title">{salaryPercentage}&nbsp;%</div>
      </div>
    </div>

    {/* Kept thin so that a vertical swipe beside the thumb scrolls the page. */}
    <SliderPrimitive.Root
      value={[salaryPercentage]}
      onValueChange={([value]) => onChange(value)}
      min={0}
      max={100}
      step={5}
      className="relative mb-4 mt-7 flex h-6 w-full cursor-pointer touch-none select-none items-center"
    >
      {/* Radix keeps the thumb inside the track: ticks share the same half-thumb inset. */}
      <div className="absolute inset-x-[7px] inset-y-0" aria-hidden="true">
        {TICKS.map((tick) => (
          <span
            key={tick}
            style={{ left: `${tick}%` }}
            className={`absolute top-1/2 w-px -translate-x-1/2 -translate-y-1/2 bg-muted-foreground/50 forced-color-adjust-none ${
              tick % 50 === 0 ? "h-5" : "h-2.5"
            }`}
          />
        ))}
      </div>
      <SliderPrimitive.Track className="relative h-0.5 w-full grow bg-foreground forced-color-adjust-none forced-colors:bg-[CanvasText]" />
      <SliderPrimitive.Thumb
        aria-label="Part de salaire"
        aria-valuetext={`${salaryPercentage} % de salaire, ${100 - salaryPercentage} % de dividendes`}
        className="focus-ring block h-11 w-3.5 cursor-grab bg-brand forced-color-adjust-none active:cursor-grabbing"
      />
    </SliderPrimitive.Root>
  </div>
);

export default MixSlider;
