import React, { useState } from 'react';
import SearchableDropdown from '@/components/common/SearchableDropdown';
import { contextOption } from '@/types/context.types';

interface AddActionPopupProps {
    contextOption: contextOption[];
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: { actionName: string; context: contextOption | string; description?: string }) => void;
}

interface FormData {
    actionName: string;
    context: contextOption  | null;
    description: string;
}

export default function AddActionPopup({ contextOption, isOpen, onClose, onSubmit }: AddActionPopupProps) {
    const [formData, setFormData] = useState<FormData>({
        actionName: '',
        context: null,
        description: ''
    });
    const [errors, setErrors] = useState<Partial<FormData>>({});

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const newErrors: Partial<FormData> = {};
        if (!formData.actionName.trim()) {
            newErrors.actionName = 'Action Name is required';
        }
        if (!formData.context) {
            newErrors.context = null;
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            onSubmit({
                actionName: formData.actionName,
                context: {label:"",id:"1"},
                description: formData.description || undefined
            });
            handleClose();
        }
    };

    const handleClose = () => {
        setFormData({ actionName: '', context: null, description: '' });
        setErrors({});
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-96 max-w-md">
                <h2 className="text-xl font-semibold mb-4">Add New Action</h2>

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">
                            Action Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.actionName}
                            onChange={(e) => setFormData({ ...formData, actionName: e.target.value })}
                            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500"
                            placeholder="Enter action name"
                        />
                        {errors.actionName && <p className="text-red-500 text-sm mt-1">{errors.actionName}</p>}
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">
                            Context <span className="text-red-500">*</span>
                        </label>
                        <SearchableDropdown
                            label="Select Context"
                            data={contextOption}
                            onSelect={(value) => setFormData({ ...formData, context: value })}
                        />
                        {errors.context && <p className="text-red-500 text-sm mt-1">{errors.context?.toString()}</p>}
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium mb-1">
                            Action Description
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500"
                            placeholder="Enter action description"
                            rows={3}
                        />
                    </div>

                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                            Add Action
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

