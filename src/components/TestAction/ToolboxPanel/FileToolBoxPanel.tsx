import { downloadFile } from "@/api/files.api";
import { fileDetailsResponse } from "@/types/files.types";
import { Delete, Download, InsertDriveFile } from "@mui/icons-material";
import {
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Stack,
    Tooltip,
    Typography,
} from "@mui/material";
import { useState } from "react";
import { toast } from "react-toastify";

interface FileToolBoxPanelProps {
    files: fileDetailsResponse[];
    onFileDelete?: (fileId: string) => Promise<void>;
    actionId: string;
}

// Helper to get file extension from contentType or filename
const getFileExtension = (contentType: string, filename: string): string => {
    // Try to extract from contentType first
    const mimeToExt: Record<string, string> = {
        "application/pdf": "PDF",
        "application/json": "JSON",
        "application/xml": "XML",
        "application/zip": "ZIP",
        "application/x-rar-compressed": "RAR",
        "application/msword": "DOC",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
        "application/vnd.ms-excel": "XLS",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "XLSX",
        "application/vnd.ms-powerpoint": "PPT",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation": "PPTX",
        "text/plain": "TXT",
        "text/html": "HTML",
        "text/css": "CSS",
        "text/javascript": "JS",
        "text/csv": "CSV",
        "image/jpeg": "JPG",
        "image/png": "PNG",
        "image/gif": "GIF",
        "image/svg+xml": "SVG",
        "image/webp": "WEBP",
        "video/mp4": "MP4",
        "audio/mpeg": "MP3",
    };

    if (mimeToExt[contentType]) {
        return mimeToExt[contentType];
    }

    // Fallback: extract from filename
    const ext = filename.split(".").pop()?.toUpperCase();
    return ext || "FILE";
};

// Helper to get chip color based on file type
const getFileTypeColor = (extension: string): "primary" | "secondary" | "success" | "error" | "warning" | "info" | "default" => {
    const colorMap: Record<string, "primary" | "secondary" | "success" | "error" | "warning" | "info" | "default"> = {
        PDF: "error",
        DOC: "primary",
        DOCX: "primary",
        XLS: "success",
        XLSX: "success",
        PPT: "warning",
        PPTX: "warning",
        TXT: "default",
        JSON: "info",
        XML: "info",
        CSV: "success",
        ZIP: "secondary",
        RAR: "secondary",
        JPG: "warning",
        PNG: "warning",
        GIF: "warning",
        SVG: "info",
        MP4: "error",
        MP3: "secondary",
    };
    return colorMap[extension] || "default";
};

// Helper to format file size
const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
};

// Helper to format date
const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};

export default function FileToolBoxPanel({
    files,
    onFileDelete,
    actionId
}: FileToolBoxPanelProps) {
    const [fileData, setFileData] = useState<fileDetailsResponse[]>(files);
    const [deleteDialog, setDeleteDialog] = useState<{
        open: boolean;
        file: fileDetailsResponse | null;
    }>({ open: false, file: null });
    const [downloading, setDownloading] = useState<string | null>(null);

    // Sync state when props change
    useState(() => {
        setFileData(files);
    });

    const handleDeleteClick = (file: fileDetailsResponse, e: React.MouseEvent) => {
        e.stopPropagation();
        setDeleteDialog({ open: true, file });
    };

    const handleCancelDelete = () => {
        setDeleteDialog({ open: false, file: null });
    };

    const onFileDownload = async (fileId: string, fileName: string): Promise<void> => {
        await downloadFile(fileId, actionId, fileName); // actionId and filename are not used in this context
    }

    const handleConfirmDelete = async () => {
        if (!deleteDialog.file || !onFileDelete) return;

        try {
            await onFileDelete(deleteDialog.file.fileDataId);
            setFileData((prev) => prev.filter((f) => f.id !== deleteDialog.file?.id));
        } catch (error) {
            toast.error(`Failed to delete file: ${error}`);
        }
        handleCancelDelete();
    };

    const handleDownload = async (file: fileDetailsResponse, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!onFileDownload) return;

        setDownloading(file.id);
        try {
            await onFileDownload(file.id, file.filename);
            toast.success(`Download started for "${file.filename}"`);
        } catch (error) {
            toast.error(`Failed to download file: ${error}`);
        } finally {
            setDownloading(null);
        }
    };

    return (
        <Box sx={{ width: "100%", p: 1 }}>
            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                Files
            </Typography>
            <Stack spacing={1.5}>
                {fileData.length === 0 && (
                    <Box
                        sx={{
                            textAlign: "center",
                            py: 4,
                            border: "1px dashed",
                            borderColor: "divider",
                            borderRadius: 1,
                        }}
                    >
                        <InsertDriveFile sx={{ fontSize: 40, color: "text.disabled", mb: 1 }} />
                        <Typography color="text.secondary">No files uploaded yet.</Typography>
                    </Box>
                )}
                {fileData.map((file) => {
                    const extension = getFileExtension(
                        file.metadata.contentType,
                        file.filename
                    );
                    const chipColor = getFileTypeColor(extension);

                    return (
                        <Box
                            key={file.id}
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1.5,
                                p: 1.5,
                                border: "1px solid",
                                borderColor: "divider",
                                borderRadius: 1,
                                bgcolor: "background.paper",
                                "&:hover": {
                                    bgcolor: "action.hover",
                                    boxShadow: 1,
                                },
                                transition: "all 0.2s ease-in-out",
                            }}
                        >
                            {/* File Type Chip */}
                            <Tooltip title={file.metadata.contentType}>
                                <Chip
                                    label={extension}
                                    color={chipColor}
                                    size="small"
                                    sx={{ fontWeight: 700, minWidth: 55 }}
                                />
                            </Tooltip>

                            {/* File Info */}
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Tooltip title={file.metadata.originalName || file.filename}>
                                    <Typography
                                        variant="body2"
                                        sx={{
                                            fontWeight: 600,
                                            mb: 0.25,
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                            whiteSpace: "nowrap",
                                        }}
                                    >
                                        {file.filename}
                                    </Typography>
                                </Tooltip>
                                <Stack
                                    direction="row"
                                    spacing={1}
                                    divider={
                                        <Typography variant="caption" color="text.disabled">
                                            •
                                        </Typography>
                                    }
                                >
                                    <Typography variant="caption" color="text.secondary">
                                        {formatFileSize(file.metadata.size)}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {formatDate(file.uploadDate)}
                                    </Typography>
                                </Stack>
                            </Box>

                            {/* Actions */}
                            <Stack direction="row" spacing={0.5}>
                                <Tooltip title="Download file">
                                    <IconButton
                                        size="small"
                                        onClick={(e) => handleDownload(file, e)}
                                        disabled={downloading === file.id || !onFileDownload}
                                        sx={{
                                            ":hover": {
                                                color: "info.main",
                                            },
                                        }}
                                    >
                                        <Download fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Delete file">
                                    <IconButton
                                        size="small"
                                        onClick={(e) => handleDeleteClick(file, e)}
                                        disabled={!onFileDelete}
                                        sx={{
                                            ":hover": {
                                                color: "error.main",
                                            },
                                        }}
                                    >
                                        <Delete fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            </Stack>
                        </Box>
                    );
                })}
            </Stack>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialog.open} onClose={handleCancelDelete}>
                <DialogTitle>Delete File</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                        Are you sure you want to delete{" "}
                        <strong>"{deleteDialog.file?.filename}"</strong>?
                    </Typography>
                    <Typography variant="body2" color="warning.main">
                        ⚠️ Warning: This action cannot be undone. If this file is used in any
                        test action, it may cause failures.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCancelDelete}>Cancel</Button>
                    <Button color="error" variant="contained" onClick={handleConfirmDelete}>
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
