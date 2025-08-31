import React, { useState, useEffect } from 'react';
import { signup, getSchools, getCounties } from '../../services/api';
import { User, UserRole, School, ComplianceStatus, Class } from '../../types';

interface SignupPageProps {
  onLoginSuccess: (user: User) => void;
  onSwitchToLogin: () => void;
}

type NewSchoolData = Omit<School, 'id' | 'classes'> & { classes?: Class[] };

const SignupPage: React.FC<SignupPageProps> = ({ onLoginSuccess, onSwitchToLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.SchoolHead);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [schools, setSchools] = useState<School[]>([]);
  const [counties, setCounties] = useState<string[]>([]);
  
  const [selectedSchoolCounty, setSelectedSchoolCounty] = useState('');
  const [selectedSchoolId, setSelectedSchoolId] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  
  const [schoolHeadCountySearch, setSchoolHeadCountySearch] = useState('');
  const [schoolSearch, setSchoolSearch] = useState('');

  const [selectedCounty, setSelectedCounty] = useState('');
  const [officerCountySearch, setOfficerCountySearch] = useState('');

  const [isSchoolCountyListOpen, setIsSchoolCountyListOpen] = useState(false);
  const [isSchoolListOpen, setIsSchoolListOpen] = useState(false);
  const [isOfficerCountyListOpen, setIsOfficerCountyListOpen] = useState(false);

  const [newSchoolDetails, setNewSchoolDetails] = useState<NewSchoolData | null>(null);

  useEffect(() => {
    getSchools().then(setSchools).catch(console.error);
    getCounties().then(setCounties).catch(console.error);
  }, []);
  
  const selectedSchool = schools.find(s => s.id === selectedSchoolId);
  const selectedSchoolName = selectedSchool?.name;
  const classesForSelectedSchool = selectedSchool?.classes || [];
  const selectedClassName = classesForSelectedSchool.find(c => c.id === selectedClassId)?.name;


  const filteredSchools = selectedSchoolCounty
    ? schools.filter(s =>
        s.county === selectedSchoolCounty &&
        s.name.toLowerCase().includes(schoolSearch.toLowerCase())
      )
    : [];
  
  const filteredCountiesForOfficers = counties.filter(c =>
    c.toLowerCase().includes(officerCountySearch.toLowerCase())
  );

  const filteredCountiesForSchoolHead = counties.filter(c =>
    c.toLowerCase().includes(schoolHeadCountySearch.toLowerCase())
  );

  const handleAddNewSchool = () => {
    if (!schoolSearch.trim() || !selectedSchoolCounty) return;

    const newSchoolData: NewSchoolData = {
        name: schoolSearch.trim(),
        county: selectedSchoolCounty,
        ward: 'N/A',
        enrollment: 0,
        teachers: 0,
        studentTeacherRatio: 0,
        textbookRatio: 0,
        infrastructureStatus: 'Fair',
        complianceStatus: ComplianceStatus.Pending,
        location: { lat: -1.286389, lng: 36.817223 },
    };
    setNewSchoolDetails(newSchoolData);

    const tempId = `new-${Date.now()}`;
    const fullNewSchoolForUi: School = {
        ...newSchoolData,
        id: tempId,
        classes: [],
    };
    
    setSchools(prev => [...prev, fullNewSchoolForUi]);
    setSelectedSchoolId(tempId);
    setSchoolSearch('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (role === UserRole.SchoolHead || role === UserRole.ClassTeacher || role === UserRole.Teacher) {
        if (!selectedSchoolCounty) {
            setError('Please select your county.'); return;
        }
        if (!selectedSchoolId) {
            setError('Please select your school.'); return;
        }
    }
    if (role === UserRole.ClassTeacher && !selectedClassId) {
        setError('Please select your class.'); return;
    }
    if (role === UserRole.CountyOfficer && !selectedCounty) {
        setError('Please select a county.'); return;
    }

    setLoading(true);
    try {
      const isNewSchool = selectedSchoolId.startsWith('new-');
      const details = {
          schoolId: (role === UserRole.SchoolHead || role === UserRole.ClassTeacher || role === UserRole.Teacher) ? selectedSchoolId : undefined,
          classId: role === UserRole.ClassTeacher ? selectedClassId : undefined,
          county: role === UserRole.CountyOfficer ? selectedCounty : undefined,
      };

      const result = await signup(
        name, email, role, password, details, 
        (isNewSchool && role === UserRole.SchoolHead) ? newSchoolDetails : undefined
      );

      if (result.user) {
        onLoginSuccess(result.user);
      } else {
        setError(result.error || 'Signup failed.');
      }
    } catch (err) {
      setError('An unexpected error occurred during signup.');
    } finally {
      setLoading(false);
    }
  };
  
  const clearSchoolSelection = () => {
      setSelectedSchoolCounty('');
      setSelectedSchoolId('');
      setSelectedClassId('');
      setSchoolSearch('');
  };

  const SelectedDisplay: React.FC<{label: string, value: string, onClear: () => void}> = ({ label, value, onClear }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <div className="flex items-center justify-between mt-1 w-full p-3 border border-gray-300 rounded-md bg-gray-50">
            <span className="text-gray-800 font-medium">{value}</span>
            <button
                type="button"
                onClick={onClear}
                className="text-sm font-medium text-primary-light hover:text-primary focus:outline-none"
            >
                Change
            </button>
        </div>
    </div>
  );

  const renderSchoolHeadFields = () => (
    <>
      {!selectedSchoolCounty ? (
        <div className="space-y-1 relative">
          <label htmlFor="school-county-search" className="block text-sm font-medium text-gray-700">Select Your County</label>
          <input
              id="school-county-search"
              type="text"
              placeholder="Search for your county..."
              value={schoolHeadCountySearch}
              onChange={e => setSchoolHeadCountySearch(e.target.value)}
              onFocus={() => setIsSchoolCountyListOpen(true)}
              onBlur={() => setTimeout(() => setIsSchoolCountyListOpen(false), 200)}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-light focus:border-transparent"
          />
          {isSchoolCountyListOpen && (
              <ul className="absolute z-10 w-full border border-gray-300 rounded-md bg-white max-h-40 overflow-y-auto shadow-lg">
                  {filteredCountiesForSchoolHead.map(county => (
                      <li key={county} 
                          onMouseDown={() => {
                          setSelectedSchoolCounty(county);
                          setSelectedSchoolId('');
                          setSchoolSearch('');
                          }}
                          className="p-3 text-sm text-gray-800 cursor-pointer hover:bg-primary-light hover:text-white"
                      >
                          {county}
                      </li>
                  ))}
              </ul>
          )}
        </div>
      ) : (
        <>
          <SelectedDisplay label="Selected County" value={selectedSchoolCounty} onClear={clearSchoolSelection} />

          {!selectedSchoolId ? (
            <div className="space-y-1 relative">
                <label htmlFor="school-search" className="block text-sm font-medium text-gray-700">Select Your School</label>
                <input
                    id="school-search"
                    type="text"
                    placeholder={`Search for a school in ${selectedSchoolCounty}...`}
                    value={schoolSearch}
                    onChange={e => setSchoolSearch(e.target.value)}
                    onFocus={() => setIsSchoolListOpen(true)}
                    onBlur={() => setTimeout(() => setIsSchoolListOpen(false), 200)}
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-light focus:border-transparent"
                />
                {isSchoolListOpen && (
                  <ul className="absolute z-10 w-full border border-gray-300 rounded-md bg-white max-h-40 overflow-y-auto shadow-lg">
                      {filteredSchools.map(school => (
                          <li key={school.id} 
                              onMouseDown={() => setSelectedSchoolId(school.id)}
                              className="p-3 text-sm text-gray-800 cursor-pointer hover:bg-primary-light hover:text-white"
                          >
                          {school.name}
                          </li>
                      ))}
                      {schoolSearch && filteredSchools.length === 0 && role === UserRole.SchoolHead && (
                          <li onMouseDown={handleAddNewSchool} className="p-3 text-sm text-primary font-medium cursor-pointer hover:bg-primary-light hover:text-white">
                              Add "{schoolSearch}" as a new school
                          </li>
                      )}
                  </ul>
                )}
            </div>
          ) : (
              selectedSchoolName && (
                  <SelectedDisplay label="Selected School" value={selectedSchoolName} onClear={() => {
                      setSelectedSchoolId('');
                      setSelectedClassId('');
                      setSchoolSearch('');
                  }} />
              )
          )}
        </>
      )}
    </>
  );

  return (
    <div className="bg-white p-8 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Create an Account</h2>
      {error && <div className="bg-danger/20 text-danger-800 p-3 rounded-md mb-4 text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="hidden" name="form-name" value="signup" />
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
          <input id="name" name="name" type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-light focus:border-transparent" placeholder="John Doe" />
        </div>
        <div>
          <label htmlFor="email-signup" className="block text-sm font-medium text-gray-700">Email Address</label>
          <input id="email-signup" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-light focus:border-transparent" placeholder="john.doe@example.com"/>
        </div>
        <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700">Your Role</label>
            <select id="role" name="role" required value={role} onChange={(e) => {
                setRole(e.target.value as UserRole);
                clearSchoolSelection();
                setSelectedCounty('');
                setError(null);
            }} className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-light focus:border-transparent bg-white">
                <option value={UserRole.SchoolHead}>School Head</option>
                <option value={UserRole.Teacher}>Teacher</option>
                <option value={UserRole.ClassTeacher}>Class Teacher</option>
                <option value={UserRole.CountyOfficer}>County Officer</option>
            </select>
        </div>
        
        {(role === UserRole.SchoolHead || role === UserRole.ClassTeacher || role === UserRole.Teacher) && renderSchoolHeadFields()}

        {role === UserRole.ClassTeacher && selectedSchoolId && (
            <div>
                {!selectedClassId ? (
                    <>
                        <label htmlFor="class-select" className="block text-sm font-medium text-gray-700">Select Your Class</label>
                        <select id="class-select" required value={selectedClassId} onChange={e => setSelectedClassId(e.target.value)} className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-light focus:border-transparent bg-white">
                            <option value="" disabled>-- Select a class --</option>
                            {classesForSelectedSchool.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </>
                ) : (
                    selectedClassName && <SelectedDisplay label="Selected Class" value={selectedClassName} onClear={() => setSelectedClassId('')} />
                )}
            </div>
        )}

        {role === UserRole.CountyOfficer && (
             <>
                {!selectedCounty ? (
                    <div className="space-y-1 relative">
                        <label htmlFor="county-search" className="block text-sm font-medium text-gray-700">Select Your County</label>
                        <input id="county-search" type="text" aria-label="Search for a county" placeholder="Search for a county..." value={officerCountySearch} onChange={e => setOfficerCountySearch(e.target.value)} onFocus={() => setIsOfficerCountyListOpen(true)} onBlur={() => setTimeout(() => setIsOfficerCountyListOpen(false), 200)} className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-light focus:border-transparent" />
                        {isOfficerCountyListOpen && (
                            <ul className="absolute z-10 w-full border border-gray-300 rounded-md bg-white max-h-40 overflow-y-auto shadow-lg">
                                {filteredCountiesForOfficers.map(county => (
                                    <li key={county} onMouseDown={() => setSelectedCounty(county)} className="p-3 text-sm text-gray-800 cursor-pointer hover:bg-primary-light hover:text-white">{county}</li>
                                ))}
                            </ul>
                        )}
                    </div>
                ) : (
                     <SelectedDisplay label="Selected County" value={selectedCounty} onClear={() => setSelectedCounty('')} />
                )}
             </>
        )}

        <div>
          <label htmlFor="password-signup" className="block text-sm font-medium text-gray-700">Password</label>
          <input id="password-signup" name="password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-light focus:border-transparent" placeholder="••••••••"/>
        </div>
        <div>
          <button type="submit" disabled={loading} className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-light disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </div>
      </form>
      <p className="mt-6 text-center text-sm text-gray-600">
        Already have an account?{' '}
        <button onClick={onSwitchToLogin} className="font-medium text-primary-light hover:text-primary">
          Sign in
        </button>
      </p>
    </div>
  );
};

export default SignupPage;