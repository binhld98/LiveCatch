import { zodResolver } from '@hookform/resolvers/zod'
import { cn } from 'cn'
import { debounce, noop } from 'es-toolkit'
import { type ChangeEvent, type ReactNode, useEffect, useId, useState } from 'react'
import { Controller, FormProvider, useForm } from 'react-hook-form'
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
  link: z
    .string()
    .refine((text) => findChannelLink(text) !== null, 'Paste a TikTok or Douyin link.'),
  startListening: z.boolean(),
})

type AddChannelValues = z.infer<typeof addChannelSchema>

const typingPauseMs = 500

type AddChannelFormProps = {
  onAdded: () => void
  /** Styles the box around the fields. */
  className?: string
  /** The popup's footer, with the button that submits. */
  children: ReactNode
}

export function AddChannelForm({ onAdded, className, children }: AddChannelFormProps) {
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
    add.reset()
    lookUpAfterPause.cancel()
    if ((event.nativeEvent as InputEvent).inputType === 'insertFromPaste') {
      void lookUp()
    } else {
      lookUpAfterPause()
    }
  }

  async function save({ startListening }: AddChannelValues) {
    // Pressed before the typing pause ended, so nothing has been looked up yet.
    if (link === null) {
      lookUpAfterPause.cancel()
      await lookUp()
      return
    }
    // The lookup is running or failed, or found a channel already in the list. What's on screen says so.
    if (!preview || preview.isInList) return
    // In mutateAsync, not the hook: these callbacks are skipped once the dialog has closed, so a late
    // answer can't close a dialog opened since. The failure shows from add.isError.
    await add
      .mutateAsync(
        { link, startListening: startListening && refusal === null },
        { onSuccess: onAdded },
      )
      .catch(noop)
  }

  return (
    <FormProvider {...form}>
      {/* The form takes no box of its own, so the popup lays out the fields and the footer. */}
      <form className="contents" noValidate onSubmit={(event) => void handleSubmit(save)(event)}>
        <div className={cn('flex flex-col gap-3', className)}>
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
          {add.isError && (
            <p className="text-sm text-destructive">
              The channel couldn&apos;t be added. Try again.
            </p>
          )}
        </div>
        {children}
      </form>
    </FormProvider>
  )
}
