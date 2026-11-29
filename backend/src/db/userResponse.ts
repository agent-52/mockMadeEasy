import { Language } from "@prisma/client";

async function createUserResponse(
    tx: any,
    interviewQuestionId: number,
    response: string,
    language?: Language
) {
    const existing = await tx.userResponse.findUnique({
        where: { interviewQuestionId },
        select: { id: true }
    });
    if (existing) throw new Error("ALREADY_ANSWERED");

    // Let database failures propagate so the enclosing transaction rolls back
    // instead of continuing as if a response had been saved.
    return tx.userResponse.create({
        data: {
            response,
            interviewQuestionId,
            ...(language && { language })
        }
    });
}

export { createUserResponse };
