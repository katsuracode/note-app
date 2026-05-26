import { createContext, useContext, useEffect, useState } from 'react'
import type { Notification, NotificationVariant } from '../types/notification'

type NotificationContextType = {
  notification: Notification | null
  showNotification: (variant: NotificationVariant, message: string) => void
}

const NotificationContext = createContext<NotificationContextType | null>(null)

const useNotification = () => {
  const context = useContext(NotificationContext)

  if (!context)
    throw new Error('useNotificationはNotificationProvider内で使用してください')

  return context
}

const NotificationProvider = ({ children }: React.PropsWithChildren) => {
  const [notification, setNotification] = useState<Notification | null>(null)

  const showNotification = (variant: NotificationVariant, message: string) => {
    setNotification({ variant, message })
  }

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null)
      }, 3000)

      return () => clearTimeout(timer)
    }
  }, [notification])

  const value = { notification, showNotification }

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  )
}

export { NotificationProvider, useNotification }
