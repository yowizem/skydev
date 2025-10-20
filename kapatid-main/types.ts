// types/index.ts
export interface Resident {
  id: string;
  barangay_id: string;
  resident_unique_id: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  suffix?: string;
  gender: string;
  email: string;
  birth_date: string;
  civil_status: string;
  address: string;
  birth_place?: string;
  residence_since?: string;
  contact_number: string;
  blood_type?: string;
  nationality?: string;
  is_voter: boolean;
  occupation?: string;
  profile_picture_url?: string;
  role: string;
  verification_status: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
}

export interface Barangay {
  id: string;
  name: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface BarangayStatsProps {
  barangayId: string;
}
export interface UserData {
  idNumber: string;
  profilePic: string;
  lastName: string;
  firstName: string;
  middleName: string;
  birthDate: string;
  address: string;
  gender: string;
  civilStatus: string;
  birthPlace: string;
  issueDate: string;
  bloodType: string;
  nationality: string;
}
