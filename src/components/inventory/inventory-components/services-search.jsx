import { Search } from "lucide-react";

function ServicesSearch({ searchTerm, onSearchChange }) {
  return (
    <label className="services-search">
      <Search size={18} aria-hidden="true" />
      <span className="visually-hidden">Search services</span>
      <input
        type="search"
        value={searchTerm}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search by service name or description"
      />
    </label>
  );
}

export default ServicesSearch;
