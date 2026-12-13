import { useCallback, useState } from "react";
import type { WorkspaceElement } from "@open-ent/client";

export const useUploadDocuments = () => {
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  /** Documents choisis dans l'espace documentaire (« Mes documents »). */
  const [workspaceDocuments, setWorkspaceDocuments] = useState<
    WorkspaceElement[]
  >([]);

  const handleFilesChange = useCallback((files: File[]) => {
    setUploadedFiles(files);
  }, []);

  /** Ajoute les documents choisis, sans doublon (un même document choisi deux fois n'est déposé qu'une fois). */
  const addWorkspaceDocuments = useCallback((documents: WorkspaceElement[]) => {
    setWorkspaceDocuments((current) => {
      const known = new Set(current.map((doc) => doc._id));
      return [
        ...current,
        ...documents.filter((doc) => doc._id && !known.has(doc._id)),
      ];
    });
  }, []);

  const removeWorkspaceDocument = useCallback((documentId?: string) => {
    setWorkspaceDocuments((current) =>
      current.filter((doc) => doc._id !== documentId),
    );
  }, []);

  const clearFiles = useCallback(() => {
    setUploadedFiles([]);
    setWorkspaceDocuments([]);
  }, []);

  return {
    uploadedFiles,
    handleFilesChange,
    workspaceDocuments,
    addWorkspaceDocuments,
    removeWorkspaceDocument,
    clearFiles,
  };
};
