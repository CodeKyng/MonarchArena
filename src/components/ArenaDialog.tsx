import type { ReactNode } from "react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"

export function ArenaDialog({title,close,children}:{title:ReactNode;close:()=>void;children:ReactNode}){
  return <Dialog open onOpenChange={open=>{if(!open)close()}}>
    <DialogContent className="arena-modal max-h-[88dvh] overflow-y-auto border border-[#594566] bg-[#19131f] p-6 text-stone-100 shadow-2xl sm:max-w-md">
      <DialogTitle className="pr-7 text-xl font-semibold leading-tight">{title}</DialogTitle>
      {children}
    </DialogContent>
  </Dialog>
}
