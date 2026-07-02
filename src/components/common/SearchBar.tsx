import React from 'react';
import { TextField, InputAdornment, IconButton, SxProps, Theme } from '@mui/material';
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
    placeholder = "Search...", 
    value = "", 
    onChange, 
    onClear, 
    sx 
}: SearchBarProps) {
    const handleClearClick = () => {
        if (onClear) {
            onClear();
        } else if (onChange) {
            const dummyEvent = {
                target: { value: '' }
            } as React.ChangeEvent<HTMLInputElement>;
            onChange(dummyEvent);
        }
    };

    return (
        <TextField
            placeholder={placeholder}
            variant="outlined"
            size="small"
            value={value}
            onChange={onChange}
            sx={{
                width: '100%',
                maxWidth: '280px',
                ...sx,
                '& .MuiInputBase-root': {
                    height: '35px',
                    fontSize: '0.825rem',
                    backgroundColor: '#fff',
                    borderRadius: '20px', // Matches the rounded style in your dashboard screenshot
                    border: '1px solid #cbd5e1',
                    transition: 'all 0.15s ease-in-out',
                    paddingLeft: '12px',
                    '&:hover': {
                        borderColor: '#94a3b8'
                    },
                    '&.Mui-focused': {
                        borderColor: '#2563eb',
                        boxShadow: '0 0 0 2px rgba(37, 99, 235, 0.15)'
                    }
                },
                '& .MuiOutlinedInput-notchedOutline': {
                    border: 'none'
                }
            }}
            InputProps={{
                startAdornment: (
                    <InputAdornment position="start" sx={{ color: '#94a3b8', mr: 0.5 }}>
                        <SearchIcon sx={{ fontSize: '1.05rem' }} />
                    </InputAdornment>
                ),
                endAdornment: value && (
                    <InputAdornment position="end">
                        <IconButton 
                            size="small" 
                            onClick={handleClearClick} 
                            edge="end" 
                            sx={{ color: '#94a3b8', p: '2px', mr: -0.25 }}
                        >
                            <ClearIcon sx={{ fontSize: '0.95rem' }} />
                        </IconButton>
                    </InputAdornment>
                )
            }}
        />
    );
}