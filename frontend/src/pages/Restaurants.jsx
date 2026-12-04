import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import Loader from "../components/Loader.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Pagination from "../components/Pagination.jsx";

function Restaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [searchText, setSearchText] = useState(""); // what is typed in the box
  const [search, setSearch] = useState(""); // what was actually searched
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    const params = new URLSearchParams();
    params.set("page", page);
    params.set("limit", 6);
    if (search) {
      params.set("search", search);
    }

    api("/restaurants?" + params.toString())
      .then((data) => {
        if (!cancelled) {
          setRestaurants(data.items);
          setPages(data.pages);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    // if the page changes before the answer arrives, ignore the old answer
    return () => {
      cancelled = true;
    };
  }, [page, search, reloadKey]);

  function handleSearch(event) {
    event.preventDefault();
    setPage(1);
    setSearch(searchText.trim());
  }

  function handleClear() {
    setSearchText("");
    setSearch("");
    setPage(1);
  }

  return (
    <div>
      <h1>Restaurants</h1>

      <form className="search-bar" onSubmit={handleSearch}>
        <input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search by name or cuisine"
        />
        <button className="btn btn-inline" type="submit">
          Search
        </button>
        {search && (
          <button
            className="btn btn-inline btn-secondary"
            type="button"
            onClick={handleClear}
          >
            Clear
          </button>
        )}
      </form>

      <ErrorMessage message={error} onRetry={() => setReloadKey(reloadKey + 1)} />

      {loading ? (
        <Loader />
      ) : restaurants.length === 0 && !error ? (
        <EmptyState message="No restaurants found" />
      ) : (
        <div className="grid">
          {restaurants.map((r) => (
            <Link key={r.id} to={"/restaurants/" + r.id} className="restaurant-link">
              <div className="item-card">
                <h3>{r.name}</h3>
                <p className="muted">{r.cuisine}</p>
                <p>{r.description}</p>
                <p className="muted">{r.address}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      <Pagination page={page} pages={pages} onChange={setPage} />
    </div>
  );
}

export default Restaurants;