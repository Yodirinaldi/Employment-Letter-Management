/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Employee {
  nik: string; // National ID Number (Unique Key to prevent duplicate registration)
  name: string;
  placeOfBirth?: string;
  dateOfBirth?: string;
  gender?: 'Laki-laki' | 'Perempuan';
  address?: string;
  rt?: string;
  rw?: string;
  village?: string;
  district?: string;
  city?: string;
  province?: string;
  religion?: string;
  maritalStatus?: string;
  occupation?: string;
  ktpImageUrl?: string; // Opt base64 or stub
  createdAt: string;
}

export interface Contract {
  id: string;
  employeeNik: string; // Foreign key
  employeeName: string; // Denormalized for convenience
  companyName?: string; 
  position: string;
  department: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  durationMonths: number; // e.g. 6, 12, 24, or -1 for custom
  salary: number;
  notes?: string;
  status: 'Aktif' | 'Kritis' | 'Habis Kontrak' | 'Diperbarui'; // Calculated or stored
  elGeneratedDate?: string;
  elDownloadedDate?: string;
  elUploadedDate?: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  type: 'INFO' | 'WARNING' | 'SUCCESS' | 'ERROR';
  description: string;
}

export interface DashboardStats {
  totalEmployees: number;
  totalActiveContracts: number;
  criticalContracts: number; // Ending within 45 days
  expiredContracts: number;
}

export interface TemplatePlaceholderMapping {
  placeholder: string;
  param: string;
}

export interface CustomTemplate {
  id: string;
  name: string;
  content: string;
  mappings: TemplatePlaceholderMapping[];
  createdAt: string;
}
