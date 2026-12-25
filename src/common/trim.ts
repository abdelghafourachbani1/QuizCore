import { Transform } from 'class-transformer';

// Retire les espaces avant validation : "   " devient "" et @IsNotEmpty le refuse
export const Trim = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  );
