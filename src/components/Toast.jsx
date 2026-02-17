function Toast({ visible, message }) {
  return (
    <div className={`toast ${visible ? 'visible' : ''}`}>
      {message}
    </div>
  )
}

export default Toast
