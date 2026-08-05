import React, { useEffect, useState } from 'react';
import {
    TextField,
    InputAdornment,
    IconButton,
    SxProps,
    Theme
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';

interface SearchBarProps {
    placeholder?: string;
    value?: string;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onClear?: () => void;
    sx?: SxProps<Theme>;
}

export default function SearchBar({
    placeholder = 'Search...',
    value,
    onChange,
    onClear,
    sx
}: SearchBarProps) {

    const isControlled = value !== undefined;

    const [internalValue, setInternalValue] = useState(value ?? '');

    useEffect(() => {
        if (isControlled) {
            setInternalValue(value ?? '');
        }
    }, [value, isControlled]);

    const currentValue = isControlled ? value ?? '' : internalValue;

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {

        if (!isControlled) {
            setInternalValue(event.target.value);
        }

        onChange?.(event);
    };

    const handleClearClick = () => {

        if (!isControlled) {
            setInternalValue('');
        }

        if (onClear) {
            onClear();
            return;
        }

        if (onChange) {
            const event = {
                target: { value: '' }
            } as React.ChangeEvent<HTMLInputElement>;

            onChange(event);
        }
    };

    return (
        <TextField
            placeholder={placeholder}
            variant="outlined"
            size="small"
            value={currentValue}
            onChange={handleChange}
            sx={{
                width: '100%',
                maxWidth: '280px',

                '& .MuiInputBase-root': {
                    height: '35px',
                    fontSize: '0.825rem',
                    backgroundColor: '#fff',
                    borderRadius: '20px',
                    border: '1px solid #cbd5e1',
                    transition: 'all 0.15s ease-in-out',
                    paddingLeft: '12px',

                    '&:hover': {
                        borderColor: '#94a3b8'
                    },

                    '&.Mui-focused': {
                        borderColor: '#2563eb',
                        boxShadow: '0 0 0 2px rgba(37,99,235,0.15)'
                    }
                },

                '& .MuiOutlinedInput-notchedOutline': {
                    border: 'none'
                },

                ...sx
            }}
            InputProps={{
                startAdornment: (
                    <InputAdornment
                        position="start"
                        sx={{
                            color: '#94a3b8',
                            mr: 0.5
                        }}
                    >
                        <SearchIcon sx={{ fontSize: '1.05rem' }} />
                    </InputAdornment>
                ),

                endAdornment:
                    currentValue.length > 0 ? (
                        <InputAdornment position="end">
                            <IconButton
                                size="small"
                                edge="end"
                                onClick={handleClearClick}
                                sx={{
                                    color: '#94a3b8',
                                    p: '2px',
                                    mr: -0.25
                                }}
                            >
                                <ClearIcon sx={{ fontSize: '0.95rem' }} />
                            </IconButton>
                        </InputAdornment>
                    ) : null
            }}
        />
    );
}