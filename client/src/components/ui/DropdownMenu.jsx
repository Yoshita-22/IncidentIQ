import * as RadixDropdownMenu from "@radix-ui/react-dropdown-menu";
import { cn } from "../../lib/cn.js";

export function DropdownMenu({ trigger, align = "end", children }) {
  return (
    <RadixDropdownMenu.Root>
      <RadixDropdownMenu.Trigger asChild>{trigger}</RadixDropdownMenu.Trigger>
      <RadixDropdownMenu.Portal>
        <RadixDropdownMenu.Content
          align={align}
          sideOffset={6}
          className="z-50 min-w-[11rem] rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
        >
          {children}
        </RadixDropdownMenu.Content>
      </RadixDropdownMenu.Portal>
    </RadixDropdownMenu.Root>
  );
}

export function DropdownMenuItem({ onSelect, className, children }) {
  return (
    <RadixDropdownMenu.Item
      onSelect={onSelect}
      className={cn(
        "cursor-pointer select-none rounded-md px-3 py-2 text-sm text-slate-700 outline-none data-[highlighted]:bg-slate-100",
        className
      )}
    >
      {children}
    </RadixDropdownMenu.Item>
  );
}

export default DropdownMenu;
