import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div>
      <h1 className="font-serif text-4xl">That page is not in the hub</h1>
      <Link className="btn btn-primary mt-4" to="/">Back home</Link>
    </div>
  );
}
