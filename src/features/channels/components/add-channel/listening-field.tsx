import { useId } from 'react'

import { Checkbox } from '@/components/ui/checkbox.tsx'
import { Field, FieldContent, FieldDescription, FieldLabel } from '@/components/ui/field.tsx'
import { paths } from '@/config/paths.ts'
import type { ListeningRefusalCode } from '@/types/api.ts'
import { upgradeText } from '@/utils/upgrade-text.ts'

import { NewTabLink } from './new-tab-link.tsx'

type ListeningFieldProps = {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  /** Why the plan stops listening, which unticks and disables the checkbox. */
  refusal: ListeningRefusalCode | null
}

export function ListeningField({ checked, onCheckedChange, refusal }: ListeningFieldProps) {
  const id = useId()

  return (
    <div className="flex flex-col gap-2">
      <Field orientation="horizontal">
        <Checkbox
          id={id}
          checked={checked && refusal === null}
          disabled={refusal !== null}
          onCheckedChange={onCheckedChange}
        />
        <FieldContent>
          <FieldLabel htmlFor={id}>Start listening</FieldLabel>
          <FieldDescription>
            LiveCatch records every broadcast while listening is on.
          </FieldDescription>
        </FieldContent>
      </Field>
      {refusal !== null && (
        <p className="text-sm text-destructive">
          {upgradeText(refusal).title}.{' '}
          <NewTabLink to={paths.billing.getHref()}>Upgrade plan</NewTabLink>
        </p>
      )}
    </div>
  )
}
