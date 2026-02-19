import { InputAdornment, TextField } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
interface props {
    sx: any;
    placeholder?: string;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
    defaultValue?:string;
}
export default function SearchBar({ sx, placeholder, onChange, defaultValue }: props) {
    return (
        <TextField
            label="Search"
            variant="outlined"
            size="small"
            defaultValue={defaultValue}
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
