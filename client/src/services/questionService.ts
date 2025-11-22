import { ObjectId } from 'mongodb';
import {
  PopulatedDatabaseQuestion,
  Question,
  VoteInterface,
  CommunityViewStat,
} from '../types/types';
import api from './config';

const QUESTION_API_URL = `/api/question`;

/**
 * Function to get questions by filter.
 *
 * @param order - The order in which to fetch questions. Default is 'newest'.
 * @param search - The search term to filter questions. Default is an empty string.
 * @throws Error if there is an issue fetching or filtering questions.
 */
const getQuestionsByFilter = async (
  order: string = 'newest',
  search: string = '',
): Promise<PopulatedDatabaseQuestion[]> => {
  const res = await api.get(`${QUESTION_API_URL}/getQuestion?order=${order}&search=${search}`);
  if (res.status !== 200) {
    throw new Error('Error when fetching or filtering questions');
  }
  return res.data;
};

/**
 * Function to get a question by its ID.
 *
 * @param qid - The ID of the question to retrieve.
 * @param username - The username of the user requesting the question.
 * @throws Error if there is an issue fetching the question by ID.
 */
const getQuestionById = async (
  qid: string,
  username: string,
): Promise<PopulatedDatabaseQuestion> => {
  const res = await api.get(`${QUESTION_API_URL}/getQuestionById/${qid}?username=${username}`);
  if (res.status !== 200) {
    throw new Error('Error when fetching question by id');
  }
  return res.data;
};

/**
 * Function to add a new question.
 *
 * @param q - The question object to add.
 * @throws Error if there is an issue creating the new question.
 */
const addQuestion = async (q: Question): Promise<PopulatedDatabaseQuestion> => {
  const res = await api.post(`${QUESTION_API_URL}/addQuestion`, q);

  if (res.status !== 200) {
    throw new Error('Error while creating a new question');
  }

  return res.data;
};

/**
 * Function to upvote a question.
 *
 * @param qid - The ID of the question to upvote.
 * @param username - The username of the person upvoting the question.
 * @throws Error if there is an issue upvoting the question.
 */
const upvoteQuestion = async (qid: ObjectId, username: string): Promise<VoteInterface> => {
  const data = { qid, username };
  const res = await api.post(`${QUESTION_API_URL}/upvoteQuestion`, data);
  if (res.status !== 200) {
    throw new Error('Error while upvoting the question');
  }
  return res.data;
};

/**
 * Function to downvote a question.
 *
 * @param qid - The ID of the question to downvote.
 * @param username - The username of the person downvoting the question.
 * @throws Error if there is an issue downvoting the question.
 */
const downvoteQuestion = async (qid: ObjectId, username: string): Promise<VoteInterface> => {
  const data = { qid, username };
  const res = await api.post(`${QUESTION_API_URL}/downvoteQuestion`, data);
  if (res.status !== 200) {
    throw new Error('Error while downvoting the question');
  }
  return res.data;
};

/**
 * Function to get community questions by community ID.
 *
 * @param communityId - The ID of the community to fetch questions from.
 * @returns A promise that resolves to an array of populated database questions.
 */
const getCommunityQuestionsById = async (
  communityId: string,
): Promise<PopulatedDatabaseQuestion[]> => {
  const res = await api.get(`${QUESTION_API_URL}/getCommunityQuestions/${communityId}`);

  if (res.status !== 200) {
    throw new Error('Error when fetching community questions');
  }

  return res.data;
};

/**
 * Function to report/flag a question.
 *
 * @param qid - The ID of the question to report.
 * @param username - The username of the person reporting the question.
 * @throws Error if there is an issue reporting the question.
 */
const reportQuestion = async (qid: string, username: string): Promise<void> => {
  const data = { qid, username };
  const res = await api.post(`${QUESTION_API_URL}/reportQuestion`, data);
  if (res.status !== 200) {
    throw new Error('Error while reporting the question');
  }
};

/**
 * Function to get all reported questions.
 *
 * @returns An array of questions that have been reported.
 * @throws Error if there is an issue fetching reported questions.
 */
const getReportedQuestions = async (): Promise<PopulatedDatabaseQuestion[]> => {
  const res = await api.get(`${QUESTION_API_URL}/getReportedQuestions`);
  if (res.status !== 200) {
    throw new Error('Error when fetching reported questions');
  }
  return res.data;
};

/**
 * Function to hide a report question.
 *
 * @param qid - The ID of the question to report.
 * @throws Error if there is an issue reporting the question.
 */
const toggleHideQuestion = async (qid: string): Promise<void> => {
  const body = { qid };
  const res = await api.patch(`${QUESTION_API_URL}/toggleHideQuestion`, body);
  if (res.status !== 200) {
    throw new Error('Error while hiding the question');
  }
};

/**
 * Function to delete a reported question.
 *
 * @param qid - The ID of the question to report.
 * @throws Error if there is an issue reporting the question.
 */
const deleteQuestion = async (qid: string): Promise<void> => {
  const body = { qid };
  const res = await api.post(`${QUESTION_API_URL}/deleteQuestion`, body);
  if (res.status !== 200) {
    throw new Error('Error while hiding the question');
  }
};

/**
 * Function to reject a question report.
 *
 * @param qid - The ID of the question.
 * @throws Error if there is an issue rejecting the report.
 */
const rejectQuestionReport = async (qid: string): Promise<void> => {
  const data = { qid };
  const res = await api.post(`${QUESTION_API_URL}/rejectReport`, data);
  if (res.status !== 200) {
    throw new Error('Error while rejecting report');
  }
};

/**
 * Function to fetch community question data
 *
 * @throws Error if there is an issue fetching the community data
 */
const getCommunityQuestionViewStats = async (): Promise<CommunityViewStat[]> => {
  const res = await api.get(`${QUESTION_API_URL}/getCommunityQuestionViewStats`);
  if (res.status !== 200) {
    throw new Error('Error while fetching question stats');
  }
  return res.data;
};

/**
 * Function to fetch aggregate question metrics
 *
 * @throws Error if there is an issue fetching the aggregate.
 */
const getNumQuestions = async (): Promise<number> => {
  const res = await api.get(`${QUESTION_API_URL}/getNumQuestions`);
  if (res.status !== 200) {
    throw new Error('Error while fetching question stats');
  }
  return res.data;
};

/**
 * Function to get most viewed questions of all time.
 *
 * @param limit - Number of questions to return.
 * @returns Array of most viewed questions.
 * @throws Error if there is an issue fetching questions.
 */
const getMostViewedQuestions = async (limit: number = 20): Promise<PopulatedDatabaseQuestion[]> => {
  const res = await api.get(`${QUESTION_API_URL}/getMostViewed?limit=${limit}`);
  if (res.status !== 200) {
    throw new Error('Error when fetching most viewed questions');
  }
  return res.data;
};

/**
 * Function to get AI recommendation for a flagged question.
 *
 * @param qid - The ID of the question.
 * @returns AI recommendation.
 * @throws Error if there is an issue getting recommendation.
 */
const getAIRecommendation = async (qid: string): Promise<{ recommendation: string }> => {
  const data = { qid };
  const res = await api.post(`${QUESTION_API_URL}/getAIRecommendation`, data);
  if (res.status !== 200) {
    throw new Error('Error while getting AI recommendation');
  }
  return res.data;
};

/**
 * Function to get questions asked by user.
 *
 * @param username - User to get questions asked by.
 * @returns Array of questions saked by user
 * @throws Error if there is an issue fetching questions.
 */
const getQuestionsAskedByUser = async (username: string): Promise<PopulatedDatabaseQuestion[]> => {
  const res = await api.get(`${QUESTION_API_URL}/getQuestionsAskedBy?username=${username}`);
  if (res.status !== 200) {
    throw new Error('Error when fetching most viewed questions');
  }
  return res.data;
};

export {
  getQuestionsByFilter,
  getQuestionById,
  addQuestion,
  upvoteQuestion,
  downvoteQuestion,
  getCommunityQuestionsById,
  reportQuestion,
  getReportedQuestions,
  toggleHideQuestion,
  deleteQuestion,
  rejectQuestionReport,
  getNumQuestions,
  getMostViewedQuestions,
  getCommunityQuestionViewStats,
  getAIRecommendation,
  getQuestionsAskedByUser,
};
