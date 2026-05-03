export type DashboardOverview = {
  totalUsers: number;
  totalEscorts: number;
  totalOrders: number;
  pendingEscortReviews: number;
  pendingComplaints: number;
};

export type BusinessDashboardOverview = {
  metrics: Array<{
    key: string;
    label: string;
    value: number;
    todayIncrease: number;
    icon: 'sales' | 'orders' | 'talents' | 'users' | 'distribution' | 'agents';
    tone: 'orange' | 'blue' | 'violet' | 'red';
  }>;
  comprehensiveTrend: Array<{
    date: string;
    users: number;
    talents: number;
    distributors: number;
  }>;
  salesTrend: Array<{
    date: string;
    amount: number;
  }>;
  serviceStats: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  cityDistribution: Array<{
    city: string;
    x: number;
    y: number;
    value: number;
  }>;
  orderStats: Array<{
    weekday: string;
    count: number;
  }>;
};
