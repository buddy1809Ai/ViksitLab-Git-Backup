import { aiProviderManager } from './providerManager.js';
import * as localEngine from './localExperimentEngine.js';

export { aiProviderManager } from './providerManager.js';
export * from './localExperimentEngine.js';
export * as geminiProvider from './geminiProvider.js';
export * as openRouterProvider from './openRouterProvider.js';

export const generateChatResponse = (message, context, history, language) =>
  aiProviderManager.generateChat(message, context, history, language);

export const generateHintResponse = (message, context, history, level, language) =>
  aiProviderManager.generateHint(message, context, history, level, language);

export const generateQuizResponse = (experiment, simulation, options, language) =>
  aiProviderManager.generateQuiz(experiment, simulation, options, language);

export const evaluateQuizAnswerResponse = (question, studentAnswer, experiment, language) =>
  aiProviderManager.evaluateQuizAnswer(question, studentAnswer, experiment, language);

export const generatePerformanceAnalysisResponse = (quizResults, experiment, student, language) =>
  aiProviderManager.analyzePerformance(quizResults, experiment, student, language);

export const generateLabReportResponse = (experiment, simulation, student, language) =>
  aiProviderManager.generateLabReport(experiment, simulation, student, language);

export const getAIHealthStatus = () =>
  aiProviderManager.getHealth();
