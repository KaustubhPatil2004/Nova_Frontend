import { Box, Divider, IconButton, Paper, TextField, Typography } from "@mui/material";
import HistoryCard from "./HistoryCard";
import { TestExecutionHistory } from "@/types/testReport.types";
import { useState } from "react";
import { useEffect } from "react";
import { ClearIcon, DatePicker } from '@mui/x-date-pickers';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { PickerValue } from "@mui/x-date-pickers/internals";


interface ExecutionHistoryProps {
  testExecutionHistory: TestExecutionHistory[];
}

export default function ExecutionHistory({ testExecutionHistory }: ExecutionHistoryProps) {
  const [selectedHistoryId, setSelectedHistoryId] = useState<string>(testExecutionHistory.length > 0 ? testExecutionHistory[0].id : "");
  const [filteredHistory, setFilteredHistory] = useState<TestExecutionHistory[]>(testExecutionHistory);
  const [selectedDate, setSelectedDate] = useState<PickerValue | null>(null);

  const handleDateChange = (date: any) => {
    if(date === null){
      setFilteredHistory(testExecutionHistory);
      setSelectedDate(null);
      return;
    }
    if (!date || !date.$d) return;
    const selectedDate = date.$d;
    const selectedDay = selectedDate.getDate();
    const selectedMonth = selectedDate.getMonth();
    const selectedYear = selectedDate.getFullYear();

    const filtered = testExecutionHistory.filter(item => {
      const itemDate = new Date(item.executionStartedAt);
      return (
        itemDate.getDate() === selectedDay &&
        itemDate.getMonth() === selectedMonth &&
        itemDate.getFullYear() === selectedYear
      );
    });
    setSelectedDate(date);
    setFilteredHistory(filtered);
  };
  const handleCardClick = (id: string) => {
    setSelectedHistoryId(id);
  };
  useEffect(() => {
    if (testExecutionHistory.length > 0) {
      setSelectedHistoryId(testExecutionHistory[0].id);
      setFilteredHistory(testExecutionHistory);
    }
  }, [testExecutionHistory]);

  return (
    <Box sx={{
      p: 1,
      fontWeight: "bold",
      fontSize: 16,
      background: "white",
      borderRight: "1px solid #E3E7EE",
      position: "static",
      height: "99vh",
      boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
    }}
    >
      <Typography
        sx={{
          fontSize: "18px",
          fontWeight: 600,
          mb: 0.5,
          color: "#111827"
        }}
      >
        Execution History
      </Typography>
      <Divider />
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DatePicker
          label="Select date"
          format="DD/MM/YYYY"
          onChange={(e) => { handleDateChange(e) }}
          enableAccessibleFieldDOMStructure={false}
          value={selectedDate}
          slots={{
              textField: (params) => (
              <TextField
                {...params}
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {selectedDate && (
                        <IconButton onClick={() => handleDateChange(null)} size="small">
                          <ClearIcon />
                        </IconButton>
                      )}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            ),
          }}
          slotProps={{
            textField: {
              sx: {
                width: 240,
                alignContent: "center",
                color: "#111827",
                borderRadius: "10px",
                fontSize: 13,
                mt: 1,
                p: 1,
                ml: -1,

                // 🔥 This is the REAL OUTER BOX
                "& .MuiPickersInputBase-root": {
                  height: 40,                    // <== change height here
                  display: "flex",
                  alignItems: "center",
                  boxSizing: "border-box",
                  background: "#ffffffff",
                  border: "1px solid #e7e7e7ff",
                  padding: "12px 12px",
                  fontSize: "14px",
                  gap: "8px",
                },

                // 🔥 Section container (each editable part)
                "& .MuiPickersInputBase-sectionsContainer": {
                  display: "flex",
                  alignItems: "center",
                },

                // 🔥 Editable section (MM / DD / YYYY)
                "& .MuiPickersInputBase-sectionContent": {
                  fontSize: 13,
                },

                // 🔥 Calendar Icon Button
                "& .MuiIconButton-root": {
                  fontSize: 18,
                },

                // 🔥 Outline
                "& .MuiPickersOutlinedInput-notchedOutline": {
                  height: 45,
                }
              }
            }
          }}
        />
      </LocalizationProvider>





      <Paper
        sx={{
          // background: "white",
          width: "100%",
          height: "-webkit-fill-available",
          // p: 1,
          overflowY: "auto",
          "&::-webkit-scrollbar": {
            width: "6px",
          },
          mt: 1,
          mb: 9,
          pb: 1,
          gap: "12px",
          background: "#ffffffff",
          elivation: 0,
          border: 0,
          borderRadius: "12px"
        }}
      >
        {
          filteredHistory.map((history, index) => (
            <HistoryCard key={index} isSelected={selectedHistoryId === history.id} history={history} onClick={() => handleCardClick(history.id)} />
          ))
        }
      </Paper >
    </Box>
  )
}
