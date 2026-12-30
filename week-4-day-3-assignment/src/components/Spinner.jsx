// A small loading message shared by all three components.
export default function Spinner({ text }) {
  return (
    <p className="loading" role="status">
      <span className="spinner" aria-hidden="true" />
      {text}
    </p>
  )
}
