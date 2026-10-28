import { useState } from "react";
import { Search, Wrench, Pencil, Plus, Trash2 } from "lucide-react";
import usePosData from "../../contexts/use-pos-data";
import ServiceDialog from "./inventory-components/service-dialog";
import ServiceDeleteDialog from "./inventory-components/service-delete-dialog";

function InventoryServices() {
  const { services, sales, addService, updateService, removeService } =
    usePosData();
  const [searchTerm, setSearchTerm] = useState("");
  const [serviceToEdit, setServiceToEdit] = useState(null);
  const [serviceToDelete, setServiceToDelete] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const visibleServices = services.filter((service) =>
    `${service.name} ${service.description}`
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase()),
  );

  const serviceSalesCount = sales.reduce(
    (count, sale) =>
      count + sale.items.filter((item) => item.type === "service").length,
    0,
  );

  function openAddDialog() {
    setServiceToEdit(null);
    setFormError("");
    setIsFormOpen(true);
  }

  function openEditDialog(service) {
    setServiceToEdit(service);
    setFormError("");
    setIsFormOpen(true);
  }

  function closeServiceDialog() {
    setIsFormOpen(false);
    setServiceToEdit(null);
    setFormError("");
  }

  function handleSaveService(serviceDetails) {
    const duplicate = services.find(
      (service) =>
        service.id !== serviceDetails.id &&
        service.name.trim().toLowerCase() ===
          serviceDetails.name.trim().toLowerCase(),
    );

    if (duplicate) {
      setFormError("A service with this name already exists.");
      return;
    }

    if (serviceToEdit) {
      updateService(serviceDetails);
      setNotice(`${serviceDetails.name} has been updated.`);
    } else {
      addService({
        id: crypto.randomUUID(),
        ...serviceDetails,
      });
      setNotice(`${serviceDetails.name} has been added.`);
    }

    closeServiceDialog();
  }

  function handleConfirmDelete() {
    if (!serviceToDelete) return;

    removeService(serviceToDelete.id);
    setNotice(`${serviceToDelete.name} has been removed from the catalog.`);
    setServiceToDelete(null);
  }

  return (
    <section className="dashboard-panel services-panel">
      <header className="services-header">
        <div>
          <p className="services-eyebrow">INVENTORY · SERVICE CATALOG</p>
          <h2>Services</h2>
          <p className="services-description">
            Keep service names and descriptions ready for checkout. Set the
            price for each job when you make the sale.
          </p>
        </div>

        <button
          className="inventory-add-button services-add-button"
          type="button"
          onClick={openAddDialog}
        >
          <Plus size={17} aria-hidden="true" />
          Add service
        </button>
      </header>

      <div className="service-stat-grid">
        <article className="service-stat-card">
          <span className="service-stat-icon">
            <Wrench size={19} aria-hidden="true" />
          </span>
          <div>
            <span>Services in catalog</span>
            <strong>{services.length}</strong>
          </div>
        </article>

        <article className="service-stat-card">
          <span className="service-stat-icon service-stat-icon-sales">
            <Wrench size={19} aria-hidden="true" />
          </span>
          <div>
            <span>Service lines sold</span>
            <strong>{serviceSalesCount}</strong>
          </div>
        </article>
      </div>

      {notice && (
        <p className="service-notice" role="status">
          {notice}
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setNotice("")}
          >
            ×
          </button>
        </p>
      )}

      <label className="services-search">
        <Search size={18} aria-hidden="true" />
        <span className="visually-hidden">Search services</span>
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search by service name or description"
        />
      </label>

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
            {visibleServices.length === 0 ? (
              <tr>
                <td className="services-empty-cell" colSpan="4">
                  {searchTerm
                    ? "No services match your search."
                    : "No services yet. Add your first service."}
                </td>
              </tr>
            ) : (
              visibleServices.map((service) => (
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
                    <span className="service-price-badge">
                      Set at checkout
                    </span>
                  </td>
                  <td>
                    <div className="service-row-actions">
                      <button
                        className="service-edit-button"
                        type="button"
                        onClick={() => openEditDialog(service)}
                        aria-label={`Edit ${service.name}`}
                      >
                        <Pencil size={15} aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        className="service-delete-button"
                        type="button"
                        onClick={() => setServiceToDelete(service)}
                        aria-label={`Delete ${service.name}`}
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

      {isFormOpen && (
        <ServiceDialog
          key={serviceToEdit?.id ?? "new-service"}
          service={serviceToEdit}
          error={formError}
          onClose={closeServiceDialog}
          onSave={handleSaveService}
        />
      )}

      {serviceToDelete && (
        <ServiceDeleteDialog
          service={serviceToDelete}
          onCancel={() => setServiceToDelete(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </section>
  );
}

export default InventoryServices;