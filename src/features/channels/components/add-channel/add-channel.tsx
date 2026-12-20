import { PlusIcon, XIcon } from 'lucide-react'
import { useId } from 'react'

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
import { Field, FieldLabel } from '@/components/ui/field.tsx'
import { Input } from '@/components/ui/input.tsx'
import { useIsMobile } from '@/hooks/use-mobile.ts'

export function AddChannel() {
  const isMobile = useIsMobile()
  return isMobile ? <AddChannelDrawer /> : <AddChannelDialog />
}

// The popups unmount their content when they close, so every way of closing drops the input.

function AddChannelDialog() {
  return (
    <Dialog>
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
        <ChannelLinkField />
        <DialogFooter>
          <DialogClose render={<Button variant="outline" className="h-10" />}>Cancel</DialogClose>
          <AddButton />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function AddChannelDrawer() {
  return (
    <Drawer showSwipeHandle>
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
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <ChannelLinkField />
        </div>
        <DrawerFooter>
          <AddButton />
          <DrawerClose render={<Button variant="outline" className="h-10" />}>Cancel</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

function ChannelLinkField() {
  const id = useId()
  return (
    <Field>
      <FieldLabel htmlFor={id}>Channel link</FieldLabel>
      <Input
        id={id}
        autoComplete="off"
        placeholder="Paste a TikTok or Douyin link"
        className="h-10"
      />
    </Field>
  )
}

// Does nothing yet: S2-9 adds saving.
function AddButton() {
  return (
    <Button type="button" className="h-10">
      Add channel
    </Button>
  )
}
