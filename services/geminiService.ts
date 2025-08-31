import type { School, Alert, Class } from '../types';
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const generateCountyPrompt = (schools: School[], alerts: Alert[]): string => {
  const schoolDataSummary = schools.slice(0, 10).map(s => 
    `- ${s.name} (${s.ward}): ${s.enrollment} students, ${s.teachers} teachers (Ratio: ${s.studentTeacherRatio.toFixed(1)}:1), Compliance: ${s.complianceStatus}`
  ).join('\n');

  const alertSummary = alerts.filter(a => a.severity === 'High').slice(0, 5).map(a => 
    `- ${a.schoolName}: ${a.type} - Severity: ${a.severity}`
  ).join('\n');

  return `
    Analyze the following ECDE center data and provide a concise summary with actionable recommendations for a COUNTY DIRECTOR. The data covers multiple counties in Kenya.

    **School Data Snapshot (Top 10):**
    ${schoolDataSummary}

    **High-Priority Alerts:**
    ${alertSummary}

    **Instructions:**
    1. Identify the top 3 most pressing issues at a county level (e.g., systemic student-teacher ratio problems, widespread infrastructure issues, common compliance failures).
    2. Suggest specific, actionable, high-level recommendations for a County Director to implement.
    3. Keep the summary professional and data-driven.
    4. Format the output as a JSON object with two keys: "summary" (a string) and "recommendations" (an array of strings).
  `;
};


export const getCountyAIInsights = async (schools: School[], alerts: Alert[]): Promise<{ summary: string; recommendations: string[] }> => {
  const prompt = generateCountyPrompt(schools, alerts);
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    summary: { type: Type.STRING },
                    recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ["summary", "recommendations"],
            }
        }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error fetching from Gemini API (County):", error);
    return { summary: "Error generating insights.", recommendations: ["Could not connect to the AI service. Please try again later."] };
  }
};


const generateSchoolHeadPrompt = (school: School, alerts: Alert[]): string => {
    const classSummary = school.classes.map(c => 
        `- ${c.name}: ${c.students.length} students, Teacher: ${c.teacher}. Resources: ${c.resources.filter(r => r.type === 'Book').length} book types.`
    ).join('\n');

    const alertSummary = alerts.map(a => `- ${a.type} (${a.severity}): ${a.description}`).join('\n');

    return `
        Analyze the data for a single ECDE center, "${school.name}", and provide actionable recommendations for the SCHOOL HEAD.

        **School Profile:**
        - Enrollment: ${school.enrollment} students, ${school.teachers} teachers
        - Student-Teacher Ratio: ${school.studentTeacherRatio.toFixed(1)}:1
        - Compliance: ${school.complianceStatus}
        - Infrastructure: ${school.infrastructureStatus}

        **Class Breakdown:**
        ${classSummary}

        **Active Alerts for this School:**
        ${alertSummary.length > 0 ? alertSummary : "No active alerts."}

        **Instructions:**
        1. Identify the top 2-3 most pressing issues for this specific school (e.g., resource gaps in a specific class, high student ratio, compliance problems).
        2. Suggest concrete, actionable steps the School Head can take to address these issues. Recommendations should be practical and specific to the school's data.
        3. Keep the tone supportive and constructive.
        4. Format the output as a JSON object with "summary" (string) and "recommendations" (array of strings).
    `;
};

export const getSchoolHeadAIInsights = async (school: School, allAlerts: Alert[]): Promise<{ summary: string; recommendations:string[] }> => {
    const schoolAlerts = allAlerts.filter(a => a.schoolId === school.id);
    const prompt = generateSchoolHeadPrompt(school, schoolAlerts);

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        summary: { type: Type.STRING },
                        recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ["summary", "recommendations"],
                }
            }
        });
        return JSON.parse(response.text);
    } catch (error) {
        console.error("Error fetching from Gemini API (School Head):", error);
        return { summary: "Error generating insights.", recommendations: ["Could not connect to the AI service. Please try again later."] };
    }
};

const generateResourcePlanPrompt = (school: School): string => {
    const classData = school.classes.map(c => 
        `- Class: ${c.name}\n  - Students: ${c.students.length}\n  - Resources: ${c.resources.length > 0 ? c.resources.map(r => `${r.quantity}x ${r.name} (${r.type})`).join(', ') : 'None'}`
    ).join('\n');

    return `
        Analyze the resource allocation for the ECDE center "${school.name}" and provide a strategic resource plan for the School Head.

        **School Profile:**
        - Total Enrollment: ${school.enrollment} students
        - Number of Classes: ${school.classes.length}

        **Current Class Resource Breakdown:**
        ${classData}

        **Instructions:**
        1. Based on Kenyan ECDE curriculum standards (e.g., student-to-book ratios, essential teaching aids for different grade levels), evaluate the current resource allocation for each class.
        2. Identify critical gaps, such as missing core subject textbooks, insufficient furniture for student numbers, or a lack of teaching aids.
        3. Provide a prioritized list of actionable recommendations for purchasing or reallocating resources to ensure an equitable and effective learning environment for all students.
        4. Format the output as a JSON object with two keys: "summary" (a string giving a high-level overview of the resource situation) and "recommendations" (an array of strings, where each string is a specific, actionable recommendation for a class or the school).
    `;
}

export const getSchoolResourceAIPlan = async (school: School): Promise<{ summary: string; recommendations: string[] }> => {
    const prompt = generateResourcePlanPrompt(school);
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        summary: { type: Type.STRING },
                        recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ["summary", "recommendations"],
                }
            }
        });
        return JSON.parse(response.text);
    } catch (error) {
        console.error("Error fetching from Gemini API (Resource Plan):", error);
        return { summary: "Error generating resource plan.", recommendations: ["Could not connect to the AI service to create a resource plan. Please try again later."] };
    }
};

const generateCompliancePrompt = (school: School): string => {
  return `
    Analyze the following ECDE center's data to determine if it meets compliance standards for certification.

    **Compliance Rules:**
    1.  Student-to-Teacher Ratio must be 40:1 or less.
    2.  Infrastructure Status must NOT be 'Poor'.

    **School Data:**
    - Name: ${school.name}
    - Student Enrollment: ${school.enrollment}
    - Number of Teachers: ${school.teachers}
    - Calculated Student-Teacher Ratio: ${school.studentTeacherRatio.toFixed(1)}:1
    - Infrastructure Status: ${school.infrastructureStatus}

    **Instructions:**
    Based *strictly* on the rules above, provide a JSON output.
    1.  Determine if the school is compliant.
    2.  Write a brief, professional summary of your analysis.
    3.  Provide a clear justification for your decision, referencing the school's data.
    4.  The output must be a JSON object with three keys: "isCompliant" (a boolean), "analysisSummary" (a string), and "justification" (a string).
  `;
};

export const getComplianceAnalysis = async (school: School): Promise<{ isCompliant: boolean; analysisSummary: string; justification: string; }> => {
  const prompt = generateCompliancePrompt(school);
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    isCompliant: { type: Type.BOOLEAN },
                    analysisSummary: { type: Type.STRING },
                    justification: { type: Type.STRING },
                },
                required: ["isCompliant", "analysisSummary", "justification"],
            }
        }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error fetching from Gemini API (Compliance Analysis):", error);
    return {
      isCompliant: false,
      analysisSummary: "Error during AI analysis.",
      justification: "Could not connect to the AI service to perform compliance check. Please try again later."
    };
  }
};