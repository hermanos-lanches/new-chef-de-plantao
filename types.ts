export enum UserRole {
  FREELANCER = 'FREELANCER',
  RESTAURANT = 'RESTAURANT',
}

export enum JobRole {
  CHEF = 'Chef de Cozinha',
  COOK = 'Cozinheiro',
  WAITER = 'Garçom/Garçonete',
  BARTENDER = 'Bartender',
  CASHIER = 'Caixa',
  CLEANING = 'Limpeza/Manutenção',
}

export enum JobStatus {
  OPEN = 'OPEN',
  FILLED = 'FILLED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum ApplicationStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
}

export enum KYCStatus {
  PENDING = 'PENDING',
  SUBMITTED = 'SUBMITTED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  rating: number;
  ratingCount: number;
  // Freelancer specific
  skills?: JobRole[];
  kycStatus?: KYCStatus;
  location?: { lat: number; lng: number };
  // Restaurant specific
  subscriptionActive?: boolean;
  address?: string;
  companyName?: string;
}

export interface Job {
  id: string;
  restaurantId: string;
  restaurantName: string;
  role: JobRole;
  description: string;
  date: string; // ISO string
  startTime: string;
  endTime: string;
  hourlyRate: number;
  isUrgent: boolean; // SOS
  location: { lat: number; lng: number; address: string };
  status: JobStatus;
  distance?: number; // Calculated on frontend
  assignedFreelancerId?: string;
  checkInTime?: string;
  checkOutTime?: string;
}

export interface Application {
  id: string;
  jobId: string;
  freelancerId: string;
  freelancerName: string;
  freelancerRating: number;
  freelancerAvatar: string;
  status: ApplicationStatus;
  appliedAt: string;
}
