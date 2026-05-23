"use client";

import { useState } from "react";
import { Check, ChevronsUpDown, Home } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { formatARS } from "@/common/helpers";

export type CabinOption = {
  id: string;
  name: string;
  basePrice: number;
  capacity: number;
};

interface CabinSelectProps {
  cabins: CabinOption[];
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
}

export function CabinSelect({ cabins, value, onChange, disabled }: CabinSelectProps) {
  const [open, setOpen] = useState(false);
  const selected = cabins.find((c) => c.id === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            "w-full justify-between font-normal h-9",
            !selected && "text-muted-foreground"
          )}
        >
          <span className="flex items-center gap-2 min-w-0">
            <Home className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate">
              {selected ? selected.name : "Seleccionar cabaña..."}
            </span>
          </span>
          <ChevronsUpDown className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command>
          <CommandInput placeholder="Buscar cabaña..." className="h-9" />
          <CommandList>
            <CommandEmpty>Sin resultados</CommandEmpty>
            <CommandGroup>
              {cabins.map((c) => (
                <CommandItem
                  key={c.id}
                  value={c.name}
                  onSelect={() => {
                    onChange(c.id);
                    setOpen(false);
                  }}
                  className="cursor-pointer"
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2">
                      <Check
                        className={cn(
                          "w-3.5 h-3.5",
                          value === c.id ? "opacity-100" : "opacity-0"
                        )}
                      />
                      <div>
                        <p className="text-sm font-medium">{c.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {c.capacity} personas · {formatARS(c.basePrice)}/noche
                        </p>
                      </div>
                    </div>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
