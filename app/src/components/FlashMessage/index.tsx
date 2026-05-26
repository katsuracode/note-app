import { useNotification } from '../../context/NotificationContext'
import './index.css'

const FlashMessage = () => {
  const { notification } = useNotification()

  if (!notification) return null

  return (
    <div className={`flash-message flash-message--${notification.variant}`}>
      <span className='flash-message__text'>{notification.message}</span>
    </div>
  )
}

export default FlashMessage
