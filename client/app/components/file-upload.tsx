'use client'

import * as React from "react";
import { Upload, Loader2, CheckCircle2 } from "lucide-react";

const FileUploadComponent: React.FC = () => {
    const [isUploading, setIsUploading] = React.useState<boolean>(false);
    const [uploadedFile, setUploadedFile] = React.useState<string | null>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleCardClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (ev: React.ChangeEvent<HTMLInputElement>) => {
        const files = ev.target.files;
        if (files && files.length > 0) {
            const file = files.item(0);
            if (file) {
                setIsUploading(true);
                setUploadedFile(null);

                const formData = new FormData();
                formData.append('pdf', file);

                try {
                    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/upload/pdf`, {
                        method: 'POST',
                        body: formData,
                    });

                    if (res.ok) {
                        console.log("File uploaded successfully");
                        setUploadedFile(file.name);
                    } else {
                        console.error("Upload failed");
                    }
                } catch (error) {
                    console.error("Network error during file upload:", error);
                } finally {
                    setIsUploading(false);
                }
            }
        }
    };

    return (
        <div className="w-full">
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".pdf"
                className="hidden"
            />

            <div
                onClick={!isUploading ? handleCardClick : undefined}
                className={`w-full border-2 border-dashed rounded-xl p-6 bg-card text-center transition-all duration-200 flex flex-col items-center justify-center gap-y-3 group shadow-xs select-none
                    ${isUploading
                        ? 'border-muted-foreground/30 cursor-not-allowed opacity-70'
                        : 'border-border hover:border-primary/40 hover:bg-secondary/30 cursor-pointer'
                    }
                `}
            >
                <div className={`h-10 w-10 rounded-full flex items-center justify-center transition-transform duration-200
                    ${uploadedFile
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'bg-secondary text-secondary-foreground group-hover:scale-105'
                    }
                `}>
                    {isUploading ? (
                        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    ) : uploadedFile ? (
                        <CheckCircle2 className="h-5 w-5" />
                    ) : (
                        <Upload className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                    )}
                </div>


                <div className="flex flex-col gap-y-1">
                    <span className="text-xs font-semibold tracking-tight text-foreground">
                        {isUploading ? "Uploading file..." : uploadedFile ? "Upload Complete" : "Upload Document"}
                    </span>
                    <span className="text-[11px] text-muted-foreground max-w-[180px] truncate block mx-auto font-medium">
                        {uploadedFile ? uploadedFile : "PDF file types up to 10MB"}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default FileUploadComponent;