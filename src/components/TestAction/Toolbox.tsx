import { Box, Tabs, Tab } from "@mui/material";
import { useState } from "react";
import LocatorToolBoxPanel from "./ToolboxPanel/LocatorToolBoxPanel";
import { Locators } from "@/types/testAction.types";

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
}

export default function Toolbox({ locators }: ToolboxProps) {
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
          <Tab label="Locator" {...a11yProps(0)} sx={{fontSize:"0.75em"}}/>
          <Tab label="API" {...a11yProps(1)} sx={{ fontSize:"0.75em"}}/>
          <Tab label="File" {...a11yProps(2)} sx={{fontSize:"0.75em"}}/>
        </Tabs>
      </Box>
      {/* <CustomTabPanel value={value} index={0}>
        Parameters
      </CustomTabPanel> */}
      <CustomTabPanel value={value} index={0}>
        <LocatorToolBoxPanel locators={locators}/>
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        API
      </CustomTabPanel>
      <CustomTabPanel value={value} index={2}>
        File
      </CustomTabPanel>
    </Box>
  )
}
