import { useEffect, useState } from "react";
import { TestApiResponse } from "@/types/testApi.types";
import { Box, Typography, IconButton, Chip, Stack, Button, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import AddApiModal from "../AddApiModal";
import { Parameter } from "@/types/testAction.types";
import { deleteTestApi, updateTestApi } from "@/api/testApi.api";
import { toast } from "react-toastify";
import { Delete } from "@mui/icons-material";

interface ApiToolBoxPanelProps {
    apis: TestApiResponse[];
    actionParameters: Parameter[];
    onApiUpdate: (updatedApis: TestApiResponse[]) => void;
}

export default function ApiToolBoxPanel({ apis, actionParameters, onApiUpdate }: ApiToolBoxPanelProps) {
    const [selectedApi, setSelectedApi] = useState<TestApiResponse | null>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [apiData, setApiData] = useState<TestApiResponse[]>(apis);
    const [deleteDialog, setDeleteDialog] = useState<{
        open: boolean;
        api: TestApiResponse | null;
    }>({ open: false, api: null });

    useEffect(() => {
        setApiData(apis);
    }, [apis]);

    const handleEdit = (api: TestApiResponse) => {
        setSelectedApi(api);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        setSelectedApi(null);
    };

    const handleUpdateApi = async (updatedApi: any) => {
        try {
            updatedApi.context = selectedApi?.context || "";
            updatedApi._id = selectedApi?._id || "";
            const response = await updateTestApi(updatedApi);
            if (response.status === 200 && response.data) {
                toast.success("API updated successfully");
                setApiData((prevApis) =>
                    prevApis.map((api) =>
                        api._id === response.data?._id ? response.data : api
                    )
                );
                onApiUpdate(
                    apiData.map((api) =>
                        api._id === response.data?._id ? response.data! : api
                    )
                );
                handleCloseModal();
            } else {
                toast.error(`Failed to update API`);
            }
        } catch (error) {
            toast.error(`Error updating API: ${error}`);
        }
    }

    const handleDeleteClick = (api: TestApiResponse) => {
        setDeleteDialog({ open: true, api });
    };

    const handleCancelDelete = () => {
        setDeleteDialog({ open: false, api: null });
    };

    const handleConfirmDelete = async () => {
        if (!deleteDialog.api) return;

        try {
            const response = await deleteTestApi(deleteDialog.api);
            if (response.status === 200) {
                toast.success("API deleted successfully");
                setApiData((prevApis) =>
                    prevApis.filter((a) => a._id !== deleteDialog.api?._id)
                );
                onApiUpdate(
                    apiData.filter((a) => a._id !== deleteDialog.api?._id)
                );
            } else {
                toast.error(`Failed to update API`);
            }
        } catch (error) {
            toast.error(`Error updating API: ${error}`);
        }
        handleCancelDelete();
    }


    const getMethodColor = (method: string): "success" | "info" | "warning" | "error" | "default" => {
        switch (method.toUpperCase()) {
            case "GET":
                return "success";
            case "POST":
                return "info";
            case "PUT":
            case "PATCH":
                return "warning";
            case "DELETE":
                return "error";
            default:
                return "default";
        }
    };

    return (
        <Box sx={{ width: '100%', p: 1 }}>
            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                API List
            </Typography>
            <Stack spacing={1.5}>
                {apiData.length === 0 && (
                    <Typography color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                        No APIs available.
                    </Typography>
                )}
                {apiData.map((api, idx) => (
                    <Box
                        key={api._id || idx}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            p: 1.5,
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 1,
                            bgcolor: 'background.paper',
                            '&:hover': {
                                bgcolor: 'action.hover',
                                boxShadow: 1,
                            },
                            cursor: 'pointer',
                        }}
                        onClick={() => handleEdit(api)}
                    >
                        <Chip
                            label={api.method.toUpperCase()}
                            color={getMethodColor(api.method)}
                            size="small"
                            sx={{ fontWeight: 700, minWidth: 70 }}
                        />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.25 }}>
                                {api.apiName}
                            </Typography>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{
                                    display: 'block',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                {api.url}
                            </Typography>
                        </Box>
                        <IconButton
                            size="small"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleEdit(api);
                            }}
                            sx={{
                                ":hover":{
                                    color: 'info.main'
                                }
                            }}
                        >
                            <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                            size="small"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteClick(api);
                            }}
                            sx={{
                                ":hover":{
                                    color: "error.main"
                                }
                            }}
                        >
                            <Delete fontSize="small" />
                        </IconButton>
                    </Box>
                ))}
            </Stack>
            <AddApiModal
                open={modalOpen}
                onClose={handleCloseModal}
                api={selectedApi}
                ariaLabelledby="Update API"
                ariaDescribedby="Update existing API details"
                onApiAdd={handleUpdateApi}
                parameters={actionParameters}
            />

            <Dialog open={deleteDialog.open} onClose={handleCancelDelete}>
                <DialogTitle>Delete API - {deleteDialog.api?.apiName}?</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="warning.main" sx={{ mb: 1 }}>
                        ⚠️ Warning: If this API is used in any action, it may cause failures.
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Are you sure you want to continue?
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
