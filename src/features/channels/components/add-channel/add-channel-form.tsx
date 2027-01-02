import { zodResolver } from '@hookform/resolvers/zod'
import { cn } from 'cn'
import { debounce, noop } from 'es-toolkit'
import { type ChangeEvent, type ReactNode, useEffect, useId, useState } from 'react'
import { Controller, FormProvider, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'

import { Field, FieldLabel } from '@/components/ui/field.tsx'
import { Input } from '@/components/ui/input.tsx'
import { useAddChannel } from '@/features/channels/api/add-channel.ts'
import { useChannelPreview } from '@/features/channels/api/get-channel-preview.ts'
import { findChannelLink } from '@/features/channels/utils/find-channel-link.ts'
import { getListeningRefusal } from '@/features/channels/utils/listening-refusal.ts'
import { usePlanUsage } from '@/lib/plan-usage.ts'

import { ChannelLookup } from './channel-lookup.tsx'
import { ListeningField } from './listening-field.tsx'

const addChannelSchema = z.object({
  link: z.string().refine((text) => findChannelLink(text) !== null),
  startListening: z.boolean(),
})

type AddChannelValues = z.infer<typeof addChannelSchema>

const typingPauseMs = 500

type AddChannelFormProps = {
  onAdded: () => void
  className?: string
  children: ReactNode
}

export function AddChannelForm({ onAdded, className, children }: AddChannelFormProps) {
  const { t } = useTranslation()
  const id = useId()
  const form = useForm<AddChannelValues>({
    resolver: zodResolver(addChannelSchema),
    defaultValues: { link: '', startListening: true },
    // The box checks itself after a pause. Checking on every change would show the error mid-typing.
    reValidateMode: 'onSubmit',
  })
  const {
    control,
    register,
    getValues,
    setValue,
    trigger,
    clearErrors,
    handleSubmit,
    formState: { errors },
  } = form
  const add = useAddChannel()
  const [link, setLink] = useState<string | null>(null)
  const { data: preview, isError: lookupFailed } = useChannelPreview({
    link: link ?? '',
    queryConfig: { enabled: link !== null },
  })
  const { data: usage } = usePlanUsage()
  const refusal = usage ? getListeningRefusal(usage) : null

  async function lookUp() {
    const text = getValues('link')
    if (text.trim() === '') return
    const found = findChannelLink(text)
    if (found !== null) setValue('link', found)
    setLink(found)
    await trigger('link')
  }

  // lookUp only calls functions that keep their identity, so the first render's copy stays correct.
  const [lookUpAfterPause] = useState(() => debounce(lookUp, typingPauseMs))
  useEffect(() => () => lookUpAfterPause.cancel(), [lookUpAfterPause])

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setLink(null)
    clearErrors('link')
    add.reset()
    lookUpAfterPause.cancel()
    if ((event.nativeEvent as InputEvent).inputType === 'insertFromPaste') {
      void lookUp()
    } else {
      lookUpAfterPause()
    }
  }

  async function save({ startListening }: AddChannelValues) {
    if (link === null) {
      lookUpAfterPause.cancel()
      await lookUp()
      return
    }
    if (!preview || preview.isInList) return
    // Callback stays in mutateAsync: TanStack skips it if the dialog closes, so a late response won't close a new one.
    await add
      .mutateAsync(
        { link, startListening: startListening && refusal === null },
        { onSuccess: onAdded },
      )
      .catch(noop)
  }

  return (
    <FormProvider {...form}>
      <form className="contents" noValidate onSubmit={(event) => void handleSubmit(save)(event)}>
        <div className={cn('flex flex-col gap-3', className)}>
          <Field>
            <FieldLabel htmlFor={id}>{t('channels.addForm.link')}</FieldLabel>
            <Input
              id={id}
              autoComplete="off"
              placeholder={t('channels.addForm.linkPlaceholder')}
              className="h-10"
              {...register('link', { onChange: handleChange })}
            />
            {errors.link && (
              <p className="text-sm text-destructive">{t('channels.addForm.linkInvalid')}</p>
            )}
          </Field>
          {link !== null && <ChannelLookup preview={preview} failed={lookupFailed} />}
          {preview && !preview.isInList && (
            <Controller
              control={control}
              name="startListening"
              render={({ field }) => (
                <ListeningField
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  refusal={refusal}
                />
              )}
            />
          )}
          {add.isError && (
            <p className="text-sm text-destructive">{t('channels.addForm.addFailed')}</p>
          )}
        </div>
        {children}
      </form>
    </FormProvider>
  )
}
