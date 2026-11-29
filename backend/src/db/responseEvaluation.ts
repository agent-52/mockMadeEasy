
import { Difficulty, Prisma } from "@prisma/client";
import { prisma } from "./db";
import { evaluateQuestionServiec_ai } from "../services/ai/evaluateQuestionService";
import { EvaluateCodingInput, evaluateCodingQuestionService_ai } from "../services/ai/evaluateCodingQuestionService_ai";


// Generate the model result before opening the short database transaction.
// Calling Groq while holding an interactive Prisma transaction can easily
// exceed Prisma's five-second default timeout.
async function evaluateResponse(interviewQuestionId:number, questionText:string, difficulty:Difficulty, timeTaken:number, averageTime:number) {
    
        const result = await prisma.userResponse.findFirst({
            where:{
                interviewQuestionId
            },select:{
                response: true,
                id:true,
  
            }
        })
        if(!result) return null

        const aiEvalInput = {
            questionText,
            userAnswer: result.response,
            difficulty,
            userTimeSeconds: timeTaken,
            averageTimeSeconds: averageTime
        }

        return evaluateQuestionServiec_ai(aiEvalInput)
}

async function persistResponseEvaluation(
    tx: Prisma.TransactionClient,
    interviewQuestionId: number,
    questionId: number,
    statsCardId: number,
    aiResponse: Awaited<ReturnType<typeof evaluateQuestionServiec_ai>>
) {
        await tx.interviewQuestion.update({
            where:{
                id:interviewQuestionId
            },
            data:{
                clarityScore:aiResponse.clarityScore,
                conceptDepthScore:aiResponse.conceptDepthScore,
                logicalThinkingScore:aiResponse.logicalThinkingScore,
                confidenceScore:aiResponse.confidenceScore,
                overallScore:aiResponse.overallScore,
                idealAnswer:aiResponse.idealAnswer,
                gapAnalysis:aiResponse.gapAnalysis,
                aiFeedback:aiResponse.aiFeedback,
                strengths:aiResponse.strengths,
                areasToImprove:aiResponse.areasToImprove,
                timeInsight :aiResponse.timeInsight,
            }
        })

        await tx.statsCardDetail.update({
            where: { statsCardId_questionId: { statsCardId, questionId } },
            data: { isCorrect: aiResponse.isCorrect }
        })
}

async function evaluateCodingResponse(
    userCode: string,
    executionResult: { passed: boolean; failedTestCases: number; totalTestCases: number; error: string | null },
    questionText:string,
    difficulty:Difficulty,
    timeTaken:number,
    averageTime:number
) {
    const aiInput:EvaluateCodingInput = {
        questionText,
        userCode,
        difficulty,
        userTimeSeconds:timeTaken,
        averageTimeSeconds:averageTime,
        executionResult:{
            passed:executionResult.passed,
        failedTestCases:executionResult.failedTestCases,
        totalTestCases:executionResult.totalTestCases,
            error:executionResult.error
        }
    };
    return evaluateCodingQuestionService_ai(aiInput)
}

async function persistCodingResponseEvaluation(
    tx: Prisma.TransactionClient,
    interviewQuestionId: number,
    statsCardDetailId: number,
    aiResponse: Awaited<ReturnType<typeof evaluateCodingQuestionService_ai>>
) {
    await tx.interviewQuestion.update({
        where:{

            id:interviewQuestionId
        },
        data:{
            codeQualityScore: aiResponse.codeQualityScore,
            correctnessScore: aiResponse.correctnessScore,
            problemSolvingScore: aiResponse.problemSolvingScore,
            overallScore: aiResponse.overallScore,
            idealAnswer: aiResponse.idealApproach,
            gapAnalysis: aiResponse.gapAnalysis,
            aiFeedback: aiResponse.aiFeedback,
            strengths: aiResponse.strengths,
            areasToImprove: aiResponse.areasToImprove,
            timeInsight: aiResponse.timeInsight
        }
    })
    await tx.statsCardDetail.update({
        where:{
            id:statsCardDetailId
        },
        data:{
            isCorrect: aiResponse.isCorrect
        }
    })

}
export {evaluateResponse, persistResponseEvaluation, evaluateCodingResponse, persistCodingResponseEvaluation}
