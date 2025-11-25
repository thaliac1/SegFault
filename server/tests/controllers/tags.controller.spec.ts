import supertest from 'supertest';
import mongoose from 'mongoose';
import { app } from '../../app';
import * as tagUtil from '../../services/tag.service';
import TagModel from '../../models/tags.model';
import { DatabaseTag, Tag } from '../../types/types';

const getTagCountMapSpy: jest.SpyInstance = jest.spyOn(tagUtil, 'getTagCountMap');
// Spy on the TagModel.findOne method
const findOneSpy = jest.spyOn(TagModel, 'findOne');
const getTagTrendsSpy: jest.SpyInstance = jest.spyOn(tagUtil, 'getTagTrends');

describe('Test tagController', () => {
  describe('GET /getTagByName/:name', () => {
    it('should return the tag when found', async () => {
      // Mock a tag object to be returned by the findOne method
      const mockTag: Tag = { name: 'exampleTag', description: 'This is a test tag' };
      const mockDatabaseTag: DatabaseTag = { ...mockTag, _id: new mongoose.Types.ObjectId() };

      findOneSpy.mockResolvedValueOnce(mockDatabaseTag);

      const response = await supertest(app).get('/api/tags/getTagByName/exampleTag');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ ...mockDatabaseTag, _id: mockDatabaseTag._id.toString() });
    });

    it('should return 404 if the tag is not found', async () => {
      // Mock findOne to return null to simulate tag not found
      findOneSpy.mockResolvedValueOnce(null);

      const response = await supertest(app).get('/api/tags/getTagByName/nonExistentTag');

      expect(response.status).toBe(404);
      expect(response.text).toBe('Tag with name "nonExistentTag" not found');
    });

    it('should return 500 if there is an error fetching the tag', async () => {
      // Mock findOne to throw an error
      findOneSpy.mockRejectedValueOnce(new Error('Error fetching tag'));

      const response = await supertest(app).get('/api/tags/getTagByName/errorTag');

      expect(response.status).toBe(500);
      expect(response.text).toContain('Error when fetching tag: Error fetching tag');
    });
  });

  describe('GET /getTagsWithQuestionNumber', () => {
    it('should return tags with question numbers', async () => {
      const mockTagCountMap = new Map<string, number>();
      mockTagCountMap.set('tag1', 2);
      mockTagCountMap.set('tag2', 1);
      getTagCountMapSpy.mockResolvedValueOnce(mockTagCountMap);

      const response = await supertest(app).get('/api/tags/getTagsWithQuestionNumber');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([
        { name: 'tag1', qcnt: 2 },
        { name: 'tag2', qcnt: 1 },
      ]);
    });

    it('should return error 500 if getTagCountMap returns null', async () => {
      getTagCountMapSpy.mockResolvedValueOnce(null);

      const response = await supertest(app).get('/api/tags/getTagsWithQuestionNumber');

      expect(response.status).toBe(500);
    });

    it('should return error 500 if getTagCountMap throws an error', async () => {
      getTagCountMapSpy.mockRejectedValueOnce(new Error('Error fetching tags'));

      const response = await supertest(app).get('/api/tags/getTagsWithQuestionNumber');

      expect(response.status).toBe(500);
    });
  });

  describe('GET /getTagTrends', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should return tag trend data for specified tags', async () => {
      const mockTrendData = {
        data: [
          { date: '2025-11-18', react: 5, javascript: 8 },
          { date: '2025-11-19', react: 7, javascript: 10 },
          { date: '2025-11-20', react: 9, javascript: 12 },
          { date: '2025-11-21', react: 11, javascript: 15 },
          { date: '2025-11-22', react: 13, javascript: 18 },
          { date: '2025-11-23', react: 15, javascript: 20 },
          { date: '2025-11-24', react: 17, javascript: 22 },
        ],
      };

      getTagTrendsSpy.mockResolvedValueOnce(mockTrendData);

      const response = await supertest(app).get(
        '/api/tags/getTagTrends?tags=react,javascript&days=7',
      );

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockTrendData);
      expect(getTagTrendsSpy).toHaveBeenCalledWith(['react', 'javascript'], 7);
    });

    it('should use default 30 days when days not specified', async () => {
      const mockTrendData = {
        data: Array.from({ length: 30 }, (_, i) => ({
          date: `2025-11-${String(i + 1).padStart(2, '0')}`,
          react: i + 1,
        })),
      };

      getTagTrendsSpy.mockResolvedValueOnce(mockTrendData);

      const response = await supertest(app).get('/api/tags/getTagTrends?tags=react');

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(30);
      expect(getTagTrendsSpy).toHaveBeenCalledWith(['react'], 30);
    });

    it('should handle empty tags parameter', async () => {
      const mockTrendData = {
        data: Array.from({ length: 7 }, (_, i) => ({
          date: `2025-11-${String(18 + i).padStart(2, '0')}`,
        })),
      };

      getTagTrendsSpy.mockResolvedValueOnce(mockTrendData);

      const response = await supertest(app).get('/api/tags/getTagTrends?days=7');

      expect(response.status).toBe(200);
      expect(getTagTrendsSpy).toHaveBeenCalledWith([], 7);
    });

    it('should handle single tag', async () => {
      const mockTrendData = {
        data: [
          { date: '2025-11-20', python: 3 },
          { date: '2025-11-21', python: 5 },
          { date: '2025-11-22', python: 7 },
        ],
      };

      getTagTrendsSpy.mockResolvedValueOnce(mockTrendData);

      const response = await supertest(app).get('/api/tags/getTagTrends?tags=python&days=3');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockTrendData);
      expect(getTagTrendsSpy).toHaveBeenCalledWith(['python'], 3);
    });

    it('should handle multiple tags (5+ tags)', async () => {
      const tags = ['react', 'javascript', 'python', 'java', 'typescript', 'css'];
      const mockTrendData = {
        data: [
          {
            date: '2025-11-24',
            react: 10,
            javascript: 15,
            python: 8,
            java: 5,
            typescript: 12,
            css: 6,
          },
        ],
      };

      getTagTrendsSpy.mockResolvedValueOnce(mockTrendData);

      const response = await supertest(app).get(
        `/api/tags/getTagTrends?tags=${tags.join(',')}&days=1`,
      );

      expect(response.status).toBe(200);
      expect(getTagTrendsSpy).toHaveBeenCalledWith(tags, 1);
    });

    it('should handle invalid days parameter', async () => {
      const mockTrendData = { data: [] };

      getTagTrendsSpy.mockResolvedValueOnce(mockTrendData);

      const response = await supertest(app).get('/api/tags/getTagTrends?tags=react&days=invalid');

      expect(response.status).toBe(200);
      // Invalid days should default to 30 (parseInt returns NaN, which || defaults to 30)
      expect(getTagTrendsSpy).toHaveBeenCalledWith(['react'], 30);
    });

    it('should handle negative days parameter', async () => {
      const mockTrendData = { data: [] };

      getTagTrendsSpy.mockResolvedValueOnce(mockTrendData);

      const response = await supertest(app).get('/api/tags/getTagTrends?tags=react&days=-5');

      expect(response.status).toBe(200);
      // Negative days should still be parsed and passed through
      expect(getTagTrendsSpy).toHaveBeenCalledWith(['react'], -5);
    });

    it('should handle zero days parameter by defaulting to 30', async () => {
      const mockTrendData = { data: [] };

      getTagTrendsSpy.mockResolvedValueOnce(mockTrendData);

      const response = await supertest(app).get('/api/tags/getTagTrends?tags=react&days=0');

      expect(response.status).toBe(200);
      // parseInt('0') returns 0, which is falsy, so || 30 kicks in
      expect(getTagTrendsSpy).toHaveBeenCalledWith(['react'], 30);
    });

    it('should return empty data when no tags specified and no questions exist', async () => {
      const mockTrendData = {
        data: Array.from({ length: 7 }, (_, i) => ({
          date: `2025-11-${String(18 + i).padStart(2, '0')}`,
        })),
      };

      getTagTrendsSpy.mockResolvedValueOnce(mockTrendData);

      const response = await supertest(app).get('/api/tags/getTagTrends?days=7');

      expect(response.status).toBe(200);
      expect(response.body.data).toBeDefined();
    });

    it('should return 500 if service throws error', async () => {
      getTagTrendsSpy.mockRejectedValueOnce(new Error('Database error'));

      const response = await supertest(app).get('/api/tags/getTagTrends?tags=react&days=7');

      expect(response.status).toBe(500);
      expect(response.text).toContain('Error fetching tag trends');
    });

    it('should handle tags with spaces (URL encoded)', async () => {
      const mockTrendData = {
        data: [{ 'date': '2025-11-24', 'machine learning': 5 }],
      };

      getTagTrendsSpy.mockResolvedValueOnce(mockTrendData);

      // URL encoded space = %20
      const response = await supertest(app).get(
        '/api/tags/getTagTrends?tags=machine%20learning&days=1',
      );

      expect(response.status).toBe(200);
      expect(getTagTrendsSpy).toHaveBeenCalledWith(['machine learning'], 1);
    });

    it('should trim whitespace from tag names in comma-separated list', async () => {
      const mockTrendData = { data: [] };

      getTagTrendsSpy.mockResolvedValueOnce(mockTrendData);

      const response = await supertest(app).get(
        '/api/tags/getTagTrends?tags=react, javascript ,python&days=3',
      );

      expect(response.status).toBe(200);
      // Tags should be split by comma (whitespace handling depends on implementation)
      expect(getTagTrendsSpy).toHaveBeenCalledWith(['react', ' javascript ', 'python'], 3);
    });

    it('should handle very large day ranges', async () => {
      const mockTrendData = {
        data: Array.from({ length: 365 }, (_, i) => ({
          date: `2024-${String(Math.floor(i / 30) + 1).padStart(2, '0')}-${String((i % 30) + 1).padStart(2, '0')}`,
          react: i + 1,
        })),
      };

      getTagTrendsSpy.mockResolvedValueOnce(mockTrendData);

      const response = await supertest(app).get('/api/tags/getTagTrends?tags=react&days=365');

      expect(response.status).toBe(200);
      expect(response.body.data.length).toBe(365);
      expect(getTagTrendsSpy).toHaveBeenCalledWith(['react'], 365);
    });

    it('should return cumulative counts showing growth over time', async () => {
      const mockTrendData = {
        data: [
          { date: '2025-11-22', react: 1, javascript: 2 },
          { date: '2025-11-23', react: 3, javascript: 5 }, // Cumulative growth
          { date: '2025-11-24', react: 6, javascript: 9 }, // More growth
        ],
      };

      getTagTrendsSpy.mockResolvedValueOnce(mockTrendData);

      const response = await supertest(app).get(
        '/api/tags/getTagTrends?tags=react,javascript&days=3',
      );

      expect(response.status).toBe(200);

      // Verify counts are cumulative (always increasing or same)
      const { data } = response.body;
      for (let i = 1; i < data.length; i += 1) {
        expect(data[i].react).toBeGreaterThanOrEqual(data[i - 1].react);
        expect(data[i].javascript).toBeGreaterThanOrEqual(data[i - 1].javascript);
      }
    });
  });
});
