import './index.css'

type SpinnerProps = {
  size?: 'small' | 'medium' | 'large'
}

function Spinner({ size = 'medium' }: SpinnerProps) {
  return (
    <div className={`spinner spinner--${size}`}>
      <div className='spinner__circle'></div>
    </div>
  )
}

export default Spinner
