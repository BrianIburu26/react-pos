import { useState } from "react";
import { Plus } from "lucide-react";
import usePosData from "../../contexts/use-pos-data";
import ServiceDialog from "./inventory-components/service-dialog";
import ServiceDeleteDialog from "./inventory-components/service-delete-dialog";
import ServiceStats from "./inventory-components/service-stats";
import ServicesSearch from "./inventory-components/services-search";
import ServicesTable from "./inventory-components/services-table";
import DataExchangeTools from "../data-exchange/data-exchange-tools";
import DataImportDialog from "../data-exchange/data-import-dialog";

function InventoryServices() {
  const {
    services, sales, addService, updateService, removeService,
    importWorkspaceRecords, businessSettings, dataError,
  } = usePosData();
  const [searchTerm, setSearchTerm] = useState("");
  const [serviceToEdit, setServiceToEdit] = useState(null);
  const [serviceToDelete, setServiceToDelete] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [isImportOpen, setIsImportOpen] = useState(false);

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

  async function handleSaveService(serviceDetails) {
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
      const savedService = await updateService(serviceDetails);
      if (!savedService) return;
      setNotice(`${savedService.name} has been updated.`);
    } else {
      const savedService = await addService({
        id: crypto.randomUUID(),
        ...serviceDetails,
      });
      if (!savedService) return;
      setNotice(`${savedService.name} has been added.`);
    }

    closeServiceDialog();
  }

  async function handleConfirmDelete() {
    if (!serviceToDelete) return;

    const removed = await removeService(serviceToDelete.id);
    if (!removed) return;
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

        <div className="services-header-actions">
          <DataExchangeTools
            entity="services"
            records={services}
            businessName={businessSettings.businessName}
            currencySymbol={businessSettings.currencySymbol}
            onImport={() => setIsImportOpen(true)}
            compact
          />
          <button
            className="inventory-add-button services-add-button"
            type="button"
            onClick={openAddDialog}
          >
            <Plus size={17} aria-hidden="true" />
            Add service
          </button>
        </div>
      </header>

      {isImportOpen && (
        <DataImportDialog
          entity="services"
          existingRecords={services}
          dataError={dataError}
          onClose={() => setIsImportOpen(false)}
          onImport={(records) => importWorkspaceRecords("services", records)}
        />
      )}

      <ServiceStats
        catalogCount={services.length}
        soldLineCount={serviceSalesCount}
      />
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

      <ServicesSearch searchTerm={searchTerm} onSearchChange={setSearchTerm} />
      <ServicesTable
        services={visibleServices}
        searchTerm={searchTerm}
        onEdit={openEditDialog}
        onDelete={setServiceToDelete}
      />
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
