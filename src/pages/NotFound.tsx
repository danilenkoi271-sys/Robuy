import { Link } from "react-router-dom";
export default function NotFound() {
  return (
    <section className="wrap pt-48 pb-40">
      <h1 className="display text-8xl md:text-[200px]">404</h1>
      <p className="mt-6 text-mute">That page doesn't exist.</p>
      <Link to="/" className="btn btn-ink mt-8">Back home</Link>
    </section>
  );
}
