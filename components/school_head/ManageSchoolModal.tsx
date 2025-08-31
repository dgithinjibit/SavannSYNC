import React, { useState, useEffect } from 'react';
import type { School, Class, Resource } from '../../types';
import { ResourceType } from '../../types';
import { CloseIcon, TrashIcon, PencilIcon } from '../icons';

interface ManageSchoolModalProps {
  isOpen: boolean;
  onClose: () => void;
  school: School;
  onSave: (updatedSchool: School) => void;
}

const ManageSchoolModal: React.FC<ManageSchoolModalProps> = ({ isOpen, onClose, school, onSave }) => {
  const [activeTab, setActiveTab] = useState('classes');
  const [editableSchool, setEditableSchool] = useState<School>(JSON.parse(JSON.stringify(school)));

  const [newClassName, setNewClassName] = useState('');
  const [newClassTeacher, setNewClassTeacher] = useState('');
  
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [editingResource, setEditingResource] = useState<Resource | null>(null);

  useEffect(() => {
    setEditableSchool(JSON.parse(JSON.stringify(school)));
    if (school.classes.length > 0) {
      setSelectedClassId(school.classes[0].id);
    }
  }, [school, isOpen]);

  const handleAddClass = () => {
    if (!newClassName.trim() || !newClassTeacher.trim()) return;
    const newClass: Class = {
      id: `cls-${Date.now()}`,
      name: newClassName,
      teacher: newClassTeacher,
      students: [],
      resources: [],
    };
    setEditableSchool(prev => ({
      ...prev,
      classes: [...prev.classes, newClass],
    }));
    setNewClassName('');
    setNewClassTeacher('');
  };
  
  const handleAddOrUpdateResource = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const resourceData = {
        name: formData.get('name') as string,
        type: formData.get('type') as ResourceType,
        quantity: parseInt(formData.get('quantity') as string, 10),
        subject: formData.get('subject') as string || undefined,
    };

    setEditableSchool(prev => {
        const newSchool = { ...prev };
        const classIndex = newSchool.classes.findIndex(c => c.id === selectedClassId);
        if (classIndex === -1) return newSchool;

        const classToUpdate = newSchool.classes[classIndex];
        if (editingResource) { // Update existing resource
            const resIndex = classToUpdate.resources.findIndex(r => r.id === editingResource.id);
            if (resIndex > -1) {
                classToUpdate.resources[resIndex] = { ...editingResource, ...resourceData };
            }
        } else { // Add new resource
            const newResource: Resource = { ...resourceData, id: `res-${Date.now()}` };
            classToUpdate.resources.push(newResource);
        }
        return newSchool;
    });

    setEditingResource(null);
    e.currentTarget.reset();
  }

  const handleDeleteResource = (resourceId: string) => {
      setEditableSchool(prev => {
          const newSchool = { ...prev };
          const classIndex = newSchool.classes.findIndex(c => c.id === selectedClassId);
          if (classIndex === -1) return newSchool;
          
          const classToUpdate = newSchool.classes[classIndex];
          classToUpdate.resources = classToUpdate.resources.filter(r => r.id !== resourceId);
          return newSchool;
      });
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-5 border-b">
          <h2 className="text-xl font-bold text-gray-800">Manage {school.name}</h2>
          <button onClick={onClose}><CloseIcon className="w-6 h-6" /></button>
        </div>

        <div className="border-b border-gray-200">
            <nav className="flex space-x-4 p-2" aria-label="Tabs">
                <button onClick={() => setActiveTab('classes')} className={`px-4 py-2 text-sm font-medium rounded-md ${activeTab === 'classes' ? 'bg-primary text-white' : 'text-gray-500 hover:text-gray-700'}`}>Manage Classes</button>
                <button onClick={() => setActiveTab('resources')} className={`px-4 py-2 text-sm font-medium rounded-md ${activeTab === 'resources' ? 'bg-primary text-white' : 'text-gray-500 hover:text-gray-700'}`}>Manage Resources</button>
            </nav>
        </div>

        <div className="p-6 max-h-[60vh] overflow-y-auto">
            {activeTab === 'classes' && (
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Add New Class</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                        <input value={newClassName} onChange={e => setNewClassName(e.target.value)} placeholder="Class Name (e.g., Grade 4)" className="md:col-span-1 w-full p-2 border rounded-md" />
                        <input value={newClassTeacher} onChange={e => setNewClassTeacher(e.target.value)} placeholder="Teacher's Name" className="md:col-span-1 w-full p-2 border rounded-md" />
                        <button onClick={handleAddClass} className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90">Add Class</button>
                    </div>
                     <hr className="my-4"/>
                    <h3 className="text-lg font-semibold">Existing Classes</h3>
                    <ul className="space-y-2">
                        {editableSchool.classes.map(c => <li key={c.id} className="p-2 border rounded-md bg-gray-50">{c.name} - {c.teacher}</li>)}
                    </ul>
                </div>
            )}
            {activeTab === 'resources' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h3 className="text-lg font-semibold mb-2">Select Class</h3>
                        <select value={selectedClassId} onChange={e => {setSelectedClassId(e.target.value); setEditingResource(null);}} className="w-full p-2 border rounded-md bg-white">
                            {editableSchool.classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                        <h3 className="text-lg font-semibold mt-4 mb-2">Resources in Class</h3>
                        <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                            {editableSchool.classes.find(c => c.id === selectedClassId)?.resources.map(res => (
                                <div key={res.id} className="flex justify-between items-center p-2 border rounded-md bg-gray-50">
                                    <span>{res.name} ({res.quantity})</span>
                                    <div>
                                        <button onClick={() => setEditingResource(res)} className="p-1 text-gray-500 hover:text-primary"><PencilIcon className="w-4 h-4" /></button>
                                        <button onClick={() => handleDeleteResource(res.id)} className="p-1 text-gray-500 hover:text-danger"><TrashIcon className="w-4 h-4" /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold mb-2">{editingResource ? 'Edit Resource' : 'Add New Resource'}</h3>
                        <form onSubmit={handleAddOrUpdateResource} className="space-y-3 bg-gray-50 p-4 rounded-md border">
                            <input name="name" defaultValue={editingResource?.name} placeholder="Resource Name" required className="w-full p-2 border rounded-md"/>
                            <select name="type" defaultValue={editingResource?.type} required className="w-full p-2 border rounded-md bg-white">
                                {Object.values(ResourceType).map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                            <input name="quantity" defaultValue={editingResource?.quantity} type="number" placeholder="Quantity" required className="w-full p-2 border rounded-md"/>
                             <input name="subject" defaultValue={editingResource?.subject} placeholder="Subject (e.g., English)" className="w-full p-2 border rounded-md"/>
                            <div className="flex gap-2">
                                <button type="submit" className="flex-1 bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90">{editingResource ? 'Update' : 'Add'}</button>
                                {editingResource && <button type="button" onClick={() => setEditingResource(null)} className="flex-1 bg-gray-200 px-4 py-2 rounded-md hover:bg-gray-300">Cancel</button>}
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t flex justify-end space-x-3">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
          <button onClick={() => onSave(editableSchool)} className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90">Save Changes</button>
        </div>
      </div>
    </div>
  );
};

export default ManageSchoolModal;