export type NotificationVariant = 'success' | 'error' | 'info' | 'warning'

export type Notification = {
  variant: NotificationVariant
  message: string
}
