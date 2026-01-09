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
        height:"max-content",
        overflow: 'auto',
      }}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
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
  actionParameters: Parameter[];
  onApiUpdate: (updatedApis: TestApiResponse[]) => void;
  files:fileDetailsResponse[];
  onFileDelete: (fileId: string) => Promise<void>;
  actionId:string;
}

export default function Toolbox({ locators, apis, actionParameters, onApiUpdate, files, onFileDelete, actionId }: ToolboxProps) {
  const [value, setValue] = useState(0);

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };
  return (
    <Box sx={{ 
        width: '100%',
        height: '100%',  // ADD THIS
        display: 'flex',  // ADD THIS
        flexDirection: 'column'  // ADD THIS
      }}
    >
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs 
          value={value} 
          onChange={handleChange} 
          aria-label="basic tabs example"
          variant="scrollable"
          scrollButtons="auto"
        >
          {/* <Tab 
            label="Parameters" 
            {...a11yProps(0)} 
            sx={{
              fontSize:"0.75em"
            }}
          /> */}
          <Tab 
            label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><span role="img" aria-label="Locator">📌</span><span>Locator</span></Box>} 
            {...a11yProps(0)} 
            sx={{ fontSize: "0.85em", fontWeight: 600, textTransform: 'none', px: 2 }}
          />
          <Tab 
            label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><span role="img" aria-label="API">🔗</span><span>API</span></Box>} 
            {...a11yProps(1)} 
            sx={{ fontSize: "0.85em", fontWeight: 600, textTransform: 'none', px: 2 }}
          />
          <Tab 
            label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><span role="img" aria-label="File">📁</span><span>File</span></Box>} 
            {...a11yProps(2)} 
            sx={{ fontSize: "0.85em", fontWeight: 600, textTransform: 'none', px: 2 }}
          />
        </Tabs>
      </Box>
      {/* <CustomTabPanel value={value} index={0}>
        Parameters
      </CustomTabPanel> */}
      <CustomTabPanel value={value} index={0}>
        <LocatorToolBoxPanel locators={locators}/>
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        <ApiToolBoxPanel apis={apis} actionParameters={actionParameters} onApiUpdate={onApiUpdate}/>
      </CustomTabPanel>
      <CustomTabPanel value={value} index={2}>
        <FileToolBoxPanel files={files} onFileDelete={onFileDelete} actionId={actionId}/>
      </CustomTabPanel>
    </Box>
  )
}
