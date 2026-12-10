import { Meter as MeterPrimitive } from '@base-ui/react/meter'

/** An amount out of a limit, such as hours used. For a task in progress, use a progress bar. */
export function Meter(props: MeterPrimitive.Root.Props) {
  return (
    <MeterPrimitive.Root data-slot="meter" {...props}>
      <MeterPrimitive.Track className="h-1.5 overflow-hidden rounded-full bg-muted">
        <MeterPrimitive.Indicator className="h-full rounded-full bg-primary" />
      </MeterPrimitive.Track>
    </MeterPrimitive.Root>
  )
}
