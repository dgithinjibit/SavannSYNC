import type { School, Alert, LedgerEntry, CountyMetrics, User, Class, Resource, ComplianceRequest, Student } from '../types';
import { ComplianceStatus, AlertSeverity, LedgerEntryType, UserRole, ResourceType } from '../types';

// --- DATA GENERATION UTILITIES ---

const WARDS = ['Kibera', 'Westlands', 'Mathare', 'Kileleshwa', 'Embakasi', 'Dagoretti', 'Langata', 'Roysambu'];
const SCHOOL_PREFIXES = ['Green Valley', 'Bright Star', 'Future Leaders', 'Savanna', 'Uhuru', 'Rising Sun'];
const SCHOOL_SUFFIXES = ['ECDE Center', 'Academy', 'Primary School', 'Early Learning', 'Montessori'];
const INFRASTRUCTURE_STATUSES: ('Good' | 'Fair' | 'Poor')[] = ['Good', 'Fair', 'Poor'];
const CLASS_NAMES = ['PP1', 'PP2', 'Grade 1', 'Grade 2', 'Grade 3'];
const TEACHERS_NAMES = ['Ms. Onyango', 'Mr. Kamau', 'Ms. Wanjiku', 'Mr. Omondi', 'Ms. Cherono', 'Mr. Mutua'];
const STUDENT_NAMES = [
    'Abdi', 'Achieng', 'Adhiambo', 'Ali', 'Amani', 'Atieno', 'Baraka', 'Boke', 'Chebet', 'Chepkoech', 'Cherono',
    'Chomba', 'Fatuma', 'Gacheri', 'Gitau', 'Imani', 'Jabari', 'Jelani', 'Juma', 'Kabili', 'Kamau', 'Kariuki', 'Kioko',
    'Makena', 'Mumbi', 'M Muthoni', 'Mwangi', 'Nekesa', 'Nia', 'Njeri', 'Njoroge', 'Nyambura', 'Nzuri', 'Odhiambo', 'Okoth',
    'Omondi', 'Onyango', 'Simba', 'Tatu', 'Wairimu', 'Wambui', 'Wanjiku', 'Zawadi', 'Zuri'
];

const KENYAN_CURRICULUM_BOOKS = {
    'English': ["Tusome English G1", "Start-A-Library G1", "Spot On English G1"],
    'Mathematics': ["Spot On Mathematics G1", "Tusome Mathematics G2", "New Primary Maths G3"],
    'Kiswahili': ["Tusome Kiswahili G1", "Jitayarishe Kusoma G2"],
};

const KENYAN_COUNTIES = [
    'Baringo', 'Bomet', 'Bungoma', 'Busia', 'Elgeyo-Marakwet', 'Embu', 'Garissa',
    'Homa Bay', 'Isiolo', 'Kajiado', 'Kakamega', 'Kericho', 'Kiambu', 'Kilifi',
    'Kirinyaga', 'Kisii', 'Kisumu', 'Kitui', 'Kwale', 'Laikipia', 'Lamu',
    'Machakos', 'Makueni', 'Mandera', 'Marsabit', 'Meru', 'Migori', 'Mombasa',
    'Muranga', 'Nairobi', 'Nakuru', 'Nandi', 'Narok', 'Nyamira', 'Nyandarua',
    'Nyeri', 'Samburu', 'Siaya', 'Taita-Taveta', 'Tana River', 'Tharaka-Nithi',
    'Trans Nzoia', 'Turkana', 'Uasin Gishu', 'Vihiga', 'Wajir', 'West Pokot'
];

const getRandomElement = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const getRandomNumber = (min: number, max: number): number => Math.floor(Math.random() * (max - min + 1)) + min;
const createId = (prefix: string, index: number): string => `${prefix}${String(index).padStart(3, '0')}`;
const createTxHash = (): string => `0x${[...Array(12)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')}...`;

const generateResourcesForClass = (className: string): Resource[] => {
    const resources: Resource[] = [];
    let resourceId = 1;
    Object.keys(KENYAN_CURRICULUM_BOOKS).forEach(subject => {
        const bookName = getRandomElement(KENYAN_CURRICULUM_BOOKS[subject as keyof typeof KENYAN_CURRICULUM_BOOKS]);
        resources.push({
            id: `res-${className}-${resourceId++}`,
            name: bookName,
            type: ResourceType.Book,
            quantity: getRandomNumber(20, 50),
            subject,
        });
    });
    resources.push({
        id: `res-${className}-${resourceId++}`,
        name: 'Desks',
        type: ResourceType.Furniture,
        quantity: getRandomNumber(15, 25),
    });
    return resources;
}

const generateStudents = (count: number): Student[] => {
    const students: Student[] = [];
    const usedNames = new Set<string>();
    for (let i = 0; i < count; i++) {
        let name: string;
        do {
            name = getRandomElement(STUDENT_NAMES);
        } while (usedNames.has(name));
        usedNames.add(name);
        students.push({
            id: `stud-${i + 1}`,
            name: name,
        });
    }
    return students;
}

const generateClasses = (teacherCount: number, totalEnrollment: number): Class[] => {
    const classes: Class[] = [];
    const classCount = Math.min(teacherCount, CLASS_NAMES.length);
    if (classCount === 0) return [];
    
    const baseStudentsPerClass = Math.floor(totalEnrollment / classCount);

    for (let i = 0; i < classCount; i++) {
        const studentVariance = Math.floor(baseStudentsPerClass * 0.2);
        const studentsInClass = baseStudentsPerClass - studentVariance + getRandomNumber(0, studentVariance * 2);
        const className = CLASS_NAMES[i];
        classes.push({
            id: `cls-${i + 1}`,
            name: className,
            students: generateStudents(studentsInClass),
            teacher: getRandomElement(TEACHERS_NAMES),
            resources: generateResourcesForClass(className),
        });
    }
    return classes;
}

const generateSchools = (count: number): School[] => {
    const schools: School[] = [];
    for (let i = 1; i <= count; i++) {
        const name = `${getRandomElement(SCHOOL_PREFIXES)} ${getRandomElement(SCHOOL_SUFFIXES)}`;
        const ward = getRandomElement(WARDS);
        // Cycle through counties to ensure even distribution, guaranteeing every county has schools.
        const county = KENYAN_COUNTIES[(i - 1) % KENYAN_COUNTIES.length];
        const enrollment = getRandomNumber(50, 250);
        const teachers = getRandomNumber(2, 10);
        const studentTeacherRatio = teachers > 0 ? enrollment / teachers : 0;
        const textbookRatio = getRandomNumber(1, 5);
        const infrastructureStatus = getRandomElement(INFRASTRUCTURE_STATUSES);

        let complianceStatus: ComplianceStatus;
        if (studentTeacherRatio > 40 || infrastructureStatus === 'Poor' || textbookRatio > 3) {
            complianceStatus = ComplianceStatus.NonCompliant;
        } else if (studentTeacherRatio > 35 || infrastructureStatus === 'Fair') {
            complianceStatus = ComplianceStatus.Pending;
        } else {
            complianceStatus = ComplianceStatus.Compliant;
        }

        schools.push({
            id: createId('S', i),
            name: `${name} (${ward})`,
            county,
            ward,
            enrollment,
            teachers,
            studentTeacherRatio,
            textbookRatio,
            infrastructureStatus,
            complianceStatus,
            location: {
                lat: -1.286389 + (Math.random() - 0.5) * 0.2,
                lng: 36.817223 + (Math.random() - 0.5) * 0.2,
            },
            classes: generateClasses(teachers, enrollment),
        });
    }
    return schools;
};

// ... (rest of generation functions are the same)
const generateAlerts = (schools: School[]): Alert[] => {
    const alerts: Alert[] = [];
    let alertIndex = 1;
    schools.forEach(school => {
        if (school.complianceStatus === ComplianceStatus.NonCompliant) {
            if (school.studentTeacherRatio > 40) {
                alerts.push({
                    id: createId('A', alertIndex++),
                    schoolId: school.id,
                    schoolName: school.name,
                    type: 'Student-Teacher Ratio',
                    severity: AlertSeverity.High,
                    description: `Student-Teacher ratio is ${school.studentTeacherRatio.toFixed(1)}:1, exceeding the 40:1 limit.`,
                    timestamp: new Date(Date.now() - getRandomNumber(1, 10) * 24 * 60 * 60 * 1000).toISOString(),
                });
            }
            if (school.infrastructureStatus === 'Poor') {
                 alerts.push({
                    id: createId('A', alertIndex++),
                    schoolId: school.id,
                    schoolName: school.name,
                    type: 'Infrastructure',
                    severity: AlertSeverity.Medium,
                    description: 'Infrastructure reported as Poor. Inspection required.',
                    timestamp: new Date(Date.now() - getRandomNumber(1, 10) * 24 * 60 * 60 * 1000).toISOString(),
                });
            }
        }
         if (school.complianceStatus === ComplianceStatus.Pending) {
                alerts.push({
                    id: createId('A', alertIndex++),
                    schoolId: school.id,
                    schoolName: school.name,
                    type: 'Certification',
                    severity: AlertSeverity.Low,
                    description: `Pending compliance review for teacher certifications.`,
                    timestamp: new Date(Date.now() - getRandomNumber(5, 20) * 24 * 60 * 60 * 1000).toISOString(),
                });
            }
    });
    return alerts.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

const generateLedger = (count: number): LedgerEntry[] => {
    const entries: LedgerEntry[] = [];
    for (let i = 1; i <= count; i++) {
        const type = getRandomElement(Object.values(LedgerEntryType));
        let details = '';
        let amount: number | undefined = undefined;
        switch (type) {
            case LedgerEntryType.FundDisbursement:
                details = `Q${getRandomNumber(1,4)} ${new Date().getFullYear()} Grant for ${getRandomElement(WARDS)} Ward`;
                amount = getRandomNumber(250000, 1000000);
                break;
            case LedgerEntryType.Certification:
                details = `Teacher Training Program Completion - Cohort ${getRandomNumber(1,10)}`;
                break;
            case LedgerEntryType.ResourceAllocation:
                 details = `Distribution of ${getRandomNumber(100, 2000)} textbooks`;
                break;
        }
        entries.push({
            id: createId('L', i),
            type,
            details,
            amount,
            timestamp: new Date(Date.now() - getRandomNumber(5, 100) * 24 * 60 * 60 * 1000).toISOString(),
            transactionHash: createTxHash(),
        });
    }
    return entries.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

const calculateMetrics = (schools: School[]): CountyMetrics => {
    const totalStudents = schools.reduce((sum, school) => sum + school.enrollment, 0);
    const totalTeachers = schools.reduce((sum, school) => sum + school.teachers, 0);
    const compliantSchools = schools.filter(s => s.complianceStatus === ComplianceStatus.Compliant).length;
    const overallCompliance = schools.length > 0 ? Math.round((compliantSchools / schools.length) * 100) : 0;
    
    return {
        totalSchools: schools.length,
        totalStudents,
        totalTeachers,
        overallCompliance,
    };
};


const schools: School[] = generateSchools(250); // Increased count for better county distribution
const alerts: Alert[] = generateAlerts(schools);
const ledger: LedgerEntry[] = generateLedger(50);
const metrics: CountyMetrics = calculateMetrics(schools);
const users: User[] = [
    { id: 'u1', name: 'County Director', email: 'county@example.com', role: UserRole.CountyOfficer, county: 'Kiambu', avatarUrl: '' },
    { id: 'u3', name: 'School Head', email: 'head@example.com', role: UserRole.SchoolHead, schoolId: 'S001', avatarUrl: '' },
    { id: 'u4', name: 'Class Teacher', email: 'teacher@example.com', role: UserRole.ClassTeacher, schoolId: 'S001', classId: 'cls-1', avatarUrl: ''},
    { id: 'u5', name: 'Unassigned Teacher', email: 'unassigned@example.com', role: UserRole.Teacher, schoolId: 'S001', avatarUrl: '' }
];
const complianceRequests: ComplianceRequest[] = [];

// --- API FUNCTIONS ---

const simulateFetch = <T,>(data: T): Promise<T> => 
  new Promise(resolve => setTimeout(() => resolve(JSON.parse(JSON.stringify(data)))), 500));

export const getSchools = (): Promise<School[]> => simulateFetch(schools);
export const getSchoolById = (id: string): Promise<School | undefined> => simulateFetch(schools.find(s => s.id === id));
export const getCounties = (): Promise<string[]> => simulateFetch(KENYAN_COUNTIES.sort());
export const getAlerts = (): Promise<Alert[]> => simulateFetch(alerts);
export const getLedger = (): Promise<LedgerEntry[]> => simulateFetch(ledger);
export const getCountyMetrics = (): Promise<CountyMetrics> => simulateFetch(metrics);

export const updateSchool = (updatedSchool: School): Promise<{success: boolean}> => {
    const schoolIndex = schools.findIndex(s => s.id === updatedSchool.id);
    if (schoolIndex > -1) {
        schools[schoolIndex] = updatedSchool;
        console.log(`School ${updatedSchool.id} updated successfully.`);
        return simulateFetch({ success: true });
    }
    console.error(`Update failed: School with id ${updatedSchool.id} not found.`);
    return simulateFetch({ success: false });
};

export const getComplianceRequests = (): Promise<ComplianceRequest[]> => {
    const pending = complianceRequests.filter(r => r.status === 'Pending');
    return simulateFetch(pending);
};

export const hasPendingRequest = (schoolId: string): Promise<boolean> => {
    const has = complianceRequests.some(r => r.schoolId === schoolId && r.status === 'Pending');
    return simulateFetch(has);
};

export const createComplianceRequest = (schoolId: string): Promise<ComplianceRequest | { error: string }> => {
    if (complianceRequests.some(r => r.schoolId === schoolId && r.status === 'Pending')) {
        return simulateFetch({ error: 'A pending request already exists for this school.' });
    }
    const school = schools.find(s => s.id === schoolId);
    if (!school) {
        return simulateFetch({ error: 'School not found.' });
    }
    const newRequest: ComplianceRequest = {
        id: `CR${String(complianceRequests.length + 1).padStart(3, '0')}`,
        schoolId,
        schoolName: school.name,
        requestTimestamp: new Date().toISOString(),
        status: 'Pending',
    };
    complianceRequests.push(newRequest);
    return simulateFetch(newRequest);
};

export const approveComplianceRequest = (requestId: string, approverName: string): Promise<{ success: boolean }> => {
    const request = complianceRequests.find(r => r.id === requestId);
    if (!request) return simulateFetch({ success: false });

    const schoolIndex = schools.findIndex(s => s.id === request.schoolId);
    if (schoolIndex === -1) return simulateFetch({ success: false });

    request.status = 'Approved';
    schools[schoolIndex].complianceStatus = ComplianceStatus.Compliant;

    // Create notification for school head
    const notification = {
        title: "Compliance Certified!",
        message: `Congratulations! Your school has been successfully certified as compliant by the AI Compliance Agent and approved by County Director, ${approverName}.`,
        timestamp: new Date().toISOString()
    };
    try {
        localStorage.setItem(`notification_FOR_SCHOOL_${schools[schoolIndex].id}`, JSON.stringify(notification));
    } catch (e) {
        console.error("Could not set notification in localStorage", e);
    }


    return simulateFetch({ success: true });
};


export const login = (email: string, _password?: string): Promise<{user: User | null; error?: string}> => {
    console.log(`Attempting login for: ${email}`);
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
        return simulateFetch({ user });
    }
    return simulateFetch({ user: null, error: 'Invalid credentials. Please try again.' });
};

export const signup = (
    name: string, 
    email: string, 
    role: UserRole, 
    password?: string,
    details?: { schoolId?: string; county?: string; classId?: string; },
    newSchoolDetails?: Omit<School, 'id' | 'classes'> & { classes?: Class[] }
): Promise<{user: User | null; error?: string}> => {
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        return simulateFetch({ user: null, error: 'An account with this email already exists.' });
    }
    
    let newUser: User | null = null;

    if (role === UserRole.SchoolHead) {
        let schoolIdToAssign = details?.schoolId;
        if (newSchoolDetails) {
            const newSchool: School = {
                ...newSchoolDetails,
                id: createId('S', schools.length + 1),
                classes: newSchoolDetails.classes || [],
            };
            schools.push(newSchool);
            schoolIdToAssign = newSchool.id;
        }
        
        if (!schoolIdToAssign) {
             return simulateFetch({ user: null, error: 'A school must be selected or created for a School Head account.' });
        }
        newUser = {
            id: `u${users.length + 1}`, name, email, role, schoolId: schoolIdToAssign,
        };

    } else if (role === UserRole.ClassTeacher) {
        if (!details?.schoolId || !details?.classId) {
            return simulateFetch({ user: null, error: 'A school and class must be selected for a Class Teacher account.' });
        }
        newUser = {
            id: `u${users.length + 1}`, name, email, role, schoolId: details.schoolId, classId: details.classId,
        };
    } else if (role === UserRole.Teacher) {
        if (!details?.schoolId) {
            return simulateFetch({ user: null, error: 'A school must be selected for a Teacher account.' });
        }
        newUser = {
            id: `u${users.length + 1}`, name, email, role, schoolId: details.schoolId,
        };
    } else if (role === UserRole.CountyOfficer) {
         if (!details?.county) {
            return simulateFetch({ user: null, error: 'A county must be selected for this role.' });
        }
        newUser = {
            id: `u${users.length + 1}`, name, email, role, county: details.county,
        };
    }

    if (newUser) {
        users.push(newUser);
        console.log(`New user created: ${JSON.stringify(newUser)}`);
        return simulateFetch({ user: newUser });
    }
    
    return simulateFetch({ user: null, error: 'Invalid role specified for signup.' });
};

export const updateUser = (userId: string, updates: Partial<Pick<User, 'name' | 'avatarUrl'>>): Promise<User | null> => {
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex > -1) {
        const updatedUser = { ...users[userIndex], ...updates };
        users[userIndex] = updatedUser;
        console.log(`User ${userId} updated:`, updates);
        return simulateFetch(users[userIndex]);
    }
    return simulateFetch(null);
};