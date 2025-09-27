'use client'
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Login from './Login';

interface Collection {
    id: string;
    partitionKey: string;
}

interface Field {
    name: string;
    type: 'single' | 'array' | 'multiArray';
    value: string | string[] | string[][];
    dimensions?: number; // For multiArray type
}

interface CollectionData {
    id: string;
    fields: Record<string, string | string[] | string[][]>;
}

export default function CollectionManager() {
    const { user, loading, logout } = useAuth();
    const [collections, setCollections] = useState<Collection[]>([]);
    const [newCollectionName, setNewCollectionName] = useState('');
    const [newPartitionKey, setNewPartitionKey] = useState('');
    const [selectedCollection, setSelectedCollection] = useState<string | null>(null);
    const [collectionData, setCollectionData] = useState<CollectionData[]>([]);
    const [fields, setFields] = useState<Field[]>([]);
    const [error, setError] = useState<string>('');

    // Fetch all collections
    const fetchCollections = async () => {
        try {
            const response = await fetch('/api/collections');
            const data = await response.json();
            if (data.success) {
            setCollections(data.data);
            } else {
            setError(data.error);
            }
        } catch (err: unknown) {
            console.error('Error fetching collections:', err);
            setError('Failed to fetch collections');
        }
    };

    useEffect(() => {
        fetchCollections();
    }, []);

    // Fetch data for selected collection
    useEffect(() => {
        if (selectedCollection) {
            fetchCollectionData(selectedCollection);
        }
    }, [selectedCollection]);

    const fetchCollectionData = async (collectionId: string) => {
        if (!user) return;
        try {
            const token = await user.getIdToken();
            const response = await fetch(`/api/collections/${collectionId}/items`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (data.success) {
                setCollectionData(data.data);
            } else {
                setError(data.error);
            }
        } catch (err: unknown) {
            console.error('Error fetching collections:', err);
            setError('Failed to fetch collections');
        }
    };

    // Create new collection
    const handleCreateCollection = async () => {
        if (!user) return;
        try {
            const token = await user.getIdToken();
            const response = await fetch('/api/collections', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    id: newCollectionName,
                    partitionKey: newPartitionKey
                })
            });
            const data = await response.json();
            if (data.success) {
                setCollections([...collections, data.data]);
                setNewCollectionName('');
                setNewPartitionKey('');
            } else {
                setError(data.error);
            }
        } catch (err: unknown) {
            console.error('Error fetching collections:', err);
            setError('Failed to fetch collections');
        }
    };

    // Add new field
    const handleAddField = () => {
        setFields([...fields, { name: '', type: 'single', value: '' }]);
    };

    // Update field
    const handleFieldChange = (index: number, field: Partial<Field>) => {
        const newFields = [...fields];
        newFields[index] = { ...newFields[index], ...field };
        
        // Reset value when type changes
        if (field.type) {
            if (field.type === 'single') {
                newFields[index].value = '';
            } else if (field.type === 'array') {
                newFields[index].value = '';
            } else if (field.type === 'multiArray') {
                newFields[index].value = [[]];
                newFields[index].dimensions = 2;
            }
        }
        
        setFields(newFields);
    };

    // Add row to multi-dimensional array
    const handleAddRow = (index: number) => {
        const newFields = [...fields];
        const currentValue = newFields[index].value as string[][];
        newFields[index].value = [...currentValue, []];
        setFields(newFields);
    };

    // Update multi-dimensional array cell
    const handleMultiArrayCellChange = (fieldIndex: number, rowIndex: number, value: string) => {
        const newFields = [...fields];
        const currentValue = newFields[fieldIndex].value as string[][];
        currentValue[rowIndex] = value.split(',').map(v => v.trim());
        newFields[fieldIndex].value = currentValue;
        setFields(newFields);
    };

    // Create new item in collection
    const handleCreateItem = async () => {
        if (!selectedCollection || !user) return;
        try {
            const token = await user.getIdToken();
            const itemData = fields.reduce((acc, field) => {
            if (field.type === 'array') {
                acc[field.name] = (field.value as string).split(',').map(v => v.trim());
            } else if (field.type === 'multiArray') {
                acc[field.name] = field.value;
            } else {
                acc[field.name] = field.value;
            }
            return acc;
            }, {} as Record<string, string | string[] | string[][]>);

            const response = await fetch(`/api/collections/${selectedCollection}/items`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(itemData)
            });
            const data = await response.json();
            if (data.success) {
                setCollectionData([...collectionData, data.data]);
                setFields([]); // Reset fields after successful creation
            } else {
                setError(data.error);
            }
        } catch (err: unknown) {
            console.error('Error fetching collections:', err);
            setError('Failed to fetch collections');
        }
    };

    const renderCollectionItems = (items: CollectionData[]) => {
        return items.map((item, index) => (
            <div key={index} className="ml-4 p-2 border-l-2 border-gray-300">
                <pre className="text-sm overflow-x-auto">
                    {JSON.stringify(item.fields, null, 2)}
                </pre>
            </div>
        ));
    };

    if (loading) {
        return <div className="p-4">Loading...</div>;
    }

    if (!user) {
        return <Login />;
    }

    return (
        <div className="p-4">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Database Management</h2>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600">
                        Signed in as {user.email}
                    </span>
                    <button
                        onClick={logout}
                        className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                    >
                        Sign Out
                    </button>
                </div>
            </div>

            {/* Collections Management */}
            <div className="mb-8 p-4 border rounded-lg">
                <h3 className="text-xl font-semibold mb-4">Collections</h3>
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <input
                        type="text"
                        placeholder="Collection Name"
                        value={newCollectionName}
                        onChange={e => setNewCollectionName(e.target.value)}
                        className="p-2 border rounded"
                    />
                    <input
                        type="text"
                        placeholder="Partition Key (e.g., /id)"
                        value={newPartitionKey}
                        onChange={e => setNewPartitionKey(e.target.value)}
                        className="p-2 border rounded"
                    />
                </div>
                <button
                    onClick={handleCreateCollection}
                    className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                    Create Collection
                </button>
            </div>

            {/* Collection List */}
            <div className="mb-8">
                <h3 className="text-xl font-semibold mb-4">Available Collections</h3>
                <div className="grid grid-cols-2 gap-4">
                    {collections.map(collection => (
                        <button
                            key={collection.id}
                            onClick={() => setSelectedCollection(collection.id)}
                            className={`p-4 border rounded-lg text-left ${
                                selectedCollection === collection.id ? 'bg-blue-100' : ''
                            }`}
                        >
                            <h4 className="font-semibold">{collection.id}</h4>
                            <p className="text-sm text-gray-600">Partition Key: {collection.partitionKey}</p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Collection Data */}
            {selectedCollection && (
                <div className="p-4 border rounded-lg">
                    <h3 className="text-xl font-semibold mb-4">{selectedCollection} Data</h3>
                    
                    {/* Add New Item Form */}
                    <div className="mb-6">
                        <h4 className="font-semibold mb-2">Add New Item</h4>
                        <div className="space-y-4">
                            {fields.map((field, index) => (
                                <div key={index} className="space-y-2">
                                    <div className="grid grid-cols-3 gap-4">
                                        <input
                                            type="text"
                                            placeholder="Field Name"
                                            value={field.name}
                                            onChange={e => handleFieldChange(index, { name: e.target.value })}
                                            className="p-2 border rounded"
                                        />
                                        <select
                                            value={field.type}
                                            onChange={e => handleFieldChange(index, { type: e.target.value as 'single' | 'array' | 'multiArray' })}
                                            className="p-2 border rounded"
                                        >
                                            <option value="single">Single Value</option>
                                            <option value="array">Array</option>
                                            <option value="multiArray">Multi-dimensional Array</option>
                                        </select>
                                    </div>
                                    
                                    {field.type === 'single' && (
                                        <input
                                            type="text"
                                            placeholder="Value"
                                            value={field.value as string}
                                            onChange={e => handleFieldChange(index, { value: e.target.value })}
                                            className="p-2 border rounded w-full"
                                        />
                                    )}
                                    
                                    {field.type === 'array' && (
                                        <input
                                            type="text"
                                            placeholder="Values (comma-separated)"
                                            value={field.value as string}
                                            onChange={e => handleFieldChange(index, { value: e.target.value })}
                                            className="p-2 border rounded w-full"
                                        />
                                    )}
                                    
                                    {field.type === 'multiArray' && (
                                        <div className="space-y-2">
                                            {(field.value as string[][]).map((row, rowIndex) => (
                                                <div key={rowIndex} className="flex gap-2">
                                                    <input
                                                        type="text"
                                                        placeholder="Row values (comma-separated)"
                                                        value={row.join(', ')}
                                                        onChange={e => handleMultiArrayCellChange(index, rowIndex, e.target.value)}
                                                        className="p-2 border rounded flex-1"
                                                    />
                                                    {rowIndex === (field.value as string[][]).length - 1 && (
                                                        <button
                                                            onClick={() => handleAddRow(index)}
                                                            className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600"
                                                        >
                                                            Add Row
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                            <button
                                onClick={handleAddField}
                                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                            >
                                Add Field
                            </button>
                        </div>
                        <button
                            onClick={handleCreateItem}
                            className="mt-4 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                        >
                            Add Item
                        </button>
                    </div>

                    {/* Items List */}
                    <div className="space-y-4">
                        {renderCollectionItems(collectionData)}
                    </div>
                </div>
            )}

            {error && (
                <div className="mt-4 p-4 bg-red-100 text-red-700 rounded">
                    {error}
                </div>
            )}
        </div>
    );
} 