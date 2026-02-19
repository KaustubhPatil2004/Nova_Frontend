import { Box, Divider, Drawer, Fab, TextField, Tooltip, Typography } from "@mui/material";
import AddIcon from '@mui/icons-material/Add';
import { Delete, Help } from "@mui/icons-material";
import { useState } from "react";
interface AddRecipientDrawerProps {
    open: boolean;
    onClose: () => void;
    recipients?: string[];
    onAddRecipients: (emails: string[]) => void;
    onDeleteRecipient: (emails: string[]) => void;
}
export default function AddRecipientDrawer({ open, onClose, recipients, onAddRecipients, onDeleteRecipient }: AddRecipientDrawerProps) {
    const [newRecipientEmail, setNewRecipientEmail] = useState("");
    const addRecipient = async () => {
        if (!newRecipientEmail.trim()) {
            return;
        }
        const emailList = newRecipientEmail.split(',').map(email => email.trim()).filter(email => email);
        console.log("Adding recipients: ", emailList);
        onAddRecipients(emailList);
        setNewRecipientEmail("");
    }
    const deleteRecipient = async (email: string) => {
        const emailList = [email];
        console.log("Deleting recipient: ", emailList);
        onDeleteRecipient(emailList);
    }

    return (
        <Drawer anchor="right" open={open} onClose={onClose} sx={{ width: '400px', '& .MuiDrawer-paper': { width: '400px', padding: '20px', borderRadius: '8px 0px 0px 8px', background: '#fdfdfd' } }}>
            <Box display={"flex"} alignItems={"center"}>
                <Typography variant="h6" gutterBottom fontSize={18} color="Black" fontWeight={"bold"}>
                    Add Recipient Emails
                </Typography>
                <Tooltip title="Recipients will receive test suite execution reports. Separate multiple email addresses with commas." placement="top">
                    <Help color="action" fontSize="small" sx={{ ml: 1, mb: "6px" }} />
                </Tooltip>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 2 }}>
                <TextField
                    label="Email Address(es)"
                    variant="outlined"
                    type="text"
                    autoComplete="email"
                    value={newRecipientEmail}
                    placeholder="Enter one or more email addresses"
                    onChange={(e) => setNewRecipientEmail(e.target.value)}
                    sx={{
                        width: 'stretch',
                        height: '40px',
                        '& .MuiInputBase-root': {
                            height: '40px',
                            fontSize: '0.9rem',
                        },
                        '& .MuiInputLabel-root': {
                            fontSize: '0.9rem',
                            marginTop: '-5px',
                        },
                        '& .MuiInputLabel-shrink': {
                            marginTop: '0px',
                        }
                    }}
                />
                <Fab
                    color="primary"
                    aria-label="add"
                    size="small"
                    sx={{
                        width: '48px',
                    }}
                    onClick={addRecipient} 
                >
                    <AddIcon />
                </Fab>
            </Box>
            <Divider sx={{ my: 2 }} />
            <Box>
                <Typography variant="subtitle1" gutterBottom fontSize={16} color="Black" fontWeight={"bold"}>
                    Current Recipients
                </Typography>
                {recipients && recipients.length > 0 ? (
                    recipients.map((recipient, index) => {
                        return (
                            <Box
                                key={index}
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                }}
                            >
                                <Box
                                    display={"flex"}
                                    justifyContent={"space-between"}
                                    alignItems={"center"}
                                    sx={{
                                        '&:hover': {
                                            backgroundColor: '#f5f5f5',
                                            cursor: 'pointer',
                                        },
                                        p: 1
                                    }}
                                >
                                    <Typography
                                        variant="body2"
                                        fontSize={14}
                                        color="#525252"
                                    >
                                        {recipient}
                                    </Typography>
                                    <Delete
                                        sx={{
                                            color: '#8d8d8d',
                                            fontSize: '20px',
                                            '&:hover': {
                                                color: '#ff4d4d',
                                                transition: 'color 0.2s',
                                            }

                                        }}
                                        onClick={() => deleteRecipient(recipient)}
                                    />
                                </Box>
                                <Divider />
                            </Box>
                        )
                    })
                ) : (
                    <Typography variant="body2" fontSize={14} color="textPrimary" >
                        No recipients added yet.
                    </Typography>
                )}
            </Box>
        </Drawer>
    )
}
