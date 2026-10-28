import { Pencil, Trash2, Wrench } from "lucide-react";

function ServicesTable({ services, searchTerm, onEdit, onDelete }) {
  return (
    <div className="services-table-wrap">
      <table className="services-table">
        <thead>
          <tr>
            <th scope="col">Service</th>
            <th scope="col">Description</th>
            <th scope="col">Price</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {services.length === 0 ? (
            <tr>
              <td className="services-empty-cell" colSpan="4">
                {searchTerm
                  ? "No services match your search."
                  : "No services yet. Add your first service."}
              </td>
            </tr>
          ) : (
            services.map((service) => (
              <tr key={service.id}>
                <td>
                  <div className="service-name-cell">
                    <span className="service-name-icon">
                      <Wrench size={17} aria-hidden="true" />
                    </span>
                    <strong>{service.name}</strong>
                  </div>
                </td>
                <td className="service-description-cell">
                  {service.description}
                </td>
                <td>
                  <span className="service-price-badge">Set at checkout</span>
                </td>
                <td>
                  <div className="service-row-actions">
                    <button
                      className="service-edit-button"
                      type="button"
                      onClick={() => onEdit(service)}
                      aria-label={"Edit " + service.name}
                    >
                      <Pencil size={15} aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      className="service-delete-button"
                      type="button"
                      onClick={() => onDelete(service)}
                      aria-label={"Delete " + service.name}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default ServicesTable;
