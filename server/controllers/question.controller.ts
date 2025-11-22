import express, { Response } from 'express';
import { ObjectId } from 'mongodb';
import {
  Question,
  FindQuestionRequest,
  FindQuestionByIdRequest,
  AddQuestionRequest,
  VoteRequest,
  FakeSOSocket,
  PopulatedDatabaseQuestion,
  CommunityQuestionsRequest,
  QuestionTagMetricsRequest,
  AskedByRequest,
} from '../types/types';
import {
  addVoteToQuestion,
  fetchAndIncrementQuestionViewsById,
  filterQuestionsByAskedBy,
  filterQuestionsBySearch,
  filterQuestionsByTag,
  filterQuestionsByAge,
  getCommunityQuestions,
  getQuestionsByOrder,
  saveQuestion,
  reportQuestionService,
  getReportedQuestions,
  toggleHideQuestionService,
  deleteQuestion,
  rejectQuestionReport,
  getQuestionViewCountById,
  getCommunityQuestionViewStats,
  getQuestionAggregate,
  getMostViewedQuestions,
  screenQuestion,
  getAIRecommendationForQuestion,
} from '../services/question.service';
import { processTags } from '../services/tag.service';
import { populateDocument } from '../utils/database.util';

const questionController = (socket: FakeSOSocket) => {
  const router = express.Router();

  /**
   * Retrieves a list of questions filtered by a search term and ordered by a specified criterion.
   * If there is an error, the HTTP response's status is updated.
   *
   * @param req The FindQuestionRequest object containing the query parameters `order` and `search`.
   * @param res The HTTP response object used to send back the filtered list of questions.
   *
   * @returns A Promise that resolves to void.
   */
  const getQuestionsByFilter = async (req: FindQuestionRequest, res: Response): Promise<void> => {
    const { order } = req.query;
    const { search } = req.query;
    const { askedBy } = req.query;

    try {
      let qlist: PopulatedDatabaseQuestion[] = await getQuestionsByOrder(order);

      // Filter by askedBy if provided
      if (askedBy) {
        qlist = filterQuestionsByAskedBy(qlist, askedBy);
      }

      // Filter by search keyword and tags
      const resqlist: PopulatedDatabaseQuestion[] = filterQuestionsBySearch(qlist, search);
      res.json(resqlist);
    } catch (err: unknown) {
      if (err instanceof Error) {
        res.status(500).send(`Error when fetching questions by filter: ${err.message}`);
      } else {
        res.status(500).send(`Error when fetching questions by filter`);
      }
    }
  };

  /**
   * Retrieves a question by its unique ID, and increments the view count for that question.
   * If there is an error, the HTTP response's status is updated.
   *
   * @param req The FindQuestionByIdRequest object containing the question ID as a parameter.
   * @param res The HTTP response object used to send back the question details.
   *
   * @returns A Promise that resolves to void.
   */
  const getQuestionById = async (req: FindQuestionByIdRequest, res: Response): Promise<void> => {
    const { qid } = req.params;
    const { username } = req.query;

    if (!ObjectId.isValid(qid)) {
      res.status(400).send('Invalid ID format');
      return;
    }

    try {
      const q = await fetchAndIncrementQuestionViewsById(qid, username);

      if ('error' in q) {
        throw new Error('Error while fetching question by id');
      }

      socket.emit('viewsUpdate', q);
      res.json(q);
    } catch (err: unknown) {
      if (err instanceof Error) {
        res.status(500).send(`Error when fetching question by id: ${err.message}`);
      } else {
        res.status(500).send(`Error when fetching question by id`);
      }
    }
  };

  /**
   * Adds a new question to the database. The question is first validated and then saved.
   * If the tags are invalid or saving the question fails, the HTTP response status is updated.
   *
   * @param req The AddQuestionRequest object containing the question data.
   * @param res The HTTP response object used to send back the result of the operation.
   *
   * @returns A Promise that resolves to void.
   */
  const addQuestion = async (req: AddQuestionRequest, res: Response): Promise<void> => {
    const question: Question = req.body;

    try {
      // Screen question with AI first
      const screenResult = await screenQuestion(question.title, question.text);

      if ('error' in screenResult) {
        throw new Error('AI screening failed');
      }

      if (!screenResult.approved) {
        res
          .status(400)
          .send(`Question rejected: ${screenResult.reason || 'Inappropriate content'}`);
        return;
      }

      // Continue with existing question creation logic
      const questionswithtags = {
        ...question,
        tags: await processTags(question.tags),
      };

      if (questionswithtags.tags.length === 0) {
        throw new Error('Invalid tags');
      }

      const result = await saveQuestion(questionswithtags);

      if ('error' in result) {
        throw new Error(result.error);
      }

      const populatedQuestion = await populateDocument(result._id.toString(), 'question');

      if ('error' in populatedQuestion) {
        throw new Error(populatedQuestion.error);
      }

      socket.emit('questionUpdate', populatedQuestion as PopulatedDatabaseQuestion);
      res.json(populatedQuestion);
    } catch (err: unknown) {
      if (err instanceof Error) {
        res.status(500).send(`Error when saving question: ${err.message}`);
      } else {
        res.status(500).send(`Error when saving question`);
      }
    }
  };

  /**
   * Helper function to handle upvoting or downvoting a question.
   *
   * @param req The VoteRequest object containing the question ID and the username.
   * @param res The HTTP response object used to send back the result of the operation.
   * @param type The type of vote to perform (upvote or downvote).
   *
   * @returns A Promise that resolves to void.
   */
  const voteQuestion = async (
    req: VoteRequest,
    res: Response,
    type: 'upvote' | 'downvote',
  ): Promise<void> => {
    const { qid, username } = req.body;

    try {
      let status;

      if (type === 'upvote') {
        status = await addVoteToQuestion(qid, username, type);
      } else {
        status = await addVoteToQuestion(qid, username, type);
      }

      if (status && 'error' in status) {
        throw new Error(status.error);
      }

      // Emit the updated vote counts to all connected clients
      socket.emit('voteUpdate', { qid, upVotes: status.upVotes, downVotes: status.downVotes });
      res.json(status);
    } catch (err) {
      res.status(500).send(`Error when ${type}ing: ${(err as Error).message}`);
    }
  };

  /**
   * Handles upvoting a question. The request must contain the question ID (qid) and the username.
   * If the request is invalid or an error occurs, the appropriate HTTP response status and message are returned.
   *
   * @param req The VoteRequest object containing the question ID and the username.
   * @param res The HTTP response object used to send back the result of the operation.
   *
   * @returns A Promise that resolves to void.
   */
  const upvoteQuestion = async (req: VoteRequest, res: Response): Promise<void> => {
    voteQuestion(req, res, 'upvote');
  };

  /**
   * Handles downvoting a question. The request must contain the question ID (qid) and the username.
   * If the request is invalid or an error occurs, the appropriate HTTP response status and message are returned.
   *
   * @param req The VoteRequest object containing the question ID and the username.
   * @param res The HTTP response object used to send back the result of the operation.
   *
   * @returns A Promise that resolves to void.
   */
  const downvoteQuestion = async (req: VoteRequest, res: Response): Promise<void> => {
    voteQuestion(req, res, 'downvote');
  };

  /**
   * Retrieves a list of questions for a specific community. The community ID is passed as a parameter.
   * If there is an error, the HTTP response's status is updated.
   *
   * @param req The CommunityQuestionsRequest object containing the community ID as a parameter.
   * @param res The HTTP response object used to send back the list of questions.
   */
  const getCommunityQuestionsRoute = async (
    req: CommunityQuestionsRequest,
    res: Response,
  ): Promise<void> => {
    const { communityId } = req.params;

    try {
      const questions = await getCommunityQuestions(communityId);

      const populatedQuestions = await Promise.all(
        questions.map(async question => {
          const populatedQuestion = await populateDocument(question._id.toString(), 'question');

          if ('error' in populatedQuestion) {
            throw new Error(populatedQuestion.error);
          }

          return populatedQuestion;
        }),
      );

      res.json(populatedQuestions);
    } catch (err: unknown) {
      res.status(500).send(`Error when fetching community questions: ${(err as Error).message}`);
    }
  };

  /**
   * Reports a question by adding the username to the reportedBy array.
   *
   * @param req - The request object containing qid and username of whoever reported the question.
   * VoteRequest object contains all the information needed so it will be reused for this purpose.
   * @param res - The response object used to send the result of the operation.
   */
  const reportQuestion = async (req: VoteRequest, res: Response): Promise<void> => {
    const { qid, username } = req.body;

    if (!qid || !username) {
      res.status(400).send('Invalid request');
      return;
    }

    try {
      const result = await reportQuestionService(qid, username);

      if ('error' in result) {
        throw new Error(result.error);
      }

      res.status(200).json(result);
    } catch (error) {
      res.status(500).send(`Error reporting question: ${(error as Error).message}`);
    }
  };

  /**
   * Retrieves all questions that have been reported by users.
   * If there is an error, the HTTP response's status is updated.
   *
   * @param req The HTTP request object.
   * @param res The HTTP response object used to send back the list of reported questions.
   *
   * @returns A Promise that resolves to void.
   */
  const getReportedQuestionsRoute = async (req: express.Request, res: Response): Promise<void> => {
    try {
      const questions = await getReportedQuestions();

      const populatedQuestions = await Promise.all(
        questions.map(async question => {
          const populatedQuestion = await populateDocument(question._id.toString(), 'question');

          if ('error' in populatedQuestion) {
            throw new Error(populatedQuestion.error);
          }

          return populatedQuestion;
        }),
      );

      res.json(populatedQuestions);
    } catch (err: unknown) {
      res.status(500).send(`Error when fetching reported questions: ${(err as Error).message}`);
    }
  };

  /**
   * Hides a reported/removed question by adding or setting the isHidden field
   *
   * @param req - The request object containing qid and username of whoever reported the question.
   * VoteRequest object contains all the information needed so it will be reused for this purpose.
   * @param res - The response object used to send the result of the operation.
   */
  const toggleHideQuestionRoute = async (req: express.Request, res: Response): Promise<void> => {
    try {
      const { qid } = req.body;
      const result = await toggleHideQuestionService(qid);

      if ('error' in result) {
        throw new Error(result.error);
      }

      res.status(200).json(result);
    } catch (err: unknown) {
      res.status(500).send(`Error when fetching reported questions: ${(err as Error).message}`);
    }
  };

  /**
   * Deletes the requested question
   *
   * @param req - The request object containing qid of whoever reported the question.
   * @param res - The response object used to send the result of the operation.
   */
  const deleteQuestionRoute = async (req: express.Request, res: Response): Promise<void> => {
    try {
      const { qid } = req.body;
      const result = await deleteQuestion(qid);

      if ('error' in result) {
        throw new Error(result.error);
      }

      res.status(200).json(result);
    } catch (err: unknown) {
      res.status(500).send(`Error when deleting reported question: ${(err as Error).message}`);
    }
  };

  /**
   * Rejects a question report by clearing the reportedBy array.
   *
   * @param req - The request object containing qid.
   * @param res - The response object.
   */
  const rejectReportRoute = async (req: VoteRequest, res: Response): Promise<void> => {
    const { qid } = req.body;

    if (!qid) {
      res.status(400).send('Invalid request');
      return;
    }

    try {
      const result = await rejectQuestionReport(qid);

      if ('error' in result) {
        throw new Error(result.error);
      }

      res.status(200).json(result);
    } catch (error) {
      res.status(500).send(`Error rejecting report: ${(error as Error).message}`);
    }
  };

  /**
   * Gets the metrics for how many questions were posted with tag name "tagName"
   * over the course of the past "days" number of days. The response object is an
   * array with "days" elements, sorted from newest day to oldest, where each index
   * is the count on that day.
   *
   * @param req - The request object containing "tagName" and "days"
   * @param res - The response object, an array
   */
  const getTagMetricsRoute = async (
    req: QuestionTagMetricsRequest,
    res: Response,
  ): Promise<void> => {
    const { tagName, days } = req.body;

    if (!tagName || !days || days <= 0) {
      res.status(400).send('Invalid request');
      return;
    }

    try {
      // get full question list and filter down
      const qlist: PopulatedDatabaseQuestion[] = await getQuestionsByOrder('newest');
      const taggedQlist: PopulatedDatabaseQuestion[] = filterQuestionsByTag(qlist, tagName);
      const agedTaggedQlist: PopulatedDatabaseQuestion[] = filterQuestionsByAge(taggedQlist, days);

      // prepare output array
      const result: number[] = Array(days).fill(0);
      // store current time to compare against the qlist
      const now = new Date();

      agedTaggedQlist.forEach(q => {
        if (!q.askDateTime) {
          return;
        }

        // calculate how long ago the question was asked
        const ago = now.getTime() - q.askDateTime.getTime();
        // convert the time to days ago and floor it to get the index
        const idx = Math.floor(ago / (1000 * 60 * 60 * 24));

        // increment relevant index
        result[idx] += 1;
      });

      res.status(200).json(result);
    } catch (error) {
      res.status(500).send(`Error getting tag metrics: ${(error as Error).message}`);
    }
  };

  /** Gets a question's view count by id.
   *
   * @param req The request object containing the question id.
   * @param res The response object.
   *
   * @returns `void`.
   */
  const getQuestionViewCountByIdRoute = async (
    req: FindQuestionByIdRequest,
    res: Response,
  ): Promise<void> => {
    const { qid } = req.params;

    try {
      const count = await getQuestionViewCountById(qid);

      if (typeof count === 'object' && count !== null && 'error' in count) {
        throw new Error(count.error as string);
      }

      res.status(200).json({ count: count });
    } catch (err: unknown) {
      res
        .status(500)
        .send(`Error when getting question view count by id: ${(err as Error).message}`);
    }
  };

  /**
   * Gets view statistics for all community questions.
   *
   * @param req - The request object.
   * @param res - The response object.
   *
   * @returns A Promise that resolves to void.
   */
  const getCommunityQuestionViewStatsRoute = async (
    req: express.Request,
    res: Response,
  ): Promise<void> => {
    try {
      const stats = await getCommunityQuestionViewStats();
      res.status(200).json(stats);
    } catch (err: unknown) {
      res.status(500).send(`Error when fetching community view stats: ${(err as Error).message}`);
    }
  };

  const getNumQuestionsRoute = async (req: express.Request, res: Response): Promise<void> => {
    try {
      const aggregateResult = await getQuestionAggregate();

      res.json(aggregateResult);
    } catch (err) {
      res.status(500).send(`Error when fetching number of answers: ${(err as Error).message}`);
    }
  };

  /**
   * Gets the most viewed questions of all time.
   *
   * @param req - The request object with optional limit query parameter.
   * @param res - The response object.
   *
   * @returns A Promise that resolves to void.
   */
  const getMostViewedRoute = async (req: express.Request, res: Response): Promise<void> => {
    const limit = parseInt(req.query.limit as string) || 20;

    try {
      const questions = await getMostViewedQuestions(limit);
      res.status(200).json(questions);
    } catch (err: unknown) {
      res.status(500).send(`Error fetching most viewed questions: ${(err as Error).message}`);
    }
  };

  /**
   * Gets AI recommendation for a flagged question.
   *
   * @param req - The request object containing qid.
   * @param res - The response object.
   *
   * @returns A Promise that resolves to void.
   */
  const getAIRecommendationRoute = async (req: VoteRequest, res: Response): Promise<void> => {
    const { qid } = req.body;

    if (!qid) {
      res.status(400).send('Invalid request');
      return;
    }

    try {
      const result = await getAIRecommendationForQuestion(qid);

      if ('error' in result) {
        throw new Error(result.error);
      }

      res.status(200).json(result);
    } catch (error) {
      res.status(500).send(`Error getting AI recommendation: ${(error as Error).message}`);
    }
  };

  /**
   * Gets questions asked by user.
   *
   * @param req - The request object containing username.
   * @param res - The response object.
   *
   * @returns A Promise that resolves to void.
   */
  const getQuestionsAskedByUser = async (req: AskedByRequest, res: Response): Promise<void> => {
    const { username } = req.query;

    if (!username) {
      res.status(400).send('Invalid request');
      return;
    }

    try {
      const qlist: PopulatedDatabaseQuestion[] = await getQuestionsByOrder('newest');

      const result = await filterQuestionsByAskedBy(qlist, username);
      res.status(200).json(result);
    } catch (error) {
      res.status(500).send(`Error getting questions asked by user ${(error as Error).message}`);
    }
  };

  // add appropriate HTTP verbs and their endpoints to the router
  router.get('/getQuestion', getQuestionsByFilter);
  router.get('/getQuestionById/:qid', getQuestionById);
  router.post('/addQuestion', addQuestion);
  router.post('/upvoteQuestion', upvoteQuestion);
  router.post('/downvoteQuestion', downvoteQuestion);
  router.get('/getCommunityQuestions/:communityId', getCommunityQuestionsRoute);
  router.post('/reportQuestion', reportQuestion);
  router.get('/getReportedQuestions', getReportedQuestionsRoute);
  router.patch('/toggleHideQuestion', toggleHideQuestionRoute);
  router.post('/deleteQuestion', deleteQuestionRoute);
  router.post('/rejectReport', rejectReportRoute);
  router.post('/getTagMetrics', getTagMetricsRoute);
  router.get('/getQuestionViewCountById/:qid', getQuestionViewCountByIdRoute);
  router.get('/getCommunityQuestionViewStats', getCommunityQuestionViewStatsRoute);
  router.get('/getNumQuestions', getNumQuestionsRoute);
  router.get('/getMostViewed', getMostViewedRoute);
  router.post('/getAIRecommendation', getAIRecommendationRoute);
  router.get('/getQuestionsAskedBy', getQuestionsAskedByUser);

  return router;
};

export default questionController;
