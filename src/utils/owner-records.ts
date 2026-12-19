import { useSyncExternalStore } from 'react';

export type SelectedFile = {
  name: string;
  uri: string;
};

export type VehicleRecord = {
  make: string;
  model: string;
  year: string;
  plate: string;
  color: string;
  seats: string;
  fuel: string;
  vin: string;
  insuranceExpiry: string;
  inspectionExpiry: string;
  mileage: string;
  photo: SelectedFile | null;
  registrationDocument: SelectedFile | null;
  insuranceDocument: SelectedFile | null;
};

export type DriverRecord = {
  lastName: string;
  firstName: string;
  birthDate: string;
  phone: string;
  address: string;
  licenseNumber: string;
  licenseExpiry: string;
  profilePhoto: SelectedFile | null;
  licensePhoto: SelectedFile | null;
  identityDocument: SelectedFile | null;
  criminalRecord: SelectedFile | null;
  experience: string;
  languages: string[];
};

export type FinanceTransaction = {
  id: string;
  type: 'income' | 'expense';
  date: string;
  category: string;
  amount: number;
  vehicle: string;
  details: string;
  paymentMethod: string;
};

type OwnerRecords = {
  vehicles: VehicleRecord[];
  drivers: DriverRecord[];
  transactions: FinanceTransaction[];
};

let records: OwnerRecords = { vehicles: [], drivers: [], transactions: [] };
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return records;
}

function updateRecords(next: OwnerRecords) {
  records = next;
  listeners.forEach((listener) => listener());
}

export function useOwnerRecords() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function addVehicleRecord(vehicle: VehicleRecord) {
  updateRecords({ ...records, vehicles: [...records.vehicles, vehicle] });
}

export function addDriverRecord(driver: DriverRecord) {
  updateRecords({ ...records, drivers: [...records.drivers, driver] });
}

export function addFinanceTransaction(transaction: FinanceTransaction) {
  updateRecords({ ...records, transactions: [transaction, ...records.transactions] });
}
