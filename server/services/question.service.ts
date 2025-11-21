import { ObjectId } from 'mongodb';
import { QueryOptions } from 'mongoose';
import {
  DatabaseAggregateQuestion,
  DatabaseComment,
  DatabaseCommunity,
  DatabaseQuestion,
  DatabaseTag,
  OrderType,
  PopulatedDatabaseAnswer,
  PopulatedDatabaseQuestion,
  Question,
  QuestionResponse,
  VoteResponse,
  CommunityViewStat,
} from '../types/types';
import AnswerModel from '../models/answers.model';
import QuestionModel from '../models/questions.model';
import TagModel from '../models/tags.model';
import CommentModel from '../models/comments.model';
import { parseKeyword, parseTags } from '../utils/parse.util';
import { checkTagInQuestion } from './tag.service';
import {
  sortQuestionsByActive,
  sortQuestionsByMostViews,
  sortQuestionsByNewest,
  sortQuestionsByUnanswered,
} from '../utils/sort.util';
import AggregateQuestionModel from '../models/aggregateQuestion.model';
import dayjs from 'dayjs';
import queryAI from './ai.service';

/**
 * Checks if keywords exist in a question's title or text.
 * @param {Question} q - The question to check
 * @param {string[]} keywordlist - The keywords to check
 * @returns {boolean} - `true` if any keyword is found
 */
const checkKeywordInQuestion = (q: PopulatedDatabaseQuestion, keywordlist: string[]): boolean => {
  for (const w of keywordlist) {
    if (q.title.includes(w) || q.text.includes(w)) {
      return true;
    }
  }
  return false;
};

/**
 * Retrieves questions ordered by specified criteria.
 * @param {OrderType} order - The order type to filter the questions
 * @returns {Promise<Question[]>} - The ordered list of questions
 */
export const getQuestionsByOrder = async (
  order: OrderType,
): Promise<PopulatedDatabaseQuestion[]> => {
  try {
    const qlist: PopulatedDatabaseQuestion[] = await QuestionModel.find().populate<{
      tags: DatabaseTag[];
      answers: PopulatedDatabaseAnswer[];
      comments: DatabaseComment[];
      community: DatabaseCommunity;
    }>([
      { path: 'tags', model: TagModel },
      { path: 'answers', model: AnswerModel, populate: { path: 'comments', model: CommentModel } },
      { path: 'comments', model: CommentModel },
    ]);

    switch (order) {
      case 'active':
        return sortQuestionsByActive(qlist);
      case 'unanswered':
        return sortQuestionsByUnanswered(qlist);
      case 'newest':
        return sortQuestionsByNewest(qlist);
      case 'mostViewed':
      default:
        return sortQuestionsByMostViews(qlist);
    }
  } catch (error) {
    return [];
  }
};

/**
 * Filters questions by the user who asked them.
 * @param {PopulatedDatabaseQuestion[]} qlist - The list of questions
 * @param {string} askedBy - The username to filter by
 * @returns {PopulatedDatabaseQuestion[]} - Filtered questions
 */
export const filterQuestionsByAskedBy = (
  qlist: PopulatedDatabaseQuestion[],
  askedBy: string,
): PopulatedDatabaseQuestion[] => qlist.filter(q => q.askedBy === askedBy);

/**
 * Filters questions by search string containing tags and/or keywords.
 * @param {PopulatedDatabaseQuestion[]} qlist - The list of questions
 * @param {string} search - The search string
 * @returns {PopulatedDatabaseQuestion[]} - Filtered list of questions
 */
export const filterQuestionsBySearch = (
  qlist: PopulatedDatabaseQuestion[],
  search: string,
): PopulatedDatabaseQuestion[] => {
  const searchTags = parseTags(search);
  const searchKeyword = parseKeyword(search);

  return qlist.filter((question: PopulatedDatabaseQuestion) => {
    if (searchKeyword.length === 0 && searchTags.length === 0) {
      return true;
    }

    if (searchKeyword.length === 0) {
      return checkTagInQuestion(question, searchTags);
    }

    if (searchTags.length === 0) {
      return checkKeywordInQuestion(question, searchKeyword);
    }

    return (
      checkKeywordInQuestion(question, searchKeyword) || checkTagInQuestion(question, searchTags)
    );
  });
};

/**
 * Filters questions by their tag.
 * @param {PopulatedDatabaseQuestion[]} qlist - The list of questions
 * @param {string} tagName - The tag name to filter by
 * @returns {PopulatedDatabaseQuestion[]} - Filtered questions
 */
export const filterQuestionsByTag = (
  qlist: PopulatedDatabaseQuestion[],
  tagName: string,
): PopulatedDatabaseQuestion[] => qlist.filter(q => q.tags.some(tag => tag.name === tagName));

/**
 * Filters questions asked within the past "days" days.
 * @param {PopulatedDatabaseQuestion[]} qlist - The list of questions
 * @param {number} days - The number of past days to include
 * @returns {PopulatedDatabaseQuestion[]} - Filtered questions
 */
export const filterQuestionsByAge = (
  qlist: PopulatedDatabaseQuestion[],
  days: number,
): PopulatedDatabaseQuestion[] => {
  const now = new Date();
  const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  return qlist.filter(q => q.askDateTime && q.askDateTime >= cutoff);
};

/**
 * Fetches a question by ID and increments its view count.
 * @param {string} qid - The question ID
 * @param {string} username - The username requesting the question
 * @returns {Promise<QuestionResponse | null>} - The question with incremented views or error message
 */
export const fetchAndIncrementQuestionViewsById = async (
  qid: string,
  username: string,
): Promise<PopulatedDatabaseQuestion | { error: string }> => {
  try {
    const q: PopulatedDatabaseQuestion | null = await QuestionModel.findOneAndUpdate(
      { _id: new ObjectId(qid) },
      { $addToSet: { views: username } },
      { new: true },
    ).populate<{
      tags: DatabaseTag[];
      answers: PopulatedDatabaseAnswer[];
      comments: DatabaseComment[];
      community: DatabaseCommunity;
    }>([
      { path: 'tags', model: TagModel },
      { path: 'answers', model: AnswerModel, populate: { path: 'comments', model: CommentModel } },
      { path: 'comments', model: CommentModel },
    ]);

    if (!q) {
      throw new Error('Question not found');
    }

    return q;
  } catch (error) {
    return { error: 'Error when fetching and updating a question' };
  }
};

export const saveQuestion = async (question: Question): Promise<QuestionResponse> => {
  try {
    const result: DatabaseQuestion = await QuestionModel.create(question);

    // Update aggregate question count for today
    const today = dayjs().format('YYYY-MM-DD');

    const aggregateResult = await AggregateQuestionModel.findOneAndUpdate(
      { date: today },
      { $inc: { newQuestions: 1 } },
      { upsert: true, new: true },
    );

    if (aggregateResult === null) {
      throw new Error('Error when adding aggregate question data');
    }

    return result;
  } catch (error) {
    return { error: 'Error when saving a question' };
  }
};

/**
 * Adds a vote to a question.
 * @param {string} qid - The question ID
 * @param {string} username - The username who voted
 * @param {'upvote' | 'downvote'} voteType - The vote type
 * @returns {Promise<VoteResponse>} - The updated vote result
 */
export const addVoteToQuestion = async (
  qid: string,
  username: string,
  voteType: 'upvote' | 'downvote',
): Promise<VoteResponse> => {
  let updateOperation: QueryOptions;

  if (voteType === 'upvote') {
    updateOperation = [
      {
        $set: {
          upVotes: {
            $cond: [
              { $in: [username, '$upVotes'] },
              { $filter: { input: '$upVotes', as: 'u', cond: { $ne: ['$$u', username] } } },
              { $concatArrays: ['$upVotes', [username]] },
            ],
          },
          downVotes: {
            $cond: [
              { $in: [username, '$upVotes'] },
              '$downVotes',
              { $filter: { input: '$downVotes', as: 'd', cond: { $ne: ['$$d', username] } } },
            ],
          },
        },
      },
    ];
  } else {
    updateOperation = [
      {
        $set: {
          downVotes: {
            $cond: [
              { $in: [username, '$downVotes'] },
              { $filter: { input: '$downVotes', as: 'd', cond: { $ne: ['$$d', username] } } },
              { $concatArrays: ['$downVotes', [username]] },
            ],
          },
          upVotes: {
            $cond: [
              { $in: [username, '$downVotes'] },
              '$upVotes',
              { $filter: { input: '$upVotes', as: 'u', cond: { $ne: ['$$u', username] } } },
            ],
          },
        },
      },
    ];
  }

  try {
    const result: DatabaseQuestion | null = await QuestionModel.findOneAndUpdate(
      { _id: qid },
      updateOperation,
      { new: true },
    );

    if (!result) {
      return { error: 'Question not found!' };
    }

    let msg = '';

    if (voteType === 'upvote') {
      msg = result.upVotes.includes(username)
        ? 'Question upvoted successfully'
        : 'Upvote cancelled successfully';
    } else {
      msg = result.downVotes.includes(username)
        ? 'Question downvoted successfully'
        : 'Downvote cancelled successfully';
    }

    return {
      msg,
      upVotes: result.upVotes || [],
      downVotes: result.downVotes || [],
    };
  } catch (err) {
    return {
      error:
        voteType === 'upvote'
          ? 'Error when adding upvote to question'
          : 'Error when adding downvote to question',
    };
  }
};

/**
 * Fetches all questions in a community.
 *
 * @param communityId - The ID of the community to fetch questions from
 * @returns {Promise<DatabaseQuestion[]>} - The list of questions in the community
 */
export const getCommunityQuestions = async (communityId: string): Promise<DatabaseQuestion[]> => {
  try {
    const questions = await QuestionModel.find({ community: communityId });

    return questions;
  } catch (error) {
    return [];
  }
};

/**
 * Reports a question by adding username to reportedBy array.
 *
 * @param qid - The question ID
 * @param username - The username reporting the question
 * @returns Success message or error
 */
export const reportQuestionService = async (
  qid: string,
  username: string,
): Promise<{ msg: string } | { error: string }> => {
  try {
    const question = await QuestionModel.findById(qid);

    if (!question) {
      return { error: 'Question not found' };
    }

    // Initialize reportedBy if it doesn't exist
    if (!question.reportedBy) {
      question.reportedBy = [];
    }

    // Add username to reportedBy if not already there
    if (!question.reportedBy.includes(username)) {
      question.reportedBy.push(username);
      await question.save();
    }

    return { msg: 'Question reported successfully' };
  } catch (error) {
    return { error: (error as Error).message };
  }
};

/**
 * Fetches all reported questions (questions with non-empty reportedBy array).
 *
 * @returns The list of reported questions
 */
export const getReportedQuestions = async (): Promise<DatabaseQuestion[]> => {
  try {
    const questions = await QuestionModel.find({
      reportedBy: { $exists: true, $ne: [] },
    });

    return questions;
  } catch (error) {
    return [];
  }
};

/**
 * Toggle hiding or showing a reported question
 *
 * @param qid - The question ID
 * @returns Success message or error
 */
export const toggleHideQuestionService = async (
  qid: string,
): Promise<{ msg: string } | { error: string }> => {
  try {
    const question = await QuestionModel.findById(qid);

    if (!question) {
      return { error: 'Question not found' };
    }

    // Initialize and give value true if it doesn't exist
    question.isHidden = !(question.isHidden ?? false);

    await question.save();

    return { msg: 'Question visibility toggled successfully' };
  } catch (error) {
    return { error: (error as Error).message };
  }
};

/**
 * Deletes a new question from the database.
 * @param qid - The ID to delete
 * @returns {Promise<QuestionResponse>} - The deleted question or error message
 */
export const deleteQuestion = async (qid: string): Promise<QuestionResponse> => {
  try {
    // Delete if the question exsts
    const deletedQuestion = await QuestionModel.findOneAndDelete({
      _id: qid,
    });

    if (!deletedQuestion) {
      throw new Error('Failed to delete question');
    }

    return deletedQuestion;
  } catch (error) {
    throw new Error('Failed to delete question');
  }
};

/**
 * Rejects a question report by clearing the reportedBy array.
 *
 * @param qid - The question ID
 * @returns Success message or error
 */
export const rejectQuestionReport = async (
  qid: string,
): Promise<{ msg: string } | { error: string }> => {
  try {
    const question = await QuestionModel.findById(qid);

    if (!question) {
      return { error: 'Question not found' };
    }

    // Clear the reportedBy array
    question.reportedBy = [];
    await question.save();

    return { msg: 'Report rejected successfully' };
  } catch (error) {
    return { error: (error as Error).message };
  }
};

/**
 * Gets a question's view count by id.
 *
 * @param id The id of the question to get.
 * @returns The number of views for the question.
 */
export const getQuestionViewCountById = async (id: string): Promise<number | { error: string }> => {
  try {
    const question = await QuestionModel.findById(id);

    if (!question) {
      throw new Error('Failed to get question');
    }

    return question.views.length;
  } catch (error) {
    return { error: (error as Error).message };
  }
};

/**
 * Gets view statistics for all questions in communities.
 * Returns member views vs non-member views for each community.
 *
 * @returns Array of community view statistics
 */
export const getCommunityQuestionViewStats = async (): Promise<CommunityViewStat[]> => {
  try {
    const questions = await QuestionModel.find({
      community: { $ne: null },
    }).populate<{ community: DatabaseCommunity }>('community');

    // Group by community
    const statsMap = new Map<
      string,
      {
        communityName: string;
        totalQuestions: number;
        memberViews: number;
        nonMemberViews: number;
      }
    >();

    for (const question of questions) {
      if (!question.community) continue;

      const community = question.community;
      const communityId = community._id.toString();
      const members = community.participants || [];

      // Calculate member vs non-member views for this question
      const memberViews = question.views.filter(v => members.includes(v)).length;
      const nonMemberViews = question.views.filter(v => !members.includes(v)).length;

      // Aggregate by community
      if (!statsMap.has(communityId)) {
        statsMap.set(communityId, {
          communityName: community.name,
          totalQuestions: 0,
          memberViews: 0,
          nonMemberViews: 0,
        });
      }

      const stats = statsMap.get(communityId)!;
      stats.totalQuestions += 1;
      stats.memberViews += memberViews;
      stats.nonMemberViews += nonMemberViews;
    }

    // Convert map to array
    return Array.from(statsMap.entries()).map(([communityId, stats]) => ({
      communityId,
      ...stats,
    }));
  } catch (error) {
    return [];
  }
};

/**
 * Gets today's question aggregate.
 *
 * @returns The question aggreate.
 */
export const getQuestionAggregate = async (): Promise<number | { error: string }> => {
  try {
    const today = dayjs().format('YYYY-MM-DD');

    const aggregateResult: DatabaseAggregateQuestion | null = await AggregateQuestionModel.findOne({
      date: today,
    });

    if (aggregateResult === null) {
      return 0;
    }

    return aggregateResult.newQuestions;
  } catch (error) {
    return { error: (error as Error).message };
  }
};

/**
 * Gets the most viewed questions of all time.
 *
 * @param limit - Number of questions to return (default 20)
 * @returns Array of most viewed questions
 */
export const getMostViewedQuestions = async (
  limit: number = 20,
): Promise<PopulatedDatabaseQuestion[]> => {
  try {
    // Get all questions sorted by most viewed
    const allQuestions = await getQuestionsByOrder('mostViewed');

    // Return top N
    return allQuestions.slice(0, limit);
  } catch (error) {
    return [];
  }
};

/**
 * Screens a question to check if it's appropriate using AI.
 *
 * @param title - Question title
 * @param text - Question text
 * @returns Approval status and reason
 */
export const screenQuestion = async (
  title: string,
  text: string,
): Promise<{ approved: boolean; reason?: string } | { error: string }> => {
  try {
    const prompt = `You are a content moderator. Analyze this question and determine if it's appropriate for a Q&A platform. 
    
Question Title: "${title}"
Question Text: "${text}"

Respond with ONLY "APPROVED" if appropriate, or "REJECTED: [brief reason]" if inappropriate (spam, offensive, off-topic, etc.)`;

    const response = await queryAI(prompt);

    if ('error' in response) {
      return { error: response.error };
    }

    const result = response.response.trim();

    if (result.startsWith('APPROVED')) {
      return { approved: true };
    } else if (result.startsWith('REJECTED:')) {
      return { approved: false, reason: result.replace('REJECTED:', '').trim() };
    } else {
      // Fallback if AI doesn't follow format
      return { approved: true };
    }
  } catch (error) {
    return { error: `Error when screening question: ${error}` };
  }
};

/**
 * Gets AI recommendation for a flagged question.
 *
 * @param qid - The question ID
 * @returns AI recommendation
 */
export const getAIRecommendationForQuestion = async (
  qid: string,
): Promise<{ recommendation: string } | { error: string }> => {
  try {
    const question = await QuestionModel.findById(qid);

    if (!question) {
      return { error: 'Question not found' };
    }

    const prompt = `You are a content moderator reviewing a flagged question. This question passed through initial screening 
                    but has been reported by ${question.reportedBy?.length || 0} user(s).

Question Title: "${question.title}"
Question Text: "${question.text}"

Provide a brief recommendation (2-3 sentences) on whether this question should be:
1. Kept (seems appropriate despite reports)
2. Hidden (temporarily while investigating)
3. Removed (violates guidelines. can be more subtle bullying, advertisement, spam, harassment)

Explain your reasoning.`;

    const response = await queryAI(prompt);

    if ('error' in response) {
      return { error: response.error };
    }

    return { recommendation: response.response };
  } catch (error) {
    return { error: `Error getting AI recommendation: ${error}` };
  }
};
