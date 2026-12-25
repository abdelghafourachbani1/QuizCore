import { INestApplication } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Connection } from 'mongoose';
import request from 'supertest';
import { App } from 'supertest/types.js';

// Base réservée aux tests (elle est vidée) : jamais celle de développement
process.env.MONGO_URI =
  process.env.MONGO_URI_TEST ?? 'mongodb://localhost:27017/quizcore_test';
process.env.JWT_SECRET ??= 'test-secret';

const { AppModule } = await import('../src/app.module.js');
const { setupApp } = await import('../src/setup-app.js');

describe('Parcours de démonstration (e2e)', () => {
  let app: INestApplication<App>;
  const tokens: Record<string, string> = {};
  let classId: string;
  let quizId: string;
  let attemptId: string;
  let questions: { _id: string; options: { _id: string }[] }[];

  // Raccourci : appelle l'API en tant que `who` et vérifie le code HTTP
  const call = async (
    who: string,
    method: 'get' | 'post' | 'patch' | 'delete',
    url: string,
    status: number,
    body?: object,
  ) => {
    const res = await request(app.getHttpServer())
      [method](url)
      .set('Authorization', `Bearer ${tokens[who] ?? ''}`)
      .send(body);
    expect(res.status, JSON.stringify(res.body)).toBe(status);
    return res.body;
  };

  const qcm = (choiceMode: string, correct: boolean[]) => ({
    statement: 'QCM ?',
    points: 2,
    type: 'QCM',
    choiceMode,
    options: correct.map((isCorrect, i) => ({ text: `Choix ${i}`, isCorrect })),
  });

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    setupApp(app);
    await app.init();

    const db = app.get<Connection>(getConnectionToken());
    for (const model of Object.values(db.models)) {
      await model.init(); // attend la création des index uniques
      await model.deleteMany({});
    }
  });

  afterAll(() => app?.close());

  it('inscription, connexion et profil', async () => {
    const users = [
      ['prof', 'FORMATEUR'],
      ['autreProf', 'FORMATEUR'],
      ['ali', 'APPRENANT'],
      ['lina', 'APPRENANT'],
    ];
    for (const [name, role] of users) {
      const body = {
        name,
        role,
        email: `${name}@t.dev`,
        password: 'secret123',
      };
      tokens[name] = (
        await call('', 'post', '/auth/register', 201, body)
      ).accessToken;
    }
    await call('', 'post', '/auth/register', 409, {
      name: 'x',
      role: 'APPRENANT',
      email: ' ALI@t.dev ',
      password: 'secret123',
    });
    await call('', 'post', '/auth/register', 400, { role: 'ADMIN' });
    await call('', 'post', '/auth/login', 401, {
      email: 'ali@t.dev',
      password: 'mauvais',
    });
    await call('', 'post', '/auth/login', 200, {
      email: 'ALI@t.dev',
      password: 'secret123',
    });
    await call('', 'get', '/auth/me', 401);
    const me = await call('ali', 'get', '/auth/me', 200);
    expect(me.email).toBe('ali@t.dev');
    expect(me).not.toHaveProperty('password');
  });

  it('classes : rôle et propriété', async () => {
    await call('ali', 'post', '/classes', 403, { name: 'A' });
    await call('prof', 'post', '/classes', 400, { name: '  ' });
    await call('prof', 'post', '/classes', 400, { name: 'A', owner: 'x' });
    classId = (await call('prof', 'post', '/classes', 201, { name: 'A' }))._id;
    await call('autreProf', 'get', `/classes/${classId}`, 403);
    await call('prof', 'get', '/classes/abc', 400);
    await call('prof', 'get', '/classes/665f1c2e8b3e4a0012345678', 404);
    const updated = await call('prof', 'patch', `/classes/${classId}`, 200, {
      description: 'Groupe A',
    });
    expect(updated).toMatchObject({ name: 'A', description: 'Groupe A' });
    await call('prof', 'patch', `/classes/${classId}`, 400, { name: null });
  });

  it('invitations : refus, nouvelle demande, acceptation', async () => {
    const url = `/classes/${classId}/invitations`;
    await call('prof', 'post', url, 404, { email: 'inconnu@t.dev' });
    await call('prof', 'post', url, 400, { email: 'autreProf@t.dev' });
    const first = await call('prof', 'post', url, 201, { email: 'ALI@t.dev' });
    await call('prof', 'post', url, 409, { email: 'ali@t.dev' });
    await call('lina', 'patch', `/invitations/${first._id}/accept`, 403);
    await call('ali', 'patch', `/invitations/${first._id}/reject`, 200);
    expect(await call('ali', 'get', '/me/classes', 200)).toHaveLength(0);

    const second = await call('prof', 'post', url, 201, { email: 'ali@t.dev' });
    await call('ali', 'patch', `/invitations/${second._id}/accept`, 200);
    await call('ali', 'patch', `/invitations/${second._id}/accept`, 409);
    await call('prof', 'post', url, 409, { email: 'ali@t.dev' });

    const pending = '/me/invitations?status=PENDING';
    expect(await call('ali', 'get', pending, 200)).toHaveLength(0);
    await call('ali', 'get', '/me/invitations?status=XXX', 400);
    expect(await call('prof', 'get', url, 200)).toHaveLength(2);
    const members = await call(
      'prof',
      'get',
      `/classes/${classId}/members`,
      200,
    );
    expect(members).toMatchObject([{ email: 'ali@t.dev' }]);
    expect(members[0]).not.toHaveProperty('password');
  });

  it('quiz : règles des questions, publication, contenu figé', async () => {
    const quizzes = `/classes/${classId}/quizzes`;
    await call('autreProf', 'post', quizzes, 403, { title: 'Q' });
    quizId = (await call('prof', 'post', quizzes, 201, { title: 'Q' }))._id;
    await call('prof', 'patch', `/quizzes/${quizId}/publish`, 400);
    await call('ali', 'get', `/me/quizzes/${quizId}`, 404); // brouillon invisible

    const url = `/quizzes/${quizId}/questions`;
    await call('prof', 'post', url, 400, qcm('SINGLE', [true]));
    await call('prof', 'post', url, 400, qcm('SINGLE', [true, true]));
    await call('prof', 'post', url, 400, qcm('MULTIPLE', [false, false]));
    await call('prof', 'post', url, 400, {
      ...qcm('SINGLE', [true, false]),
      points: 0,
    });
    await call('prof', 'post', url, 400, {
      ...qcm('SINGLE', []),
      options: [
        { text: 'Oui', isCorrect: true },
        { text: ' oui ', isCorrect: false },
      ],
    });

    await call('prof', 'post', url, 201, qcm('SINGLE', [true, false]));
    await call('prof', 'post', url, 201, qcm('MULTIPLE', [true, true, false]));
    await call('prof', 'post', url, 201, qcm('SINGLE', [true, false]));
    const quiz = await call('prof', 'post', url, 201, {
      statement: 'Expliquez',
      points: 5,
      type: 'EXPLAIN',
      gradingGuidelines: 'SECRET',
    });
    const [q1, , q3] = quiz.questions;
    const edited = await call('prof', 'patch', `${url}/${q1._id}`, 200, {
      ...qcm('SINGLE', [true, false]),
      points: 3,
    });
    expect(edited.questions[0]).toMatchObject({ _id: q1._id, points: 3 });
    questions = (await call('prof', 'delete', `${url}/${q3._id}`, 200))
      .questions;
    expect(questions).toHaveLength(3);

    await call('prof', 'patch', `/quizzes/${quizId}/publish`, 200);
    await call('prof', 'patch', `/quizzes/${quizId}`, 409, { title: 'X' });
    await call('prof', 'post', url, 409, qcm('SINGLE', [true, false]));
    await call('prof', 'delete', `${url}/${q1._id}`, 409);
  });

  it('l’apprenant ne voit jamais les bonnes réponses', async () => {
    await call('lina', 'get', `/me/quizzes/${quizId}`, 403);
    await call('ali', 'get', `/quizzes/${quizId}`, 403);
    const list = await call('ali', 'get', '/me/quizzes', 200);
    const detail = await call('ali', 'get', `/me/quizzes/${quizId}`, 200);
    expect(list).toHaveLength(1);
    expect(detail.questions).toHaveLength(3);
    expect(JSON.stringify([list, detail])).not.toMatch(
      /isCorrect|gradingGuidelines|SECRET/,
    );
  });

  it('soumission unique et complète', async () => {
    const url = `/quizzes/${quizId}/attempts`;
    const [single, multiple, explain] = questions;
    const answers = [
      { questionId: single._id, selectedOptionIds: [single.options[0]._id] },
      {
        questionId: multiple._id,
        selectedOptionIds: [multiple.options[0]._id],
      },
      { questionId: explain._id, text: 'Ma réponse' },
    ];
    await call('lina', 'post', url, 403, { answers });
    await call('ali', 'post', url, 400, { answers: answers.slice(0, 2) });
    await call('ali', 'post', url, 400, {
      answers: [answers[0], answers[0], answers[2]],
    });
    await call('ali', 'post', url, 400, {
      answers: [
        {
          questionId: single._id,
          selectedOptionIds: single.options.map((o) => o._id),
        },
        ...answers.slice(1),
      ],
    });

    const attempt = await call('ali', 'post', url, 201, { answers });
    attemptId = attempt.id;
    expect(attempt.status).toBe('PENDING_GRADING');
    expect(attempt).not.toHaveProperty('answers');
    await call('ali', 'post', url, 409, { answers });
  });

  it('suggestion IA puis notation par le formateur', async () => {
    const [single, , explain] = questions;
    const url = `/attempts/${attemptId}/answers`;
    await call('autreProf', 'get', `/attempts/${attemptId}`, 403);

    await call('prof', 'post', `${url}/${explain._id}/ai-suggest`, 201);
    const pending = await call('prof', 'get', `/attempts/${attemptId}`, 200);
    expect(pending.status).toBe('PENDING_GRADING'); // la suggestion ne note pas
    expect(pending.answers[2].graded).toBe(false);

    const grade = `${url}/${explain._id}/grade`;
    await call('autreProf', 'patch', grade, 403, { points: 4 });
    await call('ali', 'patch', grade, 403, { points: 5 });
    await call('prof', 'patch', grade, 400, { points: 6 });
    await call('prof', 'patch', `${url}/${single._id}/grade`, 400, {
      points: 1,
    });
    await call('prof', 'patch', grade, 200, { points: 4, comment: 'Bien' });
    await call('prof', 'patch', grade, 409, { points: 5 });

    const graded = `/quizzes/${quizId}/attempts?status=GRADED`;
    expect(await call('prof', 'get', graded, 200)).toHaveLength(1);
  });

  it('résultat final visible par son propriétaire uniquement', async () => {
    const result = await call('ali', 'get', `/me/attempts/${attemptId}`, 200);
    // 3 (QCM juste) + 0 (MULTIPLE partiel) + 4 (Explain) sur 10
    expect(result).toMatchObject({
      status: 'GRADED',
      totalScore: 7,
      maxScore: 10,
      percentage: 70,
    });
    expect(JSON.stringify(result)).not.toContain('aiSuggestion');
    await call('lina', 'get', `/me/attempts/${attemptId}`, 403);
  });

  it('un quiz clôturé refuse les soumissions, l’IA crée un brouillon', async () => {
    await call('prof', 'patch', `/quizzes/${quizId}/close`, 200);
    await call('ali', 'post', `/quizzes/${quizId}/attempts`, 400, {
      answers: [],
    });
    const quiz = await call(
      'prof',
      'post',
      `/classes/${classId}/quizzes/ai-generate`,
      201,
      { theme: 'Nest', count: 3, type: 'MIXED' },
    );
    expect(quiz).toMatchObject({ status: 'DRAFT', source: 'AI' });
    expect(quiz.questions).toHaveLength(3);
  });
});
