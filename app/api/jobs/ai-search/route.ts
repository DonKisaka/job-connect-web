import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateObject } from 'ai';
import { gemini } from '@/lib/ai/gemini';
import { z } from 'zod';

const searchCriteriaSchema = z.object({
  keywords: z.array(z.string()).optional().describe("An array of strings containing job titles, technologies, or other relevant terms (e.g., ['React Developer', 'frontend', 'typescript'])."),
  location: z.string().optional().describe("A string representing the desired job location (e.g., 'New York, NY')."),
  experienceLevel: z.enum(["ENTRY", "JUNIOR", "MID", "SENIOR", "LEAD", "EXECUTIVE"]).optional().describe("A string that must be one of the specified enum values."),
  employmentType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP"]).optional().describe("A string that must be one of the specified enum values."),
}).describe("The structured search criteria extracted from the user's query for jobs.");

const systemInstruction = `You are an expert job search assistant. Your task is to analyze a user's natural language query and convert it into a structured JSON object for a database search.

1.  **Analyze the user's query**: Identify key concepts, job titles, technologies, locations, experience levels, and employment types.
2.  **Expand Keywords**: For the 'keywords' field, break down the query into individual, meaningful terms. Also, add relevant synonyms. For example, if the user searches for "senior architect engineer", you should generate keywords like ["senior", "architect", "engineer", "software", "lead", "technical"]. This ensures a wider net is cast.
3.  **Extract Structured Data**: Populate the other fields like \`location\`, \`experienceLevel\`, and \`employmentType\` if they are mentioned.
4.  **Return ONLY JSON**: Your final output must be only a valid JSON object with no extra text or explanations.

Analyze the user's query and return ONLY a valid JSON object with the extracted fields. If a field is not mentioned, omit it from the JSON.

Example Query: "Find me a senior React developer in Nairobi for a full-time role"
Example JSON Output:
{
  "keywords": ["senior", "React", "developer", "frontend", "software engineer"],
  "location": "Nairobi",
  "experienceLevel": "SENIOR",
  "employmentType": "FULL_TIME"
}

Example Query: "part-time data science internships in SF"
Example JSON Output:
{
  "keywords": ["data science", "data scientist", "intern", "internship", "machine learning"],
  "location": "SF",
  "employmentType": "INTERNSHIP"
}`;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('query');

  if (!query) {
    return NextResponse.json({ message: 'Search query is required' }, { status: 400 });
  }

  try {
    const { object: searchCriteria } = await generateObject({
      model: gemini,
      schema: searchCriteriaSchema,
      prompt: query,
      system: systemInstruction,
    });

    const where: any = {
      status: 'ACTIVE',
      AND: [],
    };

    if (searchCriteria.keywords && searchCriteria.keywords.length > 0) {
      where.AND.push({
        OR: searchCriteria.keywords.map((keyword: string) => ({
          OR: [
            { title: { contains: keyword, mode: 'insensitive' } },
            { description: { contains: keyword, mode: 'insensitive' } },
            { skills: { some: { skill: { name: { contains: keyword, mode: 'insensitive' } } } } },
            { department: { contains: keyword, mode: 'insensitive' } },
            { company: { industry: { contains: keyword, mode: 'insensitive' } } },
          ],
        })),
      });
    }

    if (searchCriteria.location) {
      where.AND.push({
        location: { contains: searchCriteria.location, mode: 'insensitive' },
      });
    }

    if (searchCriteria.experienceLevel) {
      where.experienceLevel = searchCriteria.experienceLevel;
    }

    if (searchCriteria.employmentType) {
      where.employmentType = searchCriteria.employmentType;
    }

    const jobs = await prisma.job.findMany({
      where,
      include: {
        company: {
          select: {
            name: true,
            logoUrl: true,
          },
        },
        skills: {
          include: {
            skill: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(jobs);
  } catch (error) {
    console.error('AI search error:', error);
    return NextResponse.json({ message: 'Failed to perform AI-powered search' }, { status: 500 });
  }
}