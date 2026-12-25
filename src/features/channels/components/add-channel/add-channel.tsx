import { PlusIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import { useFormState } from 'react-hook-form'

import { Button } from '@/components/ui/button.tsx'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog.tsx'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer.tsx'
import { Spinner } from '@/components/ui/spinner.tsx'
import { useIsMobile } from '@/hooks/use-mobile.ts'

import { AddChannelForm } from './add-channel-form.tsx'

export function AddChannel() {
  const isMobile = useIsMobile()
  const [open, setOpen] = useState(false)
  const Popup = isMobile ? AddChannelDrawer : AddChannelDialog
  return <Popup open={open} onOpenChange={setOpen} />
}

type AddChannelPopupProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

// The popups unmount their content when they close, so every way of closing drops the input and the lookup.

function AddChannelDialog({ open, onOpenChange }: AddChannelPopupProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger render={<Button className="h-10" />}>
        <PlusIcon />
        Add channel
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="sm:max-w-lg">
        <DialogHeader className="flex-row items-center justify-between">
          <DialogTitle className="text-lg font-semibold">Add channel</DialogTitle>
          <DialogClose
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="-my-1.5 -mr-1.5"
                aria-label="Close"
              />
            }
          >
            <XIcon />
          </DialogClose>
        </DialogHeader>
        <AddChannelForm onAdded={() => onOpenChange(false)}>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" className="h-10" />}>Cancel</DialogClose>
            <AddButton />
          </DialogFooter>
        </AddChannelForm>
      </DialogContent>
    </Dialog>
  )
}

function AddChannelDrawer({ open, onOpenChange }: AddChannelPopupProps) {
  return (
    <Drawer showSwipeHandle open={open} onOpenChange={onOpenChange}>
      <DrawerTrigger render={<Button className="h-10" />}>
        <PlusIcon />
        Add channel
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=y]:[--drawer-content-max-height:85dvh]">
        <DrawerHeader className="flex-row items-center justify-between group-data-[swipe-axis=y]/drawer-popup:text-left">
          <DrawerTitle className="text-lg font-semibold">Add channel</DrawerTitle>
          <DrawerClose
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="-my-1.5 -mr-1.5"
                aria-label="Close"
              />
            }
          >
            <XIcon />
          </DrawerClose>
        </DrawerHeader>
        <AddChannelForm
          className="min-h-0 flex-1 overflow-y-auto p-4"
          onAdded={() => onOpenChange(false)}
        >
          <DrawerFooter>
            <AddButton />
            <DrawerClose render={<Button variant="outline" className="h-10" />}>Cancel</DrawerClose>
          </DrawerFooter>
        </AddChannelForm>
      </DrawerContent>
    </Drawer>
  )
}

// Reads the form around it, so each popup places the button where its own footer needs it.
function AddButton() {
  const { isSubmitting } = useFormState()

  return (
    <Button type="submit" className="h-10" disabled={isSubmitting}>
      {isSubmitting && <Spinner />}
      Add channel
    </Button>
  )
}
