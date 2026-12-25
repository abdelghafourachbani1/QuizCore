import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { AuthService } from './auth/auth.service.js';
import { ClassesService } from './classes/classes.service.js';
import { ChoiceMode, QuestionType, Role } from './common/enums.js';
import { InvitationsService } from './invitations/invitations.service.js';
import { QuestionsService } from './questions/questions.service.js';
import { QuizzesService } from './quizzes/quizzes.service.js';
import { UsersService } from './users/users.service.js';

// Contexte Nest sans serveur HTTP : on réutilise les vrais services,
// donc les données de démo respectent les mêmes règles que l'API.
const app = await NestFactory.createApplicationContext(AppModule, {
  logger: ['error'],
});

async function seed() {
  if (await app.get(UsersService).findByEmail('formateur@quizcore.dev')) {
    console.log('Données de démo déjà présentes, rien à faire.');
    return;
  }

  const register = async (name: string, email: string, role: Role) => {
    const password = 'Password123';
    const { user } = await app
      .get(AuthService)
      .register({ name, email, password, role });
    return { userId: user.id as string, role };
  };
  const formateur = await register(
    'Formateur Démo',
    'formateur@quizcore.dev',
    Role.FORMATEUR,
  );
  const apprenant1 = await register(
    'Apprenant Un',
    'apprenant1@quizcore.dev',
    Role.APPRENANT,
  );
  await register('Apprenant Deux', 'apprenant2@quizcore.dev', Role.APPRENANT);

  const classroom = await app
    .get(ClassesService)
    .create(formateur, { name: 'NestJS - Groupe A' });

  const invitations = app.get(InvitationsService);
  const first = await invitations.invite(
    classroom.id,
    formateur,
    'apprenant1@quizcore.dev',
  );
  await invitations.accept(first.id, apprenant1);
  await invitations.invite(classroom.id, formateur, 'apprenant2@quizcore.dev');

  const quizzes = app.get(QuizzesService);
  const quiz = await quizzes.create(classroom.id, formateur, {
    title: 'Les bases de NestJS',
  });
  const questions = app.get(QuestionsService);
  await questions.add(quiz.id, formateur, {
    statement: 'Que faut-il utiliser pour protéger une route ?',
    points: 1,
    type: QuestionType.QCM,
    choiceMode: ChoiceMode.SINGLE,
    options: [
      { text: 'Un Guard', isCorrect: true },
      { text: 'Un Pipe', isCorrect: false },
    ],
  });
  await questions.add(quiz.id, formateur, {
    statement: 'Quels éléments peut-on déclarer dans un module ?',
    points: 2,
    type: QuestionType.QCM,
    choiceMode: ChoiceMode.MULTIPLE,
    options: [
      { text: 'controllers', isCorrect: true },
      { text: 'providers', isCorrect: true },
      { text: 'tables', isCorrect: false },
    ],
  });
  await questions.add(quiz.id, formateur, {
    statement: 'Expliquez l’injection de dépendances.',
    points: 5,
    type: QuestionType.EXPLAIN,
    gradingGuidelines: 'Rôle du conteneur Nest et un exemple.',
  });
  await quizzes.publish(quiz.id, formateur);
  console.log('Données de démo créées.');
}

try {
  await seed();
} finally {
  await app.close();
}
