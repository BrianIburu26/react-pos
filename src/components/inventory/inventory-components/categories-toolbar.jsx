import { Search } from "lucide-react";

function CategoriesToolbar({ searchTerm, onSearchChange }) {
  return (
    <div className="categories-toolbar">
      <label className="categories-search">
        <Search size={18} aria-hidden="true" />
        <span className="visually-hidden">Search categories</span>
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search categories"
        />
      </label>
      <p>Categories assigned to products must be cleared before deletion.</p>
    </div>
  );
}

export default CategoriesToolbar;
