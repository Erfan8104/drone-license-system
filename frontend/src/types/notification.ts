export interface Notification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  relatedApplicationId: string | null;
  createdAt: string;
}
