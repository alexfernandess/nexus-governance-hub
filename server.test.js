import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from './server.js';

describe('Backend Server Endpoints', () => {

  // Test GET /status
  it('GET /status should return 200 and server operational status', async () => {
    const response = await request(app)
      .get('/status')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body).toHaveProperty('status', 'Operacional');
    expect(response.body).toHaveProperty('projeto', 'HU-Project');
    expect(response.body).toHaveProperty('timestamp');
  });

  // Test GET /items
  it('GET /items should return 200 and an array of workitems', async () => {
    const response = await request(app)
      .get('/items')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
  });

  // Test POST /items (Happy path) and clean it up
  it('POST /items should successfully create a new workitem', async () => {
    const newCard = {
      externalId: 'TST-999',
      title: 'Task created via integration test',
      targetAghu: 'AGHU-TEST',
      assignee: 'QA-AGENT',
      storyPoints: 5,
      priority: 'MÉDIA',
      status: 'backlog',
      tags: '["test"]',
      productOwners: '["PO-Test"]',
      dod: '[]',
      acceptanceCriteria: '[]',
      isBlocked: 0
    };

    const postResponse = await request(app)
      .post('/items')
      .send(newCard)
      .expect('Content-Type', /json/)
      .expect(201);

    expect(postResponse.body).toHaveProperty('success', true);
    expect(postResponse.body).toHaveProperty('id');
    expect(postResponse.body.externalId).toBe('TST-999');

    const createdId = postResponse.body.id;

    // Cleanup: Delete the created workitem to avoid polluting the database
    await request(app)
      .delete(`/items/${createdId}`)
      .expect(200);
  });
});
