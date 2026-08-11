import { Link } from "react-router-dom";

function Home() {
  return (
    <main className="hero">
      <div className="hero-content">
        <h1>
          Welcome to BookStore
        </h1>

        <p>
          Discover your next favorite book.
        </p>

        <Link
          to="/books"
          className="primary-btn"
        >
          Browse Books
        </Link>
      </div>
    </main>
  );
}

export default Home;