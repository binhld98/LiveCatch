import { zodResolver } from '@hookform/resolvers/zod'
import { debounce } from 'es-toolkit'
import { type ChangeEvent, useEffect, useId, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'

import { Field, FieldLabel } from '@/components/ui/field.tsx'
import { Input } from '@/components/ui/input.tsx'
import { useChannelPreview } from '@/features/channels/api/get-channel-preview.ts'
import { findChannelLink } from '@/features/channels/utils/find-channel-link.ts'
import { getListeningRefusal } from '@/features/channels/utils/listening-refusal.ts'
import { usePlanUsage } from '@/lib/plan-usage.ts'

import { ChannelLookup } from './channel-lookup.tsx'
import { ListeningField } from './listening-field.tsx'

const addChannelSchema = z.object({
  link: z
    .string()
    .refine((text) => findChannelLink(text) !== null, 'Paste a TikTok or Douyin link.'),
  startListening: z.boolean(),
})

type AddChannelValues = z.infer<typeof addChannelSchema>

const typingPauseMs = 500

export function AddChannelForm() {
  const id = useId()
  const {
    control,
    register,
    getValues,
    setValue,
    trigger,
    clearErrors,
    formState: { errors },
  } = useForm<AddChannelValues>({
    resolver: zodResolver(addChannelSchema),
    defaultValues: { link: '', startListening: true },
  })
  // The link being looked up. Null shows nothing below the box.
  const [link, setLink] = useState<string | null>(null)
  const { data: preview, isError: lookupFailed } = useChannelPreview({
    link: link ?? '',
    queryConfig: { enabled: link !== null },
  })
  const { data: usage } = usePlanUsage()
  // Until the plan loads, the choice stays open and the server decides.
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
    // New input clears what shows below the box. Dropping the old link cancels its request.
    setLink(null)
    clearErrors('link')
    lookUpAfterPause.cancel()
    if ((event.nativeEvent as InputEvent).inputType === 'insertFromPaste') {
      void lookUp()
    } else {
      lookUpAfterPause()
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <Field>
        <FieldLabel htmlFor={id}>Channel link</FieldLabel>
        <Input
          id={id}
          autoComplete="off"
          placeholder="Paste a TikTok or Douyin link"
          className="h-10"
          {...register('link', { onChange: handleChange })}
        />
        {errors.link && <p className="text-sm text-destructive">{errors.link.message}</p>}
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
    </div>
  )
}
