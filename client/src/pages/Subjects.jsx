// client/src/pages/Subjects.jsx
import React, { useEffect, useState } from 'react';
import { getSubjects, createSubject, updateSubject, deleteSubject } from '../services/subjectService';
import { Book, Calendar, Clock, Target, Plus, X, Edit, Trash2 } from 'lucide-react';

const SubjectForm = ({ onSubmit, initialData = {}, onCancel }) => {
    const [name, setName] = useState(initialData.name || '');
    const [difficultyLevel, setDifficultyLevel] = useState(initialData.difficultyLevel || 1);
    const [hoursPerWeek, setHoursPerWeek] = useState(initialData.hoursPerWeek || 5);
    const [priorityWeight, setPriorityWeight] = useState(initialData.priorityWeight || 1);
    const [deadline, setDeadline] = useState(initialData.deadline ? new Date(initialData.deadline).toISOString().substring(0, 10) : '');
    const [examDate, setExamDate] = useState(initialData.examDate ? new Date(initialData.examDate).toISOString().substring(0, 10) : '');
    const [topics, setTopics] = useState(initialData.topics || []);
    const [newTopic, setNewTopic] = useState('');

    const handleAddTopic = () => {
        if (newTopic.trim()) {
            setTopics([...topics, { name: newTopic.trim(), completed: false }]);
            setNewTopic('');
        }
    };

    const handleRemoveTopic = (index) => {
        setTopics(topics.filter((_, i) => i !== index));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        let finalTopics = [...topics];
        if (newTopic.trim()) {
            finalTopics.push({ name: newTopic.trim(), completed: false });
        }

        const payload = {
            name,
            difficultyLevel: Number(difficultyLevel),
            hoursPerWeek: Number(hoursPerWeek),
            priorityWeight: Number(priorityWeight),
            deadline: deadline ? new Date(deadline) : undefined,
            examDate: examDate ? new Date(examDate) : undefined,
            topics: finalTopics,
        };
        onSubmit(payload);
    };

    return (
        <form onSubmit={handleSubmit} className="glass-panel p-6 mb-8 animate-in slide-in-from-top duration-500">
            <h2 className="text-xl font-bold text-slate-800 mb-6 border-b border-slate-200 pb-2">
                {initialData._id ? 'Edit Subject' : 'Add New Subject'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Subject Name</label>
                    <input
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                        className="w-full bg-white/50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
                        placeholder="e.g. Advanced Calculus"
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Difficulty (1‑5)</label>
                    <input type="number" min="1" max="5" value={difficultyLevel} onChange={e => setDifficultyLevel(e.target.value)} required
                        className="w-full bg-white/50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Hours/Week</label>
                    <input type="number" min="1" value={hoursPerWeek} onChange={e => setHoursPerWeek(e.target.value)} required
                        className="w-full bg-white/50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Priority Weight</label>
                    <input type="number" min="0" value={priorityWeight} onChange={e => setPriorityWeight(e.target.value)} required
                        className="w-full bg-white/50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Deadline</label>
                    <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)}
                        className="w-full bg-white/50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Exam Date</label>
                    <input type="date" value={examDate} onChange={e => setExamDate(e.target.value)}
                        className="w-full bg-white/50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                    />
                </div>
            </div>
            <div className="mt-6">
                <label className="block text-sm font-bold text-slate-700 mb-2">Topics</label>
                <div className="flex space-x-2">
                    <input
                        value={newTopic}
                        onChange={e => setNewTopic(e.target.value)}
                        placeholder="Add topic"
                        className="flex-1 bg-white/50 border border-slate-200 rounded-xl px-4 py-2 text-slate-800 focus:ring-2 focus:ring-cyan-500 outline-none"
                    />
                    <button type="button" onClick={handleAddTopic} className="px-4 py-2 bg-slate-100 text-teal-600 border border-teal-200 rounded-xl hover:bg-teal-50 transition">
                        <Plus size={20} />
                    </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                    {topics.map((t, i) => (
                        <div key={i} className="flex items-center bg-white border border-slate-200 rounded-lg px-3 py-1 text-sm text-slate-600">
                            <span>{t.name}</span>
                            <button type="button" onClick={() => handleRemoveTopic(i)} className="ml-2 text-rose-400 hover:text-rose-600">
                                <X size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
            <div className="flex justify-end space-x-4 mt-8 pt-4 border-t border-slate-200">
                {onCancel && (
                    <button type="button" onClick={onCancel} className="px-6 py-2 text-slate-500 hover:text-slate-800 transition font-medium">
                        Cancel
                    </button>
                )}
                <button type="submit" className="px-8 py-2 bg-gradient-to-r from-teal-400 to-blue-500 text-white font-bold rounded-xl hover:shadow-blue-500/30 transition-all transform hover:-translate-y-1">
                    Save Subject
                </button>
            </div>
        </form>
    );
};

const Subjects = () => {
    const [subjects, setSubjects] = useState([]);
    const [editing, setEditing] = useState(null); // subject id
    const [showForm, setShowForm] = useState(false);

    const loadSubjects = async () => {
        try {
            const data = await getSubjects();
            setSubjects(data);
        } catch (err) {
            console.error(err);
            alert(err.message || 'Failed to load subjects. Please refresh the page.');
        }
    };

    useEffect(() => {
        loadSubjects();
    }, []);

    const handleCreate = async (payload) => {
        try {
            await createSubject(payload);
            setShowForm(false);
            loadSubjects();
        } catch (err) {
            console.error(err);
            alert(err.message || 'Failed to save subject. Please check all required fields and try again.');
        }
    };

    const handleUpdate = async (payload) => {
        try {
            await updateSubject(editing, payload);
            setEditing(null);
            setShowForm(false);
            loadSubjects();
        } catch (err) {
            console.error(err);
            alert(err.message || 'Failed to update subject. Please try again.');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this subject?')) {
            try {
                await deleteSubject(id);
                loadSubjects();
            } catch (err) {
                console.error(err);
                alert(err.message || 'Failed to delete subject.');
            }
        }
    };

    const startEdit = (subject) => {
        setEditing(subject._id);
        setShowForm(true);
    };

    const cancelForm = () => {
        setEditing(null);
        setShowForm(false);
    };

    const currentData = editing ? subjects.find(s => s._id === editing) : {};

    return (
        <div className="max-w-7xl mx-auto pb-12 animate-in fade-in duration-700 px-4 md:px-0">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-4xl font-black text-slate-800 tracking-tight">My Subjects</h1>
                    <p className="text-slate-500 mt-1">Manage your academic universe</p>
                </div>
                <button
                    onClick={() => { setShowForm(true); setEditing(null); }}
                    className="flex items-center gap-2 btn-3d"
                >
                    <Plus size={20} /> Add Subject
                </button>
            </div>

            {showForm && (
                <SubjectForm
                    onSubmit={editing ? handleUpdate : handleCreate}
                    initialData={currentData}
                    onCancel={cancelForm}
                />
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {subjects.map((sub) => (
                    <div key={sub._id} className="group relative glass-panel p-6 hover:-translate-y-2 transition-all duration-300 border-l-4" style={{ borderLeftColor: sub.difficultyLevel > 3 ? '#a855f7' : '#2dd4bf' }}>
                        <div className="flex justify-between items-start mb-4">
                            <h2 className="text-2xl font-bold text-slate-800 group-hover:text-teal-600 transition-colors">{sub.name}</h2>
                            <div className="bg-white/50 p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                                <button onClick={() => startEdit(sub)} className="text-teal-600 hover:text-teal-800 transition"><Edit size={16} /></button>
                                <button onClick={() => handleDelete(sub._id)} className="text-rose-400 hover:text-rose-600 transition"><Trash2 size={16} /></button>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center text-slate-600">
                                <Target size={16} className="mr-3 text-purple-500" />
                                <span className="text-sm">Difficulty: </span>
                                <span className="ml-auto font-bold text-slate-800">{sub.difficultyLevel}/5</span>
                            </div>
                            <div className="flex items-center text-slate-600">
                                <Clock size={16} className="mr-3 text-blue-500" />
                                <span className="text-sm">Hours/Week: </span>
                                <span className="ml-auto font-bold text-slate-800">{sub.hoursPerWeek}h</span>
                            </div>
                            {sub.examDate && (
                                <div className="flex items-center text-slate-600 bg-rose-50 p-2 rounded-lg mt-2">
                                    <Calendar size={16} className="mr-3 text-rose-500" />
                                    <span className="text-xs font-bold text-rose-600">Exam: {new Date(sub.examDate).toLocaleDateString()}</span>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Subjects;
