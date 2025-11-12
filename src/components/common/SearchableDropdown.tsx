import { Autocomplete, TextField } from '@mui/material';
import { contextOption } from "@/types/context.types";

interface props {
    label: string;
    data: contextOption[];
    onSelect: (option: contextOption | null) => void;
}

export default function SearchableDropdown({ label, data, onSelect }: props) {
    const options = data || [{ label: 'No Options Available' }];

    return (
        <Autocomplete
            options={options}
            getOptionLabel={(option) => option.label}
            renderInput={(params) => (
                <TextField
                    {...params}
                    label={label}
                    variant="outlined"
                    size="small"
                    sx={{
                        '& .MuiInputBase-root': {
                            height: 35, // Very compact
                            fontSize: '0.800rem', // Smaller font
                        },
                        // Label styling
                        '& .MuiInputLabel-root': {
                            fontSize: '0.75rem', // Label font size
                            lineHeight: 1.2,
                            transform: 'translate(14px, 8px) scale(1)', // Position when not focused
                            '&.Mui-focused': {
                                fontSize: '0.65rem', // Smaller when focused/shrunk
                                transform: 'translate(14px, -9px) scale(1)',
                            },
                            '&.MuiFormLabel-filled': {
                                fontSize: '0.65rem', // When field has value
                                transform: 'translate(14px, -9px) scale(1)',
                            },
                        },
                        // Outline/border styling
                        '& .MuiOutlinedInput-notchedOutline': {
                            borderWidth: '1px', // Outline thickness
                            borderColor: '#b1b1b1ff', // Default border color
                        },
                        '& .MuiOutlinedInput-root': {
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                                borderWidth: '1.5px', // Hover border thickness
                                borderColor: '#a7a2a2ff', // Hover border color
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                borderWidth: '2px', // Focused border thickness
                                borderColor: '#1976d2', // Focused border color
                            },
                        },
                    }}
                />
            )}
            sx={{
                width: 200,
                '& .MuiAutocomplete-popupIndicator': {
                    padding: '2px', // Smaller dropdown arrow
                },
                '& .MuiAutocomplete-clearIndicator': {
                    padding: '2px', // Smaller clear button
                },
            }}
            slotProps={{
                paper: {
                    sx: {
                        '& .MuiAutocomplete-option': {
                            fontSize: '0.75rem !important', // Force smaller font
                            padding: '6px 12px !important',
                            minHeight: 'auto !important',
                            lineHeight: 1.2,
                        },
                        '& .MuiAutocomplete-listbox': {
                            padding: '4px 0 !important',
                        },
                    },
                },
            }}
            onChange={(_, value) => onSelect(value)}
        />
    );
}