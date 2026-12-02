function Pagination({ page, pages, onChange }) {
  // nothing to page through
  if (pages <= 1) {
    return null;
  }

  return (
    <div className="pagination">
      <button
        className="btn btn-inline"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Previous
      </button>

      <span>
        Page {page} of {pages}
      </span>

      <button
        className="btn btn-inline"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </button>
    </div>
  );
}

export default Pagination;