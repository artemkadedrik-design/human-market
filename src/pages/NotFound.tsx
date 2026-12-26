import { Link } from 'react-router-dom'

export default function NotFound({ message = 'This page does not exist.' }: { message?: string }) {
  return (
    <div className="container-x grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <p className="text-8xl font-semibold text-lime">404</p>
        <p className="mt-4 text-xl">{message}</p>
        <Link to="/" className="btn btn-primary mt-8">
          Back to home
        </Link>
      </div>
    </div>
  )
}
