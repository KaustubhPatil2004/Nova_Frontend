import { Button, Dialog, DialogActions } from "@mui/material";
import DialogTitle from "node_modules/@mui/material/DialogTitle/DialogTitle";

interface DeleteDialogProps {
    deleteDialog: {
        open: boolean;
        idx: number | null;
    };
    handleCancelDelete: () => void;
    handleConfirmDelete: () => void;
}

export default function DeleteDialog({
    deleteDialog,
    handleCancelDelete,
    handleConfirmDelete
}: DeleteDialogProps) {

    return (
        <Dialog open={deleteDialog.open} onClose={handleCancelDelete}>
            <DialogTitle>
                {`Delete statement #${deleteDialog.idx}?`}
            </DialogTitle>
            <DialogActions>
                <Button onClick={handleCancelDelete}>No</Button>
                <Button color="error" onClick={handleConfirmDelete}>Yes</Button>
            </DialogActions>
        </Dialog>
    )
}
