import { Card, IconButton, Image, Tooltip } from "@open-ent/react";
import {
  IconClose,
  IconLandscape,
  IconMic,
  IconPaperclip,
  IconTextPage,
  IconVideo,
} from "@open-ent/react/icons";
import { DocumentHelper } from "@open-ent/client";
import { useTranslation } from "react-i18next";
import type { ReactNode } from "react";

interface DepositFileCardProps {
  name: string;
  /** Type MIME du fichier (ex. « video/mp4 »). */
  contentType?: string;
  /** Extension, pour les types que le MIME ne suffit pas à reconnaître. */
  extension?: string;
  /** Taille déjà formatée (ex. « 12,4 Mo »). */
  weight?: string;
  /** Aperçu à afficher pour une image ; sinon une icône du type de fichier. */
  previewSrc?: string;
  onDelete: () => void;
}

const roleVisuals: Record<string, { icon: ReactNode; color: string }> = {
  img: {
    icon: <IconLandscape width={22} height={22} />,
    color: "bg-green-200",
  },
  video: { icon: <IconVideo width={22} height={22} />, color: "bg-purple-200" },
  audio: { icon: <IconMic width={22} height={22} />, color: "bg-red-200" },
  pdf: { icon: ".PDF", color: "bg-red-200" },
  doc: { icon: ".DOC", color: "bg-blue-200" },
  txt: { icon: ".TXT", color: "bg-blue-200" },
  xls: { icon: ".XLS", color: "bg-green-200" },
  csv: { icon: ".CSV", color: "bg-orange-200" },
  ppt: { icon: ".PPT", color: "bg-red-200" },
  zip: { icon: ".ZIP", color: "bg-gray-300" },
  md: { icon: ".MD", color: "bg-blue-200" },
  unknown: {
    icon: <IconTextPage width={22} height={22} />,
    color: "bg-gray-300",
  },
};

/**
 * Carte d'un fichier à déposer, sur le modèle de l'UploadCard du socle, mais dont la vignette dépend
 * du type de fichier : l'UploadCard affiche une icône d'image pour tout fichier qui n'est pas une
 * image (ex. une vidéo mp4 apparaissait comme une image).
 */
export const DepositFileCard = ({
  name,
  contentType,
  extension,
  weight,
  previewSrc,
  onDelete,
}: DepositFileCardProps) => {
  const { t } = useTranslation();
  const role = DocumentHelper.role(contentType ?? "", false, extension);
  const visual = roleVisuals[role] ?? {
    icon: <IconPaperclip width={22} height={22} />,
    color: "bg-gray-300",
  };

  return (
    <Card className="card-upload" isClickable={false} isSelectable={false}>
      <Card.Body>
        <div className="card-image" data-file-role={role}>
          {previewSrc ? (
            <Image
              alt=""
              src={previewSrc}
              width="48"
              objectFit="cover"
              className="rounded"
              style={{ aspectRatio: 1 / 1 }}
            />
          ) : (
            <div
              className={`rounded d-flex align-items-center justify-content-center small fw-bold ${visual.color}`}
              style={{ width: 48, height: 48 }}
              aria-hidden="true"
            >
              {visual.icon}
            </div>
          )}
        </div>
        <div className="text-truncate">
          <Card.Text>{name}</Card.Text>
          <Card.Text className="caption">
            <em>
              {contentType}
              {weight && ` - ${weight}`}
            </em>
          </Card.Text>
        </div>
        <div className="ms-auto">
          <Tooltip message={t("tiptap.tooltip.upload.delete")} placement="top">
            <IconButton
              icon={<IconClose />}
              variant="ghost"
              aria-label={t("tiptap.tooltip.upload.delete")}
              color="tertiary"
              onClick={onDelete}
            />
          </Tooltip>
        </div>
      </Card.Body>
    </Card>
  );
};
