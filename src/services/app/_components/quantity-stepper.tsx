"use client";
import { MinusIcon, PlusIcon } from "lucide-react";
import { Button } from "@/lib/components/ui/button";

export function QuantityStepper({
  label,
  value,
  max,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  disabled?: boolean;
  onChange(value: number): void;
}) {
  return (
    <div className="ls-step" role="group" aria-label={`${label} 수량`}>
      <Button
        variant="plain"
        size="none"
        aria-label="수량 줄이기"
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <MinusIcon />
      </Button>
      <span aria-live="polite">{value}</span>
      <Button
        variant="plain"
        size="none"
        aria-label="수량 늘리기"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <PlusIcon />
      </Button>
    </div>
  );
}
