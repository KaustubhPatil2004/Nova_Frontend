export interface fileUplaodResponse {
    success: boolean,
    message: string,
    fileId: string,
    fileName: string,
    size: number
}

export interface fileMetaData {
    originalName: string,
    contentType: string,
    uploadDate: string,
    size: number,
    uploadedBy: string,
    tags?: string[]
}
export interface fileDetailsResponse {
    fileDataId:string,
    id:string,
    filename:string,
    uploadDate:string,
    metadata:fileMetaData
}