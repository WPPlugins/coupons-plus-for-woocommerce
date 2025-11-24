import {NumericOptions} from "../tiers";

export type NumberFieldType = Omit<NumericOptions['type'], 'range'> | 'range.minimum' | 'range.maxmimum' | 'text';
export const lastChanged: Partial<{ id?: string, numberId: string, fieldType: NumberFieldType }> = {numberId: '', fieldType: ''}