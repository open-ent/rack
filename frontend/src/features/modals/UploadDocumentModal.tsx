import { Fragment, useState } from "react";
import {
  Modal,
  Button,
  useEdificeClient,
  Combobox,
  Dropzone,
} from "@open-ent/react";
import { Workspace } from "@open-ent/react/multimedia";
import { IconFolder } from "@open-ent/react/icons";
import { odeServices, type WorkspaceElement } from "@open-ent/client";
import { customSize } from "@open-ent/utilities";
import { useTranslation } from "react-i18next";
import { createPortal } from "react-dom";
import { useUploadActions } from "./hooks/useUploadActions";
import { UploadFilesDropzone } from "./components/UploadFilesDropzone";
import { SelectedRecipientItem } from "./components/SelectedRecipientItem";
import { NoRecipientItem } from "./components/NoRecipientItem";
import { DepositFileCard } from "./components/DepositFileCard";
import type { RecipientOption } from "./hooks/useUploadSearch";

const acceptedTypes = () => ["*"];

export const UploadDocumentModal = () => {
  const { appCode } = useEdificeClient();
  const { t } = useTranslation(appCode);

  const {
    searchInputValue,
    searchResults,
    isSearchLoading,
    hasSearchNoResults,
    searchMinLength,
    handleSearchInputChange,
    handleAddRecipient,
    isFormValid,
    handleFilesChange,
    workspaceDocuments,
    addWorkspaceDocuments,
    removeWorkspaceDocument,
    selectedRecipients,
    handleRemoveRecipient,
    handleSubmit,
    handleClose,
    isLoading,
  } = useUploadActions();

  // Choix dans l'espace documentaire : la fenêtre affiche le sélecteur du socle à la place du
  // formulaire (pas de seconde modale, qui fermerait la première au clic). Le formulaire reste
  // monté, masqué, pour garder les fichiers de l'ordinateur déjà ajoutés.
  const [isPickingWorkspace, setIsPickingWorkspace] = useState(false);
  const [pendingWorkspaceDocuments, setPendingWorkspaceDocuments] = useState<
    WorkspaceElement[]
  >([]);

  const openWorkspacePicker = () => {
    setPendingWorkspaceDocuments([]);
    setIsPickingWorkspace(true);
  };
  const closeWorkspacePicker = () => {
    setPendingWorkspaceDocuments([]);
    setIsPickingWorkspace(false);
  };
  const confirmWorkspacePicker = () => {
    addWorkspaceDocuments(
      pendingWorkspaceDocuments.filter((doc) => doc.eType === "file"),
    );
    closeWorkspacePicker();
  };
  const handleModalClose = () => {
    if (isPickingWorkspace) {
      closeWorkspacePicker();
    } else {
      handleClose();
    }
  };

  return createPortal(
    <Modal
      isOpen={true}
      onModalClose={handleModalClose}
      id="upload-document-modal"
      size="lg"
    >
      <Modal.Header onModalClose={handleModalClose}>
        {isPickingWorkspace
          ? t("rack.workspace.picker.title")
          : t("rack.upload")}
      </Modal.Header>

      <Modal.Body>
        {isPickingWorkspace && (
          <div data-testid="rack-upload-workspace-picker">
            <Workspace
              roles={null}
              multiple
              onSelect={setPendingWorkspaceDocuments}
              className="border rounded overflow-y-auto"
            />
          </div>
        )}
        <div
          className={
            isPickingWorkspace ? "d-none" : "d-flex flex-column gap-24"
          }
        >
          {/* Files Upload Section */}
          <div>
            <Dropzone multiple accept={acceptedTypes()}>
              <UploadFilesDropzone onFilesChange={handleFilesChange} />
            </Dropzone>
          </div>

          {/* Documents de l'espace documentaire */}
          <div className="d-flex flex-column gap-8">
            <div>
              <Button
                type="button"
                color="primary"
                variant="outline"
                leftIcon={<IconFolder />}
                onClick={openWorkspacePicker}
                data-testid="rack-upload-from-workspace"
              >
                {t("rack.workspace.picker.open")}
              </Button>
            </div>
            {workspaceDocuments.map((doc) => (
              <DepositFileCard
                key={doc._id}
                name={doc.name}
                contentType={doc.metadata?.["content-type"]}
                extension={doc.metadata?.extension}
                weight={customSize(doc.metadata?.size || 0, 1)}
                previewSrc={
                  doc.metadata?.["content-type"]?.startsWith("image")
                    ? (odeServices.workspace().getThumbnailUrl(doc) ??
                      undefined)
                    : undefined
                }
                onDelete={() => removeWorkspaceDocument(doc._id)}
              />
            ))}
          </div>

          {/* Recipients Section */}
          <div>
            <label className="fw-bold mb-8">{t("rack.selectRecipients")}</label>

            <Combobox
              data-testid="rack-upload-recipients-search"
              value={searchInputValue}
              placeholder={t("rack.search.recipients")}
              isLoading={isSearchLoading}
              noResult={hasSearchNoResults}
              options={searchResults}
              searchMinLength={searchMinLength}
              onSearchInputChange={handleSearchInputChange}
              onSearchResultsChange={(values) => {
                if (values.length > 0) {
                  handleAddRecipient(values[0].toString());
                }
              }}
              renderListItem={(option) => {
                const typedOption = option as RecipientOption;
                return (
                  <div className="d-flex align-items-center gap-8 small">
                    <strong>{typedOption.label}</strong>
                    {typedOption.profile && (
                      <strong
                        className={`user-profile-${typedOption.profile.toLowerCase()}`}
                      >
                        {t(typedOption.profile)}
                      </strong>
                    )}
                  </div>
                );
              }}
            />

            {/* Selected Recipients List */}
            {selectedRecipients.length >= 0 && (
              <div className="bg-white rounded-4 py-8 mt-24 border">
                {selectedRecipients.length > 0 ? (
                  selectedRecipients.map((recipient, index) => (
                    <Fragment key={`${recipient.type}-${recipient.id}`}>
                      <SelectedRecipientItem
                        recipient={recipient}
                        onRemove={handleRemoveRecipient}
                      />
                      {index < selectedRecipients.length - 1 && (
                        <hr className="my-8" />
                      )}
                    </Fragment>
                  ))
                ) : (
                  <NoRecipientItem />
                )}
              </div>
            )}
          </div>
        </div>
      </Modal.Body>

      {isPickingWorkspace ? (
        <Modal.Footer>
          <Button
            type="button"
            color="tertiary"
            variant="ghost"
            onClick={closeWorkspacePicker}
          >
            {t("rack.cancel")}
          </Button>
          <Button
            type="button"
            color="primary"
            onClick={confirmWorkspacePicker}
            disabled={pendingWorkspaceDocuments.length === 0}
            data-testid="rack-upload-workspace-picker-add"
          >
            {t("rack.workspace.picker.add", {
              count: pendingWorkspaceDocuments.length,
            })}
          </Button>
        </Modal.Footer>
      ) : (
        <Modal.Footer>
          <Button
            type="button"
            color="tertiary"
            variant="ghost"
            onClick={handleClose}
          >
            {t("rack.cancel")}
          </Button>
          <Button
            type="button"
            color="primary"
            onClick={handleSubmit}
            disabled={!isFormValid || isLoading}
            isLoading={isLoading}
          >
            {t("rack.upload")}
          </Button>
        </Modal.Footer>
      )}
    </Modal>,
    document.getElementById("portal") as HTMLElement,
  );
};
