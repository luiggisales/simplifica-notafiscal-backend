import { Planos, StatusAssinatura } from '@prisma/client';

export interface SubscriptionResponse {
  asaasId: string;
  valor: number;
  ciclo: string;
  billingType: string;
  status: StatusAssinatura;
  descricao: string | null;
  nextDueDate: Date | null;
  paymentLink: string | null;
  createdAt: Date;
  updatedAt: Date;
  plano: Planos;
}

export interface PaginatedSubscriptionsResponse {
  data: SubscriptionResponse[];
  total: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}
