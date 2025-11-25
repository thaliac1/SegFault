import { useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import useUserContext from './useUserContext';
import {
  AnswerUpdatePayload,
  OrderType,
  PopulatedDatabaseCollection,
  PopulatedDatabaseQuestion,
  AIAnswerResponse,
} from '../types/types';
import { getQuestionsAskedByUser, getQuestionsByFilter } from '../services/questionService';
import { getAllCollectionsByUsername } from '../services/collectionService';
import queryAI from '../services/aiService';

/**
 * Custom hook for managing the question page state, filtering, and real-time updates.
 *
 * @returns titleText - The current title of the question page
 * @returns qlist - The list of questions to display
 * @returns setQuestionOrder - Function to set the sorting order of questions (e.g., newest, oldest).
 */
const useQuestionPage = () => {
  const { user, socket } = useUserContext();

  const [searchParams] = useSearchParams();
  const [titleText, setTitleText] = useState<string>('All Questions');
  const [search, setSearch] = useState<string>('');
  const [questionOrder, setQuestionOrder] = useState<OrderType>('newest');
  const [qlist, setQlist] = useState<PopulatedDatabaseQuestion[]>([]);
  const [aiResponse, setAiResponse] = useState<string>('');

  useEffect(() => {
    let pageTitle = 'All Questions';
    let searchString = '';

    const searchQuery = searchParams.get('search');
    const tagQuery = searchParams.get('tag');

    if (searchQuery) {
      pageTitle = 'Search Results';
      searchString = searchQuery;
    } else if (tagQuery) {
      pageTitle = tagQuery;
      searchString = `[${tagQuery}]`;
    }

    setTitleText(pageTitle);
    setSearch(searchString);
  }, [searchParams]);

  useEffect(() => {
    /**
     * Function to fetch questions based on the filter and update the question list.
     */
    const fetchData = async () => {
      try {
        const res = await getQuestionsByFilter(questionOrder, search);
        setQlist(res || []);

        // Get all questions asked by a user and all questions in a collection a user has created
        const questionsAskedBy = await getQuestionsAskedByUser(user.username);
        const collections: PopulatedDatabaseCollection[] = await getAllCollectionsByUsername(
          user.username,
          user.username,
        );

        let allQuestionStr = '';
        for (const question of res) {
          allQuestionStr += `Title: ${question.title}, `;
        }

        let questionsAskedByStr = '';
        for (const question of questionsAskedBy) {
          questionsAskedByStr += `Title: ${question.title}, `;
        }

        let collectionQuestionStr = '';
        for (const collection of collections) {
          for (const question of collection.questions) {
            collectionQuestionStr += `Title: ${question.title}, `;
          }
        }

        // Get AI to create a summary of the data
        const prompt = `This is the list of questions this user has asked: ${questionsAskedByStr}. \nThis is the list of questions this user has saved: ${collectionQuestionStr}. \nBased on this information, create a 1-sentence recommendation of questions from this list that the user would enjoy: ${allQuestionStr}`;
        const resp: AIAnswerResponse = await queryAI(prompt);
        if ('error' in resp) {
          setAiResponse(`Error occurred fetching AI summary. ${resp.error}`);
          return;
        }

        setAiResponse(resp.response);
      } catch (error) {
        // eslint-disable-next-line no-console
        console.log(error);
      }
    };

    /**
     * Function to handle question updates from the socket.
     *
     * @param question - the updated question object.
     */
    const handleQuestionUpdate = (question: PopulatedDatabaseQuestion) => {
      setQlist(prevQlist => {
        const questionExists = prevQlist.some(q => q._id === question._id);

        if (questionExists) {
          // Update the existing question
          return prevQlist.map(q => (q._id === question._id ? question : q));
        }

        return [question, ...prevQlist];
      });
    };

    /**
     * Function to handle answer updates from the socket.
     *
     * @param qid - The question ID.
     * @param answer - The answer object.
     */
    const handleAnswerUpdate = ({ qid, answer }: AnswerUpdatePayload) => {
      setQlist(prevQlist =>
        prevQlist.map(q => (q._id === qid ? { ...q, answers: [...q.answers, answer] } : q)),
      );
    };

    /**
     * Function to handle views updates from the socket.
     *
     * @param question - The updated question object.
     */
    const handleViewsUpdate = (question: PopulatedDatabaseQuestion) => {
      setQlist(prevQlist => prevQlist.map(q => (q._id === question._id ? question : q)));
    };

    fetchData();

    socket.on('questionUpdate', handleQuestionUpdate);
    socket.on('answerUpdate', handleAnswerUpdate);
    socket.on('viewsUpdate', handleViewsUpdate);

    return () => {
      socket.off('questionUpdate', handleQuestionUpdate);
      socket.off('answerUpdate', handleAnswerUpdate);
      socket.off('viewsUpdate', handleViewsUpdate);
    };
  }, [questionOrder, search, socket, user.username]);

  return { titleText, qlist, setQuestionOrder, aiResponse };
};

export default useQuestionPage;
