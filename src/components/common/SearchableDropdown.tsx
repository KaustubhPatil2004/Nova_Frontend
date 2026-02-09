import { Autocomplete, TextField } from '@mui/material';
import { contextOption } from "@/types/context.types";
import { useState } from 'react';

interface Props {
    label: string;
    data: contextOption[];
    onSelect: (option: contextOption | null) => void;
    allowCustomValue?: boolean;
    onCustomInput?: (inputValue: string) => void; // New prop to track custom input
    selectedValue?: contextOption | null;
    sx?: object;
    extraProps?: any;
}

export default function SearchableDropdown({ 
    label, 
    data, 
    onSelect, 
    allowCustomValue = false,
    onCustomInput,
    selectedValue,
    sx = {},
    extraProps = {}
}: Props) {
    const [inputValue, setInputValue] = useState('');
    const options = data || [{ label: 'No Options Available', id: '' }];
    const handleBlur = () => {
        if (allowCustomValue && inputValue.trim()) {
            // Check if inputValue matches an existing option
            const existingOption = options.find(
                opt => opt.label.toLowerCase() === inputValue.toLowerCase()
            );
            
            if (existingOption) {
                existingOption.extraInfo = extraProps;
                onSelect(existingOption);
            } else if (inputValue !== selectedValue?.label) {
                // Only create custom option if it's different from current selection
                const customOption: contextOption = {
                    label: inputValue,
                    id: `custom-${Date.now()}`,
                    extraInfo: extraProps
                };
                onSelect(customOption);
            }
        }
    };
    return (
        <Autocomplete
            freeSolo={allowCustomValue}
            options={options}
            value={selectedValue}
            getOptionLabel={(option) => {
                if (typeof option === 'string') {
                    return option;
                }
                return option.label || '';
            }}
            inputValue={inputValue}
            onBlur={handleBlur}
            onInputChange={(_, newInputValue) => {
                setInputValue(newInputValue);
                // Track custom input for "New" button functionality
                if (onCustomInput) {
                    onCustomInput(newInputValue);
                }
            }}
            onChange={(_, value) => {
                if (typeof value === 'string') {
                    const customOption: contextOption = {
                        label: value,
                        id: `custom-${Date.now()}`,
                        extraInfo: extraProps
                    };
                    onSelect(customOption);
                } else {
                    if(value)
                        value.extraInfo = extraProps;
                    onSelect(value);
                }
            }}
            renderInput={(params) => (
                <TextField
                    {...params}
                    label={label}
                    variant="outlined"
                    size="small"
                    sx={{
                        '& .MuiInputBase-root': {
                            height: 35,
                            fontSize: '0.800rem',
                        },
                        '& .MuiInputLabel-root': {
                            fontSize: '0.75rem',
                            lineHeight: 1.2,
                            transform: 'translate(14px, 8px) scale(1)',
                            '&.Mui-focused': {
                                fontSize: '0.65rem',
                                transform: 'translate(14px, -9px) scale(1)',
                            },
                            '&.MuiFormLabel-filled': {
                                fontSize: '0.65rem',
                                transform: 'translate(14px, -9px) scale(1)',
                            },
                        },
                        '& .MuiOutlinedInput-notchedOutline': {
                            borderWidth: '1px',
                            borderColor: '#b1b1b1ff',
                        },
                        '& .MuiOutlinedInput-root': {
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                                borderWidth: '1.5px',
                                borderColor: '#a7a2a2ff',
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                borderWidth: '2px',
                                borderColor: '#1976d2',
                            },
                        },
                    }}
                />
            )}
            sx={{
                width: 200,
                '& .MuiAutocomplete-popupIndicator': {
                    padding: '2px',
                },
                '& .MuiAutocomplete-clearIndicator': {
                    padding: '2px',
                },
                ...sx
            }}
            slotProps={{
                paper: {
                    sx: {
                        '& .MuiAutocomplete-option': {
                            fontSize: '0.75rem !important',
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
        />
    );
}