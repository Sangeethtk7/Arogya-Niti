import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export interface PatientDetails {
    name: string;
    age: string;
    sex: string;
    bystanderName: string;
    phoneNumber: string;
    bloodGroup: string;
}

export function RegistrationPage() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState<PatientDetails>({
        name: '',
        age: '',
        sex: '',
        bystanderName: '',
        phoneNumber: '',
        bloodGroup: '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // In a real app we might save this to context/store
        // For now, pass via navigation state
        navigate('/symptoms', { state: { patientDetails: formData } });
    };

    return (
        <div className="container" style={{ maxWidth: '600px', margin: '2rem auto' }}>
            <header style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h1>🏥 New Patient Registration</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Enter patient details to begin assessment</p>
            </header>

            <div className="card">
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                    {/* Patient Name */}
                    <div className="form-group">
                        <label htmlFor="name">Patient Name</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            required
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="e.g. John Doe"
                            style={{ padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc', width: '100%' }}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        {/* Age */}
                        <div className="form-group" style={{ flex: 1 }}>
                            <label htmlFor="age">Age</label>
                            <input
                                type="number"
                                id="age"
                                name="age"
                                required
                                value={formData.age}
                                onChange={handleChange}
                                placeholder="e.g. 45"
                                style={{ padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc', width: '100%' }}
                            />
                        </div>

                        {/* Sex */}
                        <div className="form-group" style={{ flex: 1 }}>
                            <label htmlFor="sex">Sex</label>
                            <select
                                id="sex"
                                name="sex"
                                required
                                value={formData.sex}
                                onChange={handleChange}
                                style={{ padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc', width: '100%' }}
                            >
                                <option value="">Select...</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>

                    {/* Blood Group */}
                    <div className="form-group">
                        <label htmlFor="bloodGroup">Blood Group</label>
                        <select
                            id="bloodGroup"
                            name="bloodGroup"
                            value={formData.bloodGroup}
                            onChange={handleChange}
                            style={{ padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc', width: '100%' }}
                        >
                            <option value="">Unknown/Select...</option>
                            <option value="A+">A+</option>
                            <option value="A-">A-</option>
                            <option value="B+">B+</option>
                            <option value="B-">B-</option>
                            <option value="AB+">AB+</option>
                            <option value="AB-">AB-</option>
                            <option value="O+">O+</option>
                            <option value="O-">O-</option>
                        </select>
                    </div>

                    <hr style={{ margin: '1rem 0', borderColor: '#eee' }} />

                    <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Bystander / Contact Info</h3>

                    {/* Bystander Name */}
                    <div className="form-group">
                        <label htmlFor="bystanderName">Bystander Name</label>
                        <input
                            type="text"
                            id="bystanderName"
                            name="bystanderName"
                            value={formData.bystanderName}
                            onChange={handleChange}
                            placeholder="Name of person accompanying patient"
                            style={{ padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc', width: '100%' }}
                        />
                    </div>

                    {/* Phone Number */}
                    <div className="form-group">
                        <label htmlFor="phoneNumber">Phone Number</label>
                        <input
                            type="tel"
                            id="phoneNumber"
                            name="phoneNumber"
                            value={formData.phoneNumber}
                            onChange={handleChange}
                            placeholder="Contact number"
                            style={{ padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc', width: '100%' }}
                        />
                    </div>

                    <button
                        type="submit"
                        style={{
                            marginTop: '1rem',
                            padding: '1rem',
                            background: 'var(--primary)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            fontSize: '1rem'
                        }}
                    >
                        Next: Describe Symptoms →
                    </button>

                </form>
            </div>
        </div>
    );
}
