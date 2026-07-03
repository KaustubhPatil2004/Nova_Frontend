import { Box, IconButton, Tooltip } from "@mui/material";
import { Add as AddIcon } from '@mui/icons-material';
import SearchBar from "../common/SearchBar";
import { useState } from "react";

interface TestSuiteHeaderProps {
  searchOnchange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onSuiteCreated: () => void;
}

export default function TestSuiteHeader({ searchOnchange }: TestSuiteHeaderProps) {
  const [searchValue, setSearchValue] = useState("");

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target.value);
    searchOnchange(e);
  };

  const handleClear = () => {
    setSearchValue("");
    const dummyEvent = {
      target: { value: "" }
    } as React.ChangeEvent<HTMLInputElement>;
    searchOnchange(dummyEvent);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        flexDirection: 'row',
        gap: 2,
        width: '100%',
        backgroundColor: 'transparent'
      }}
    >
      {/* Search Input Field Box */}
      <Box sx={{ width: '260px', flexShrink: 0 }}>
        <SearchBar 
          placeholder="Search suites..." 
          value={searchValue}
          onChange={handleSearch}
          onClear={handleClear}
          sx={{
            '& .MuiInputBase-root': {
              borderRadius: '6px !important', // Sharp unified corners
              height: '35px',
              fontFamily: 'Segoe UI',
              fontSize: '0.875rem'
            }
          }}
        />
      </Box>

      {/* FIXED: Shifted from round button to strict 6px block layout matching the search input height */}
      <Tooltip title="Create Test Suite" arrow>
        <IconButton 
          aria-label="Add Suite" 
          sx={{ 
            width: '35px',
            height: '35px',
            borderRadius: '6px', // Matches your unified design rules
            backgroundColor: '#2563eb',
            color: '#fff',
            flexShrink: 0,
            transition: 'all 0.15s ease-in-out',
            '&:hover': {
              backgroundColor: '#1d4ed8',
            }
          }} 
          onClick={() => {
            /* Your existing modal open handler logic */
          }}
        >
          <AddIcon sx={{ fontSize: '1.2rem' }}/>
        </IconButton>
      </Tooltip>
    </Box>
  );
}