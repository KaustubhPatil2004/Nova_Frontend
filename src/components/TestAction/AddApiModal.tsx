import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stepper,
  Step,
  StepLabel,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box,
  IconButton,
  Typography,
  Autocomplete,
  Alert,
  AlertTitle,
  Radio,
  RadioGroup,
  FormControlLabel,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { Parameter } from '@/types/testAction.types';
import { TestApiResponse } from '@/types/testApi.types';

interface HeaderRow {
  key: string;
  value: string;
  isParameter: boolean;
  paramType?: string;
}

interface AddApiModalProps {
  open: boolean;
  onClose: () => void;
  ariaLabelledby: string;
  ariaDescribedby: string;
  parameters: Parameter[];
  onApiAdd: (apiConfig: {
    apiName: string;
    url: string;
    method: string;
    headers: Array<{
      key: string;
      value: { value: string; isParameter: boolean; paramType?: string };
    }>;
    requestType: string;
    body: {
      raw: string;
      structured: any;
      parameters: Array<{ key: string; paramName: string; paramType: string }>;
    };
  }) => void;
  api?: TestApiResponse | null;
}

const steps = ['Endpoint', 'Headers', 'Request Type', 'Request Body'];

const httpMethods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
const requestTypes = [
  'application/json',
  'application/xml',
  'text/xml',
  'text/plain',
  'multipart/form-data',
];

const requestTypeExamples: Record<string, string> = {
  'application/json': `{
  "name": "{{$username}}",
  "age": 25,
  "email": "{{$email}}"
}`,
  'application/xml': `<?xml version="1.0" encoding="UTF-8"?>
<request>
  <name>{{$username}}</name>
  <age>25</age>
  <email>{{$email}}</email>
</request>`,
  'text/xml': `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:urn="urn:partner.soap.sforce.com">
  <soapenv:Body>
    <urn:login>
      <urn:username>{{$username}}</urn:username>
      <urn:password>{{$password}}</urn:password>
    </urn:login>
  </soapenv:Body>
</soapenv:Envelope>`,
  'text/plain': `Username: {{$username}}
Age: 25
Email: {{$email}}`,
  'multipart/form-data': `name={{$username}}
age=25
email={{$email}}
file=@/path/to/file`,
};

const requestTypeDescriptions: Record<string, string> = {
  'application/json': 'Send data in JSON format. Use {{$paramName}} to insert parameter values.',
  'application/xml': 'Send data in XML format. Use {{$paramName}} to insert parameter values.',
  'text/xml': 'Send data as XML with the text/xml content type — required by SOAP endpoints (e.g. Salesforce SOAP login). Use {{$paramName}} to insert parameter values.',
  'text/plain': 'Send data as plain text. Use {{$paramName}} to insert parameter values.',
  'multipart/form-data': 'Send data as form data, typically used for file uploads. Use {{$paramName}} for parameters and @filepath for files.',
};

export default function AddApiModal({
  open,
  onClose,
  ariaLabelledby,
  ariaDescribedby,
  parameters,
  onApiAdd,
  api,
}: AddApiModalProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [apiName, setApiName] = useState(api?.apiName || '');
  const [url, setUrl] = useState(api?.url || '');
  const [urlError, setUrlError] = useState<string>('');
  const [method, setMethod] = useState(api?.method || 'GET');
  const [headers, setHeaders] = useState<HeaderRow[]>(api?.headers.map(header=>{return { key: header.key, value: header.value.value, isParameter: header.value.isParameter, paramType: header.value.paramType };}) || [{ key: '', value: '', isParameter: false, paramType: undefined }]);
  const [requestType, setRequestType] = useState(api?.requestType ||'application/json');
  const [body, setBody] = useState(api?.body?.raw || '');
  const [bodyError, setBodyError] = useState<string>('');
  const [showParamSuggestions, setShowParamSuggestions] = useState(false);
  const [paramSuggestionSearch, setParamSuggestionSearch] = useState('');
  const [paramSuggestionPosition, setParamSuggestionPosition] = useState({ top: 0, left: 0 });
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(0);
  const bodyInputRef = React.useRef<HTMLTextAreaElement>(null);

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };
  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };
  useEffect(()=>{
    if(api){
      setApiName(api.apiName);
      setUrl(api.url);
      setMethod(api.method);
      setHeaders(api.headers.map(header=>{return { key: header.key, value: header.value.value, isParameter: header.value.isParameter, paramType: header.value.paramType };}));
      setRequestType(api.requestType);
      console.log("API Request Body:\n", api.body);
      setBody(api.body?.raw || '');
    }
  },[api]);

  const validateUrl = (urlString: string): string => {
    if (!urlString.trim()) {
      return 'URL is required';
    }

    // Check if URL contains parameter placeholders
    const hasParams = /\{\{\$[^}]+\}\}/.test(urlString);
    
    // If it has parameters, do basic structure validation
    if (hasParams) {
      // Replace parameters with dummy values for validation
      const urlForValidation = urlString.replace(/\{\{\$[^}]+\}\}/g, 'param');
      try {
        new URL(urlForValidation);
        return '';
      } catch (e) {
        // Check if it's at least a valid relative path or has protocol
        if (urlForValidation.startsWith('http://') || urlForValidation.startsWith('https://') || urlForValidation.startsWith('/')) {
          return '';
        }
        return 'Invalid URL format. Must start with http://, https://, or /';
      }
    }

    // Validate actual URL
    try {
      const urlObj = new URL(urlString);
      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        return 'URL must use HTTP or HTTPS protocol';
      }
      return '';
    } catch (e) {
      // Check if it's a relative path
      if (urlString.startsWith('/')) {
        return '';
      }
      return 'Invalid URL format. Must be a valid URL or start with /';
    }
  };

  const handleUrlChange = (value: string) => {
    setUrl(value);
    const error = validateUrl(value);
    setUrlError(error);
  };

  const handleAddHeader = () => {
    setHeaders([...headers, { key: '', value: '', isParameter: false, paramType: undefined }]);
  };

  const handleDeleteHeader = (index: number) => {
    setHeaders(headers.filter((_, i) => i !== index));
  };

  const handleHeaderChange = (index: number, field: 'key' | 'value', value: string, isParam: boolean = false, paramType?: string) => {
    const newHeaders = [...headers];
    if (field === 'value') {
      newHeaders[index].value = value;
      newHeaders[index].isParameter = isParam;
      newHeaders[index].paramType = paramType;
    } else {
      newHeaders[index][field] = value;
    }
    setHeaders(newHeaders);
  };

  const validateBody = (bodyText: string, type: string): string => {
    if (!bodyText.trim()) return '';

    // Remove parameter placeholders for validation
    const cleanBody = bodyText.replace(/\{\{\$[^}]+\}\}/g, '"PLACEHOLDER"');

    if (type === 'application/json') {
      try {
        JSON.parse(cleanBody);
        return '';
      } catch (e: any) {
        return `Invalid JSON: ${e.message}`;
      }
    } else if (type === 'application/xml' || type === 'text/xml') {
      try {
        const parser = new DOMParser();
        // DOMParser's mime type only accepts 'application/xml' or 'text/xml' — both parse
        // identically, this just needs to be a value it recognizes as XML.
        const doc = parser.parseFromString(cleanBody, 'application/xml');
        const parserError = doc.querySelector('parsererror');
        if (parserError) {
          return `Invalid XML: ${parserError.textContent}`;
        }
        return '';
      } catch (e: any) {
        return `Invalid XML: ${e.message}`;
      }
    }
    return '';
  };

  const handleBodyChange = (value: string, cursorPos?: number) => {
    setBody(value);
    const error = validateBody(value, requestType);
    setBodyError(error);

    // Check for parameter suggestion trigger {{$
    const textarea = bodyInputRef.current;
    if (textarea && cursorPos !== undefined) {
      const beforeCursor = value.substring(0, cursorPos);
      const match = beforeCursor.match(/\{\{\$([^}]*)$/);
      
      if (match) {
        setParamSuggestionSearch(match[1]);
        setShowParamSuggestions(true);
        setSelectedSuggestionIndex(0);
        
        // Calculate position for suggestion popup
        const lines = beforeCursor.split('\\n');
        const currentLine = lines.length;
        setParamSuggestionPosition({
          top: currentLine * 20,
          left: 50
        });
      } else {
        setShowParamSuggestions(false);
      }
    }
  };

  const handleBodyKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const textarea = bodyInputRef.current;
    if (!textarea) return;

    const cursorPos = textarea.selectionStart;
    const cursorEnd = textarea.selectionEnd;

    // Handle Tab key - insert spaces and prevent default
    if (e.key === 'Tab') {
      e.preventDefault();
      const spaces = '  '; // 2 spaces
      const newBody = body.substring(0, cursorPos) + spaces + body.substring(cursorEnd);
      setBody(newBody);
      handleBodyChange(newBody, cursorPos + spaces.length);
      setTimeout(() => {
        textarea.setSelectionRange(cursorPos + spaces.length, cursorPos + spaces.length);
      }, 0);
      return;
    }

    // Handle parameter suggestions navigation
    if (showParamSuggestions) {
      const filteredParams = parameters.filter(p => 
        p.name.toLowerCase().includes(paramSuggestionSearch.toLowerCase())
      );

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedSuggestionIndex((prev) => 
          prev < filteredParams.length - 1 ? prev + 1 : prev
        );
        return;
      }
      
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedSuggestionIndex((prev) => prev > 0 ? prev - 1 : 0);
        return;
      }

      if (e.key === 'Enter' && filteredParams.length > 0) {
        e.preventDefault();
        insertParameterFromSuggestion(filteredParams[selectedSuggestionIndex].name);
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        setShowParamSuggestions(false);
        return;
      }
    }

    // Auto-complete brackets
    const bracketPairs: Record<string, string> = {
      '{': '}',
      '[': ']',
      '"': '"',
      "'": "'",
      "<": ">",
    };

    if (bracketPairs[e.key] && cursorPos === cursorEnd) {
      e.preventDefault();
      const closingBracket = bracketPairs[e.key];
      const newBody = body.substring(0, cursorPos) + e.key + closingBracket + body.substring(cursorEnd);
      setBody(newBody);
      handleBodyChange(newBody, cursorPos + 1);
      setTimeout(() => {
        textarea.setSelectionRange(cursorPos + 1, cursorPos + 1);
      }, 0);
    }
  };

  const insertParameterFromSuggestion = (paramName: string) => {
    const textarea = bodyInputRef.current;
    if (!textarea) return;

    const cursorPos = textarea.selectionStart;
    const beforeCursor = body.substring(0, cursorPos);
    const afterCursor = body.substring(cursorPos);
    
    // Find the {{$ and replace with parameter name only (closing }} handled by auto-complete)
    const match = beforeCursor.match(/\{\{\$([^}]*)$/);
    if (match) {
      const startPos = cursorPos - match[0].length;
      const newBody = body.substring(0, startPos) + `{{$${paramName}` + afterCursor;
      setBody(newBody);
      handleBodyChange(newBody, startPos + `{{$${paramName}`.length);
      setShowParamSuggestions(false);
      
      setTimeout(() => {
        textarea.focus();
        const newPos = startPos + `{{$${paramName}`.length;
        textarea.setSelectionRange(newPos, newPos);
      }, 0);
    }
  };

  const insertParameterAtCursor = (paramName: string) => {
    const textarea = bodyInputRef.current;
    if (!textarea) {
      setBody((prev) => prev + `{{$${paramName}}}`);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const paramText = `{{$${paramName}}}`;
    const newBody = body.substring(0, start) + paramText + body.substring(end);
    
    setBody(newBody);
    handleBodyChange(newBody);
    
    // Set cursor position after inserted parameter
    setTimeout(() => {
      textarea.focus();
      const newPos = start + paramText.length;
      textarea.setSelectionRange(newPos, newPos);
    }, 0);
  };

  const parseBodyStructure = (bodyText: string, type: string) => {
    const extractedParams: Array<{ key: string; paramName: string; paramType: string }> = [];
    let structured: any = null;

    // Extract all parameters and their metadata
    const paramMatches = bodyText.matchAll(/\{\{\$([^}]+)\}\}/g);
    for (const match of paramMatches) {
      const paramName = match[1];
      const existingParam = extractedParams.find(p => p.paramName === paramName);
      if (!existingParam) {
        const paramObj = parameters.find(p => p.name === paramName);
        if (paramObj) {
          extractedParams.push({
            key: match[0],
            paramName: paramName,
            paramType: paramObj.paramType || 'unknown'
          });
        }
      }
    }

    // Parse based on request type
    if (type === 'application/json') {
      try {
        // Replace parameters with placeholder for parsing
        let tempBody = bodyText;
        const paramMap: Record<string, string> = {};
        
        let index = 0;
        for (const match of bodyText.matchAll(/\{\{\$([^}]+)\}\}/g)) {
          const placeholder = `__PARAM_${index}__`;
          paramMap[placeholder] = match[0];
          tempBody = tempBody.replace(match[0], `"${placeholder}"`);
          index++;
        }

        structured = JSON.parse(tempBody);
        
        // Restore parameters in structured object
        const restoreParams = (obj: any): any => {
          if (typeof obj === 'string') {
            return paramMap[obj] || obj;
          } else if (Array.isArray(obj)) {
            return obj.map(restoreParams);
          } else if (obj && typeof obj === 'object') {
            const restored: any = {};
            for (const key in obj) {
              restored[key] = restoreParams(obj[key]);
            }
            return restored;
          }
          return obj;
        };
        
        structured = restoreParams(structured);
      } catch (e) {
        structured = { raw: bodyText };
      }
    } else if (type === 'application/xml' || type === 'text/xml') {
      // Parse XML and identify parameters vs static content
      try {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(bodyText, 'application/xml');
        
        // Parse XML into structured format with parameter detection
        const parseXMLNode = (node: any): any => {
          if (node.nodeType === Node.TEXT_NODE) {
            const text = node.textContent?.trim() || '';
            const paramMatch = text.match(/^\{\{\$([^}]+)\}\}$/);
            if (paramMatch) {
              const paramName = paramMatch[1];
              const paramObj = parameters.find(p => p.name === paramName);
              return {
                type: 'parameter',
                name: paramName,
                paramType: paramObj?.paramType || 'unknown'
              };
            }
            return text;
          }
          
          if (node.nodeType === Node.ELEMENT_NODE) {
            const element: any = {
              tag: node.nodeName,
              attributes: {},
              children: []
            };
            
            // Parse attributes
            if (node.attributes) {
              for (let i = 0; i < node.attributes.length; i++) {
                const attr = node.attributes[i];
                const attrValue = attr.value;
                const paramMatch = attrValue.match(/^\{\{\$([^}]+)\}\}$/);
                
                if (paramMatch) {
                  const paramName = paramMatch[1];
                  const paramObj = parameters.find(p => p.name === paramName);
                  element.attributes[attr.name] = {
                    type: 'parameter',
                    name: paramName,
                    paramType: paramObj?.paramType || 'unknown'
                  };
                } else {
                  element.attributes[attr.name] = attrValue;
                }
              }
            }
            
            // Parse children
            if (node.childNodes) {
              for (let i = 0; i < node.childNodes.length; i++) {
                const child = parseXMLNode(node.childNodes[i]);
                if (child) {
                  element.children.push(child);
                }
              }
            }
            
            return element;
          }
          
          return null;
        };
        
        structured = {
          type: 'xml',
          content: bodyText,
          parsed: parseXMLNode(xmlDoc.documentElement)
        };
      } catch (e) {
        structured = {
          type: 'xml',
          content: bodyText,
          error: 'Failed to parse XML'
        };
      }
    } else if (type === 'multipart/form-data') {
      // Parse form data with parameter detection
      const formFields: Record<string, { value: string; isParameter: boolean; paramType?: string; isFile?: boolean }> = {};
      const lines = bodyText.split('\n');
      
      lines.forEach(line => {
        const trimmedLine = line.trim();
        if (!trimmedLine) return;
        
        const match = trimmedLine.match(/^([^=]+)=(.+)$/);
        if (match) {
          const key = match[1].trim();
          let value = match[2].trim();
          
          // Check if it's a file reference
          const isFile = value.startsWith('@');
          if (isFile) {
            value = value.substring(1); // Remove @ prefix
          }
          
          // Check if it's a parameter
          const paramMatch = value.match(/^\{\{\$([^}]+)\}\}$/);
          
          if (paramMatch) {
            const paramName = paramMatch[1];
            const paramObj = parameters.find(p => p.name === paramName);
            formFields[key] = {
              value: paramName,
              isParameter: true,
              paramType: paramObj?.paramType,
              isFile
            };
          } else {
            formFields[key] = {
              value: value,
              isParameter: false,
              isFile
            };
          }
        }
      });
      
      structured = { 
        type: 'form-data',
        fields: formFields 
      };
    } else if (type === 'text/plain') {
      // Parse plain text and identify inline parameters
      const segments: Array<{ type: 'text' | 'parameter'; value: string; paramType?: string }> = [];
      let lastIndex = 0;
      
      // Find all parameter references
      const paramRegex = /\{\{\$([^}]+)\}\}/g;
      let match;
      
      while ((match = paramRegex.exec(bodyText)) !== null) {
        // Add text before parameter
        if (match.index > lastIndex) {
          segments.push({
            type: 'text',
            value: bodyText.substring(lastIndex, match.index)
          });
        }
        
        // Add parameter
        const paramName = match[1];
        const paramObj = parameters.find(p => p.name === paramName);
        segments.push({
          type: 'parameter',
          value: paramName,
          paramType: paramObj?.paramType || 'unknown'
        });
        
        lastIndex = match.index + match[0].length;
      }
      
      // Add remaining text
      if (lastIndex < bodyText.length) {
        segments.push({
          type: 'text',
          value: bodyText.substring(lastIndex)
        });
      }
      
      structured = {
        type: 'text',
        content: bodyText,
        segments
      };
    }

    return {
      raw: bodyText,
      structured,
      parameters: extractedParams
    };
  };

  const handleSubmit = () => {
    const headersArray = headers
      .filter((header) => header.key && header.value)
      .map((header) => ({
        key: header.key,
        value: {
          value: header.isParameter ? `{{$${header.value}}}` : header.value,
          isParameter: header.isParameter,
          paramType: header.paramType
        }
      }));

    const bodyData = parseBodyStructure(body, requestType);

    onApiAdd({
      apiName,
      url,
      method,
      headers: headersArray,
      requestType,
      body: bodyData,
    });

    // Reset form
    setActiveStep(0);
    setApiName('');
    setUrl('');
    setUrlError('');
    setMethod('GET');
    setHeaders([{ key: '', value: '', isParameter: false, paramType: undefined }]);
    setRequestType('application/json');
    setBody('');
    onClose();
  };

  const canProceed = () => {
    switch (activeStep) {
      case 0:
        return apiName.trim() !== '' && url.trim() !== '' && method !== '' && urlError === '';
      case 1:
        return true; // Headers are optional
      case 2:
        return requestType !== '';
      case 3:
        return true; // Body is optional for some methods
      default:
        return false;
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label="API Name"
              fullWidth
              value={apiName}
              onChange={(e) => setApiName(e.target.value)}
              placeholder="e.g., Get User Details"
              required
              helperText="A descriptive name for this API request"
            />
            <TextField
              label="Base URL / Endpoint"
              fullWidth
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://api.example.com/endpoint or {{$baseUrl}}/endpoint"
              required
              error={!!urlError}
              helperText={urlError || 'Full URL or relative path. Can include parameters like {{$paramName}}'}
            />
            <FormControl fullWidth>
              <InputLabel>HTTP Method</InputLabel>
              <Select
                value={method}
                label="HTTP Method"
                onChange={(e) => setMethod(e.target.value)}
              >
                {httpMethods.map((m) => (
                  <MenuItem key={m} value={m}>
                    {m}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        );

      case 1:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <Typography variant="body2" color="text.secondary">
              {`Add headers for your API request. Values can include parameter substitutions using {{$paramName}}.`}
            </Typography>
            {headers.map((header, index) => (
              <Box key={index} sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <TextField
                  label="Key"
                  value={header.key}
                  onChange={(e) => handleHeaderChange(index, 'key', e.target.value)}
                  placeholder="Content-Type"
                  sx={{ flex: 1 }}
                />
                <Box sx={{ flex: 1, position: 'relative' }}>
                  <Autocomplete
                    freeSolo
                    options={parameters}
                    getOptionLabel={(option) => typeof option === 'string' ? option : option.name}
                    inputValue={header.value}
                    filterOptions={(options, state) => {
                      if (!state.inputValue) return options;
                      return options.filter((option) =>
                        option.name.toLowerCase().includes(state.inputValue.toLowerCase())
                      );
                    }}
                    onChange={(_, newValue) => {
                      if (newValue && typeof newValue === 'object') {
                        handleHeaderChange(index, 'value', newValue.name, true, newValue.paramType);
                      }
                    }}
                  onInputChange={(_, newValue, reason) => {
                    if (reason === 'input' || reason === 'clear') {
                      const param = parameters.find(p => p.name === newValue);
                      const isParam = !!param;
                      handleHeaderChange(index, 'value', newValue, isParam, param?.paramType);
                    }
                  }}
                    renderOption={(props, option) => (
                      <li {...props} key={option.name}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                          <Typography variant="body2">{option.name}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {option.type} - {option.paramType}
                          </Typography>
                        </Box>
                      </li>
                    )}
                    renderInput={(params) => (
                      <TextField 
                        {...params} 
                        label={header.isParameter ? 'Value (Parameter)' : 'Value'}
                        placeholder="Type or select parameter"
                      />
                    )}
                  />
                </Box>
                <IconButton
                  size="small"
                  onClick={() => handleDeleteHeader(index)}
                  disabled={headers.length === 1}
                  color="error"
                >
                  <DeleteIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Box>
            ))}
            <Button startIcon={<AddIcon />} onClick={handleAddHeader} variant="outlined">
              Add Header
            </Button>
          </Box>
        );

      case 2:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <FormControl>
              <RadioGroup
                value={requestType}
                onChange={(e) => {
                  setRequestType(e.target.value);
                  setBody(requestTypeExamples[e.target.value] || '');
                }}
              >
                {requestTypes.map((type) => (
                  <FormControlLabel
                    key={type}
                    value={type}
                    control={<Radio />}
                    label={type}
                  />
                ))}
              </RadioGroup>
            </FormControl>
            <Alert severity="info">
              <AlertTitle>{requestType}</AlertTitle>
              {requestTypeDescriptions[requestType]}
            </Alert>
          </Box>
        );

      case 3:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <Typography variant="body2" color="text.secondary">
              {`Configure the request body. Use {{$paramName}} to substitute parameter values.`}
            </Typography>
            {parameters.length > 0 && (
              <Box sx={{ mb: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                  Available Parameters (click to insert at cursor):
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {parameters.map((param) => (
                    <Button
                      key={param.name}
                      size="small"
                      variant="outlined"
                      onClick={() => insertParameterAtCursor(param.name)}
                      sx={{ textTransform: 'none' }}
                    >
                      {param.name}
                    </Button>
                  ))}
                </Box>
              </Box>
            )}
            <Box sx={{ position: 'relative' }}>
              <TextField
                label={`Request Body (${requestType})`}
                multiline
                rows={10}
                fullWidth
                value={body}
                onChange={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  handleBodyChange(target.value, target.selectionStart);
                }}
                onKeyDown={handleBodyKeyDown}
                placeholder={requestTypeExamples[requestType]}
                error={!!bodyError}
                helperText={bodyError || (requestType === 'application/json' ? 'Valid JSON structure' : (requestType === 'application/xml' || requestType === 'text/xml') ? 'Valid XML structure' : '')}
                inputRef={bodyInputRef}
                sx={{
                  '& .MuiInputBase-input': {
                    fontFamily: 'monospace',
                    fontSize: '13px',
                  },
                }}
              />
              {showParamSuggestions && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: paramSuggestionPosition.top + 60,
                    left: paramSuggestionPosition.left,
                    zIndex: 1000,
                    bgcolor: 'background.paper',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                    boxShadow: 3,
                    maxHeight: 200,
                    overflowY: 'auto',
                    minWidth: 200,
                  }}
                >
                  {parameters
                    .filter(p => p.name.toLowerCase().includes(paramSuggestionSearch.toLowerCase()))
                    .map((param, index) => (
                      <Box
                        key={param.name}
                        onClick={() => insertParameterFromSuggestion(param.name)}
                        sx={{
                          px: 2,
                          py: 1,
                          cursor: 'pointer',
                          bgcolor: index === selectedSuggestionIndex ? 'action.selected' : 'transparent',
                          '&:hover': {
                            bgcolor: 'action.hover',
                          },
                        }}
                      >
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {param.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {param.type} - {param.paramType}
                        </Typography>
                      </Box>
                    ))}
                  {parameters.filter(p => p.name.toLowerCase().includes(paramSuggestionSearch.toLowerCase())).length === 0 && (
                    <Box sx={{ px: 2, py: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        No parameters found
                      </Typography>
                    </Box>
                  )}
                </Box>
              )}
            </Box>
            <Alert severity="info">
              <AlertTitle>Example for {requestType}</AlertTitle>
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                {requestTypeExamples[requestType]}
              </pre>
            </Alert>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby={ariaLabelledby}
      aria-describedby={ariaDescribedby}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle id={ariaLabelledby}>{ariaLabelledby}</DialogTitle>
      <DialogContent>
        <Stepper activeStep={activeStep} sx={{ pt: 2, pb: 3 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
        {renderStepContent(activeStep)}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Box sx={{ flex: '1 1 auto' }} />
        <Button disabled={activeStep === 0} onClick={handleBack}>
          Back
        </Button>
        {activeStep === steps.length - 1 ? (
          <Button variant="contained" onClick={handleSubmit} disabled={!canProceed()}>
            {api?._id ? "Update API" : "Add API"}
          </Button>
        ) : (
          <Button variant="contained" onClick={handleNext} disabled={!canProceed()}>
            Next
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
