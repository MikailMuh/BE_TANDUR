declare class ExerciseAnswerItemDto {
    exerciseId: string;
    answer: string;
}
declare class QuestionAnswerItemDto {
    questionId: string;
    answer: string;
}
export declare class SubmitExerciseDto {
    answers: ExerciseAnswerItemDto[];
    durationSeconds?: number;
}
export declare class SubmitQuizDto {
    answers: QuestionAnswerItemDto[];
}
export declare class SubmitFinalTestDto {
    attemptId: string;
    answers: QuestionAnswerItemDto[];
}
export {};
