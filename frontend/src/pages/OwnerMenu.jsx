import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import Loader from "../components/Loader.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Pagination from "../components/Pagination.jsx";
import { formatMoney } from "../utils/format.js";

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  category: "",
  is_available: true,
};

function OwnerMenu() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingItem, setEditingItem] = useState(null); // null means "adding a new dish"
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    api("/owner/menu?page=" + page + "&limit=9")
      .then((data) => {
        if (!cancelled) {
          setItems(data.items);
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
  }, [page, reloadKey]);

  // one function for every input; checkboxes use "checked" instead of "value"
  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  function startEdit(item) {
    setEditingItem(item);
    setForm({
      name: item.name,
      description: item.description || "",
      price: String(item.price),
      category: item.category || "",
      is_available: item.is_available,
    });
    setFormError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setFormError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setNotice("");

    const name = form.name.trim();
    const price = Number(form.price);

    if (name === "") {
      setFormError("Dish name is required");
      return;
    }
    if (form.price === "" || isNaN(price) || price <= 0) {
      setFormError("Price must be a number greater than 0");
      return;
    }

    const values = {
      name: name,
      description: form.description.trim() || null,
      price: price,
      category: form.category.trim() || null,
      is_available: form.is_available,
    };

    setSaving(true);
    try {
      if (editingItem) {
        // send only the fields that changed
        const changes = {};
        if (values.name !== editingItem.name) {
          changes.name = values.name;
        }
        if (values.description !== (editingItem.description || null)) {
          changes.description = values.description;
        }
        if (values.price !== editingItem.price) {
          changes.price = values.price;
        }
        if (values.category !== (editingItem.category || null)) {
          changes.category = values.category;
        }
        if (values.is_available !== editingItem.is_available) {
          changes.is_available = values.is_available;
        }

        if (Object.keys(changes).length === 0) {
          setFormError("Nothing was changed");
          return;
        }

        await api("/owner/menu/" + editingItem.id, {
          method: "PUT",
          body: JSON.stringify(changes),
        });
        setNotice('"' + values.name + '" was updated');
      } else {
        await api("/owner/menu", {
          method: "POST",
          body: JSON.stringify(values),
        });
        setNotice('"' + values.name + '" was added to your menu');
      }

      setEditingItem(null);
      setForm(EMPTY_FORM);
      setReloadKey(reloadKey + 1);
    } catch (err) {
      // for example: "A dish with this name already exists in your menu"
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailability(item) {
    setActionError("");
    setNotice("");
    setBusyId(item.id);
    try {
      const updated = await api("/owner/menu/" + item.id + "/availability", {
        method: "PATCH",
        body: JSON.stringify({ is_available: !item.is_available }),
      });
      // replace just this dish in the list
      setItems(items.map((i) => (i.id === item.id ? updated : i)));
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <h1>Menu management</h1>

      <div className="section">
        <h3>{editingItem ? "Edit dish" : "Add a dish"}</h3>

        <ErrorMessage message={formError} />

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="name">Name</label>
              <input id="name" name="name" value={form.name} onChange={handleChange} maxLength={150} />
            </div>
            <div className="field">
              <label htmlFor="price">Price (Rs.)</label>
              <input id="price" name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} />
            </div>
            <div className="field">
              <label htmlFor="category">Category</label>
              <input id="category" name="category" value={form.category} onChange={handleChange} maxLength={100} />
            </div>
          </div>

          <div className="field">
            <label htmlFor="description">Description</label>
            <textarea id="description" name="description" value={form.description} onChange={handleChange} />
          </div>

          <div className="check-row">
            <input id="is_available" name="is_available" type="checkbox" checked={form.is_available} onChange={handleChange} />
            <label htmlFor="is_available">Available to order</label>
          </div>

          <div className="actions">
            <button className="btn btn-inline" type="submit" disabled={saving}>
              {saving ? "Saving..." : editingItem ? "Save changes" : "Add dish"}
            </button>
            {editingItem && (
              <button className="btn btn-inline btn-secondary" type="button" onClick={cancelEdit}>
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </div>

      {notice && <div className="notice">{notice}</div>}
      <ErrorMessage message={actionError} />
      <ErrorMessage message={error} onRetry={() => setReloadKey(reloadKey + 1)} />

      <h2>Your dishes</h2>

      {loading ? (
        <Loader />
      ) : items.length === 0 && !error ? (
        <EmptyState message="You have no dishes yet. Add your first one above." />
      ) : (
        <div className="grid">
          {items.map((item) => (
            <div key={item.id} className="item-card">
              <div className="order-head">
                <h3>{item.name}</h3>
                <span className={"badge " + (item.is_available ? "badge-delivered" : "badge-cancelled")}>
                  {item.is_available ? "Available" : "Unavailable"}
                </span>
              </div>
              <p className="muted">{item.category}</p>
              <p>{item.description}</p>
              <p className="price">{formatMoney(item.price)}</p>
              <div className="actions">
                <button className="btn btn-inline btn-secondary" onClick={() => startEdit(item)}>
                  Edit
                </button>
                <button
                  className="btn btn-inline"
                  disabled={busyId === item.id}
                  onClick={() => toggleAvailability(item)}
                >
                  {item.is_available ? "Mark unavailable" : "Mark available"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination page={page} pages={pages} onChange={setPage} />
    </div>
  );
}

export default OwnerMenu;