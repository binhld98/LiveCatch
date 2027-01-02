import { useId } from 'react'
import { useTranslation } from 'react-i18next'

import { Checkbox } from '@/components/ui/checkbox.tsx'
import { Field, FieldContent, FieldDescription, FieldLabel } from '@/components/ui/field.tsx'
import { paths } from '@/config/paths.ts'
import type { ListeningRefusalCode } from '@/types/api.ts'

import { NewTabLink } from './new-tab-link.tsx'

type ListeningFieldProps = {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  refusal: ListeningRefusalCode | null
}

export function ListeningField({ checked, onCheckedChange, refusal }: ListeningFieldProps) {
  const { t } = useTranslation()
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
          {t(`shared.upgradeTitle.${refusal}`)}.{' '}
          <NewTabLink to={paths.billing.getHref()}>{t('shared.actions.upgradePlan')}</NewTabLink>
        </p>
      )}
    </div>
  )
}
