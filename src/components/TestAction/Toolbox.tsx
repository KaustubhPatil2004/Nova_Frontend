import { Box, Tabs, Tab } from "@mui/material";
import { useState } from "react";
import LocatorToolBoxPanel from "./ToolboxPanel/LocatorToolBoxPanel";
import { Locators, Parameter } from "@/types/testAction.types";
import ApiToolBoxPanel from "./ToolboxPanel/ApiToolBoxPanel";
import { TestApiResponse } from "@/types/testApi.types";
import { fileDetailsResponse } from "@/types/files.types";
import FileToolBoxPanel from "./ToolboxPanel/FileToolBoxPanel";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      style={{ 
        flex: 1,
        height: "100%",
        display: value === index ? "flex" : "none",
        flexDirection: "column",
        overflow: 'hidden'
      }}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 1.5, flex: 1, overflowY: 'auto', minHeight: 0 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`
  };
}

interface ToolboxProps {
  locators: Locators;
  apis: TestApiResponse[];
  context: string;
  actionParameters: Parameter[] | [];
  onApiUpdate: (updatedApis: TestApiResponse[]) => void;
  files: fileDetailsResponse[];
  onFileDelete: (fileId: string) => Promise<void>;
  actionId: string;
  // ✅ added prop callback interface definition
  onLocatorDelete?: () => void; 
}

export default function Toolbox({ locators, apis, context, actionParameters, onApiUpdate, files, onFileDelete, actionId, onLocatorDelete }: ToolboxProps) {
  const [value, setValue] = useState(0);

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#fff",
        borderTop: "1px solid #e2e8f0"
      }}
    >
      <Box sx={{ borderBottom: 1, borderColor: '#e2e8f0', backgroundColor: '#f8fafc', px: 1 }}>
        <Tabs 
          value={value} 
          onChange={handleChange} 
          aria-label="workspace panels tabs"
          variant="scrollable"
          scrollButtons="auto"
          TabIndicatorProps={{
            style: {
              backgroundColor: '#2563eb',
              height: '3px',
              borderRadius: '3px 3px 0 0'
            }
          }}
          sx={{
            minHeight: '38px',
            '& .MuiTabs-flexContainer': {
              height: '38px'
            }
          }}
        >
          <Tab 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <span style={{ fontSize: '0.9rem' }}>📌</span>
                <span>Locator</span>
              </Box>
            } 
            {...a11yProps(0)} 
            sx={{ 
              fontSize: "0.8rem", 
              fontWeight: 600, 
              textTransform: 'none', 
              px: 2,
              minHeight: '38px',
              color: '#64748b',
              '&.Mui-selected': { color: '#2563eb', fontWeight: 700 }
            }}
          />
          <Tab 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <span style={{ fontSize: '0.9rem' }}>⚡</span>
                <span>API</span>
              </Box>
            } 
            {...a11yProps(1)} 
            sx={{ 
              fontSize: "0.8rem", 
              fontWeight: 600, 
              textTransform: 'none', 
              px: 2,
              minHeight: '38px',
              color: '#64748b',
              '&.Mui-selected': { color: '#2563eb', fontWeight: 700 }
            }}
          />
          <Tab 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <span style={{ fontSize: '0.9rem' }}>📁</span>
                <span>File</span>
              </Box>
            } 
            {...a11yProps(2)} 
            sx={{ 
              fontSize: "0.8rem", 
              fontWeight: 600, 
              textTransform: 'none', 
              px: 2,
              minHeight: '38px',
              color: '#64748b',
              '&.Mui-selected': { color: '#2563eb', fontWeight: 700 }
            }}
          />
        </Tabs>
      </Box>

      <CustomTabPanel value={value} index={0}>
        {/* ✅ Pass callback downward into the panel child block */}
        <LocatorToolBoxPanel locators={locators} onLocatorDelete={onLocatorDelete}/>
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        <ApiToolBoxPanel apis={apis} context={context} actionParameters={actionParameters} onApiUpdate={onApiUpdate}/>
      </CustomTabPanel>
      <CustomTabPanel value={value} index={2}>
        <FileToolBoxPanel files={files} onFileDelete={onFileDelete} actionId={actionId}/>
      </CustomTabPanel>
    </Box>
  );
}