// api.types.ts - Frontend TypeScript interfaces

export interface Headers {
    key: string;
    value: {
        value: string;
        isParameter: boolean;
        paramType?: 'input' | 'output' | 'inputoutput' | 'local';
    };
}

export type JSONStructuredRequestBody =
  | string
  | JSONStructuredRequestBody[]
  | { [key: string]: JSONStructuredRequestBody };

export interface XMLParameter {
    type: 'parameter';
    name: string;
    paramType: 'input' | 'output' | 'inputoutput' | 'local';
}

export type XMLChildContent = string | XMLParameter | XMLChildren;

export interface XMLChildren {
    tag: string;
    attributes?: { [key: string]: string };
    children?: XMLChildContent[];
}

export interface XMLStructuredRequestBody {
    content: string;
    parsed: {
        attributes?: { [key: string]: string };
        children?: XMLChildContent[];
        tag: string;
    };
    type: string;
}

export interface FormDataField {
    value: string;
    isParameter: boolean;
    paramType?: 'input' | 'output' | 'inputoutput' | 'local';
    isFile: boolean;
}

export interface FormDataStructuredRequestBody {
    type: 'form-data';
    fields: { [key: string]: FormDataField };
}

export interface TextSegment {
    type: 'text' | 'parameter';
    value: string;
    paramType?: 'input' | 'output' | 'inputoutput' | 'local';
}

export interface TextStructuredRequestBody {
    type: 'text';
    content: string;
    segments: TextSegment[];
}

export interface RequestBody {
    raw: string;
    parameters: {
        key: string;
        paramName: string;
        paramType: 'input' | 'output' | 'inputoutput' | 'local';
    }[];
    structured: 
        | JSONStructuredRequestBody 
        | XMLStructuredRequestBody 
        | FormDataStructuredRequestBody 
        | TextStructuredRequestBody;
}

export interface TestApiResponse {
    _id?: string;
    apiName: string;
    method: string;
    url: string;
    requestType: string;
    headers: Headers[];
    body: RequestBody;
    createdBy: string;
    createdAt: Date | string;
    modifiedBy: string;
    modifiedAt: Date | string;
    context: string;
    squad?: string;
    team?: string;
}

// Type guards for discriminated unions
export function isXMLStructured(body: RequestBody['structured']): body is XMLStructuredRequestBody {
    return typeof body === 'object' && body !== null && 'parsed' in body;
}

export function isFormDataStructured(body: RequestBody['structured']): body is FormDataStructuredRequestBody {
    return typeof body === 'object' && body !== null && 'type' in body && body.type === 'form-data';
}

export function isTextStructured(body: RequestBody['structured']): body is TextStructuredRequestBody {
    return typeof body === 'object' && body !== null && 'type' in body && body.type === 'text';
}

export function isJSONStructured(body: RequestBody['structured']): body is JSONStructuredRequestBody {
    return !isXMLStructured(body) && !isFormDataStructured(body) && !isTextStructured(body);
}