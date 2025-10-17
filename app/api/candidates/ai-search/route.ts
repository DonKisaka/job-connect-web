import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { gemini } from '@/lib/ai/gemini';
import { generateObject } from 'ai';
import { z } from 'zod';

const searchCriteriaSchema = z.object({
  skills: z.array(z.string()).optional().describe("A list of skills to filter by. Should be an exact match from the provided list."),
  location: z.string().optional().describe("The desired location of the candidate."),
  experienceLevels: z.array(z.enum(["ENTRY", "JUNIOR", "MID", "SENIOR", "LEAD", "EXECUTIVE"])).optional().describe("A list of experience levels to filter by. Map terms like '5+ years' or 'senior' to these."),
  minSalary: z.number().optional().describe("The minimum desired salary."),
  maxSalary: z.number().optional().describe("The maximum desired salary."),
  availability: z.array(z.enum(["OPEN", "ACTIVELY_SEARCHING", "NOT_LOOKING"])).optional().describe("Candidate's job-seeking availability. 'available immediately' implies 'ACTIVELY_SEARCHING'."),
  remotePreference: z.array(z.enum(["REMOTE", "ONSITE", "HYBRID"])).optional().describe("Candidate's work location preference."),
  bioKeywords: z.array(z.string()).optional().describe("A list of keywords to search for within the candidate's bio."),
}).describe("The structured search criteria extracted from the user's query. This will be used to filter candidates from a database.");

/**
 * Uses an LLM to parse a natural language query into structured search criteria.
 * @param query The natural language query from the user.
 * @returns A structured object with search criteria.
 */
async function parseQueryWithLLM(query: string): Promise<z.infer<typeof searchCriteriaSchema>> {
  const allSkills = await prisma.skill.findMany({ select: { name: true } });
  const skillNames = allSkills.map(s => s.name);

  const systemPrompt = `You are an expert recruitment assistant. Your task is to parse a user's natural language query for finding job candidates and convert it into a structured JSON object.

The JSON object must conform to the following Zod schema:
\`\`\`json
${JSON.stringify(searchCriteriaSchema.describe(""), null, 2)}
\`\`\`

Available skills for filtering: ${skillNames.join(', ')}.
Available enums:
- experienceLevel: ENTRY, JUNIOR, MID, SENIOR, LEAD, EXECUTIVE
- availability: OPEN, ACTIVELY_SEARCHING, NOT_LOOKING
- remotePreference: REMOTE, ONSITE, HYBRID

Analyze the user's query and extract the relevant criteria.
- For skills, only include skills that are present in the provided list of available skills.
- For experience, map terms like "5+ years", "senior", "lead" to the appropriate experience levels.
- For availability, "available immediately" or "looking now" implies 'ACTIVELY_SEARCHING'.
- For remotePreference, "fully remote" or "work from anywhere" implies 'REMOTE'.
- For salary, extract numerical values and assign them to minSalary or maxSalary.

If a criterion is not mentioned, omit it from the JSON object. Your response must be only the JSON object, with no additional text or explanations.`;

  try {
    const { object } = await generateObject({
      model: gemini,
      schema: searchCriteriaSchema,
      prompt: query,
      system: systemPrompt,
    });
    return object;
  } catch (error) {
    console.error("Error parsing query with LLM:", error);
    // Fallback to a simple parser or return an empty object on error
    return {};
  }
}

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'COMPANY') {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const query = searchParams.get('query');

  if (!query) {
    return NextResponse.json({ error: 'Search query is required' }, { status: 400 });
  }

  try {
    // Step 1: Parse the natural language query to get structured criteria.
    const criteria = await parseQueryWithLLM(query);

    // Step 2: Build the Prisma query based on the parsed criteria.
    const where: any = {
      profileVisibility: 'PUBLIC',
    };

    if (criteria.skills && criteria.skills.length > 0) {
      where.skills = {
        some: {
          skill: {
            name: { in: criteria.skills, mode: 'insensitive' }
          }
        }
      };
    }

    if (criteria.experienceLevels && criteria.experienceLevels.length > 0) {
      where.experienceLevel = {
        in: criteria.experienceLevels,
      };
    }

    if (criteria.location) { // Simple location search
      where.location = {
        contains: criteria.location,
        mode: 'insensitive',
      };
    }

    if (criteria.minSalary) {
      where.salaryMax = { gte: criteria.minSalary };
    }

    if (criteria.maxSalary) {
      where.salaryMin = { lte: criteria.maxSalary };
    }

    if (criteria.availability && criteria.availability.length > 0) {
      where.availability = { in: criteria.availability };
    }

    if (criteria.remotePreference && criteria.remotePreference.length > 0) {
      where.remotePreference = { in: criteria.remotePreference };
    }

    if (criteria.bioKeywords && criteria.bioKeywords.length > 0) {
      // The 'search' operator requires full-text search to be configured.
      // Using 'contains' for each keyword is a more general approach.
      where.OR = (where.OR || []).concat(
        criteria.bioKeywords.map(keyword => ({
          bio: { contains: keyword, mode: 'insensitive' }
        }))
      );
    }

    // Step 3: Fetch candidates from the database.
    const candidates = await prisma.jobSeeker.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, email: true, image: true },
        },
        skills: { include: { skill: true } },
        experiences: true,
        educations: true,
      },
      take: 50, // Limit results for performance
    });

    return NextResponse.json(candidates);
  } catch (error) {
    console.error("[CANDIDATE_AI_SEARCH_GET]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}