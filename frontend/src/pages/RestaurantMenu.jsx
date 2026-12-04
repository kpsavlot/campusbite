import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client.js";
import { useCart } from "../context/CartContext.jsx";
import Loader from "../components/Loader.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Pagination from "../components/Pagination.jsx";

function RestaurantMenu() {
  const { id } = useParams();
  const { cart, addItem, startNewCart } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [restaurantError, setRestaurantError] = useState("");

  const [dishes, setDishes] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [searchText, setSearchText] = useState("");
  const [minText, setMinText] = useState("");
  const [maxText, setMaxText] = useState("");
  const [filters, setFilters] = useState({ search: "", min: "", max: "" });
  const [filterError, setFilterError] = useState("");
  const [notice, setNotice] = useState("");

  // load the restaurant's details once
  useEffect(() => {
    setRestaurant(null);
    setRestaurantError("");
    api("/restaurants/" + id)
      .then((data) => setRestaurant(data))
      .catch((err) => setRestaurantError(err.message));
  }, [id]);

  // load the menu again whenever the page or the filters change
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    const params = new URLSearchParams();
    params.set("page", page);
    params.set("limit", 6);
    if (filters.search) {
      params.set("search", filters.search);
    }
    if (filters.min !== "") {
      params.set("min_price", filters.min);
    }
    if (filters.max !== "") {
      params.set("max_price", filters.max);
    }

    api("/restaurants/" + id + "/menu?" + params.toString())
      .then((data) => {
        if (!cancelled) {
          setDishes(data.items);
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

    return () => {
      cancelled = true;
    };
  }, [id, page, filters, reloadKey]);

  function handleApply(event) {
    event.preventDefault();
    setFilterError("");

    if (minText !== "" && maxText !== "" && Number(minText) > Number(maxText)) {
      setFilterError("Minimum price cannot be higher than maximum price");
      return;
    }

    setPage(1);
    setFilters({ search: searchText.trim(), min: minText, max: maxText });
  }

  function handleClear() {
    setSearchText("");
    setMinText("");
    setMaxText("");
    setFilterError("");
    setPage(1);
    setFilters({ search: "", min: "", max: "" });
  }

  function handleAdd(dish) {
    const restaurantInfo = { id: restaurant.id, name: restaurant.name };
    const added = addItem(restaurantInfo, dish);

    if (added) {
      setNotice(dish.name + " added to your cart");
      return;
    }

    // the cart holds dishes from another restaurant
    const ok = window.confirm(
      "Your cart has items from " +
        cart.restaurantName +
        ". Clear it and start a new cart with " +
        dish.name +
        "?"
    );
    if (ok) {
      startNewCart(restaurantInfo, dish);
      setNotice("New cart started with " + dish.name);
    }
  }

  if (restaurantError) {
    return (
      <div>
        <ErrorMessage message={restaurantError} />
        <Link to="/restaurants">Back to restaurants</Link>
      </div>
    );
  }

  if (!restaurant) {
    return <Loader />;
  }

  const filtersActive = filters.search || filters.min !== "" || filters.max !== "";

  return (
    <div>
      <Link className="back-link" to="/restaurants">
        &larr; All restaurants
      </Link>
      <h1>{restaurant.name}</h1>
      <p className="muted">
        {restaurant.cuisine} | {restaurant.address}
      </p>
      <p>{restaurant.description}</p>

      <form className="search-bar" onSubmit={handleApply}>
        <input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search dishes"
        />
        <input
          className="small"
          type="number"
          min="0"
          value={minText}
          onChange={(e) => setMinText(e.target.value)}
          placeholder="Min price"
        />
        <input
          className="small"
          type="number"
          min="0"
          value={maxText}
          onChange={(e) => setMaxText(e.target.value)}
          placeholder="Max price"
        />
        <button className="btn btn-inline" type="submit">
          Apply
        </button>
        {filtersActive && (
          <button
            className="btn btn-inline btn-secondary"
            type="button"
            onClick={handleClear}
          >
            Clear
          </button>
        )}
      </form>

      <ErrorMessage message={filterError} />
      {notice && <div className="notice">{notice}</div>}
      <ErrorMessage message={error} onRetry={() => setReloadKey(reloadKey + 1)} />

      {loading ? (
        <Loader />
      ) : dishes.length === 0 && !error ? (
        <EmptyState message="No dishes match your search" />
      ) : (
        <div className="grid">
          {dishes.map((dish) => (
            <div key={dish.id} className="item-card">
              <h3>{dish.name}</h3>
              <p className="muted">{dish.category}</p>
              <p>{dish.description}</p>
              <p className="price">Rs. {dish.price.toFixed(2)}</p>
              <button
                className="btn"
                disabled={!dish.is_available}
                onClick={() => handleAdd(dish)}
              >
                {dish.is_available ? "Add to cart" : "Unavailable"}
              </button>
            </div>
          ))}
        </div>
      )}

      <Pagination page={page} pages={pages} onChange={setPage} />
    </div>
  );
}

export default RestaurantMenu;