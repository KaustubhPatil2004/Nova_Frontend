export interface GlobalProperty {
    id: string;
    globalProperty: string;
    appEnvironment: string;
    value: string;
    isProtected: boolean;
}

export interface saveGlobalPropertyRequest {
    id?: string;
    propertyName: string;
    appEnvironment: string;
    propertyValue: string;
    isProtected: boolean;
}

export interface getGlobalPropertiesResponse {
    success?: boolean;
    data: GlobalProperty[];
}
