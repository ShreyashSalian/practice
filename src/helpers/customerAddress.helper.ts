export interface CustomAddressBody {
  addressLine1: string;
  addressLine2: string | null;
  landMark: string | null;
  specialInstruction: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  addressType: string;
}
