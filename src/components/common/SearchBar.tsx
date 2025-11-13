import { InputAdornment, TextField } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
interface props {
    sx: any;
    placeholder?: string;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
}
export default function SearchBar({ sx, placeholder, onChange }: props) {
    return (
        <TextField
            label="Search"
            variant="outlined"
            size="small"
            sx={sx}
            slotProps={{
                input: {
                    startAdornment: (
                        <InputAdornment position="start">
                            <SearchIcon fontSize="small"/>
                        </InputAdornment>
                    ),
                },
            }}
            placeholder={placeholder || "Search..."}
            onChange={onChange}
        />
    )
}
