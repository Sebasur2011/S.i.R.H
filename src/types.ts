export interface Vacancy {
  id: string;
  title: string;
  description: string;
  requirements: string;
  salary?: string;
  location: string;
  companyId: string;
  status: 'active' | 'inactive';
  createdAt: number;
}

export interface Application {
  id: string;
  vacancyId: string;
  applicantName: string;
  applicantEmail: string;
  cvText: string;
  score: number;
  category: "Cumple" | "No cumple";
  justification: string;
  appliedAt: number;
}
export interface Company {
  id: string;
  name: string;
  industry: string;
  location: string;
  website?: string;
  status: 'active' | 'inactive';
  createdAt: number;
}

export interface UserAdmin {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'recruiter';
  status: 'active' | 'inactive';
  lastLogin: number;
}
