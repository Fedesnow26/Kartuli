import assert from 'node:assert/strict';
import { test } from 'node:test';
import { conversations, grammarTopics, lessons, readingPassages, type Exercise } from '../src/content/course.ts';

const georgian = /[ა-ჰ]/u;
const entityIds = <T extends { id: string }>(entities: T[]) => entities.map(({ id }) => id);

function validateExercise(exercise: Exercise) {
  assert.ok(exercise.prompt.trim(), exercise.id);
  assert.ok(exercise.feedback.trim(), exercise.id);
  if (exercise.kind === 'choice') {
    assert.ok(exercise.options.length > 1, exercise.id);
    assert.equal(new Set(exercise.options).size, exercise.options.length, exercise.id);
    assert.ok(exercise.options.includes(exercise.answer), exercise.id);
  } else if (exercise.kind === 'order') {
    assert.ok(exercise.answers.length, exercise.id);
    const sortedWords = exercise.tokens.join(' ').split(' ').sort().join(' ');
    for (const answer of exercise.answers) {
      assert.equal(answer.split(' ').sort().join(' '), sortedWords, exercise.id);
      for (const token of exercise.tokens) {
        assert.ok(` ${answer} `.includes(` ${token} `), exercise.id);
      }
    }
  } else if (exercise.kind === 'text') {
    assert.ok(exercise.answers.length && exercise.answers.every((answer) => answer.trim()), exercise.id);
  } else {
    assert.ok(georgian.test(exercise.reference), exercise.id);
    assert.ok(exercise.checklist.length >= 2, exercise.id);
  }
}

test('the ten conversational A1 lesson sequences link to grammar, readings, and conversation', () => {
  assert.deepEqual(entityIds(lessons), Array.from({ length: 10 }, (_, index) => `L${String(index + 1).padStart(2, '0')}`));
  assert.equal(grammarTopics.length, 10);
  const reviewTargetIds: string[] = [];
  for (const lesson of lessons) {
    assert.equal(lesson.level, 'A1');
    assert.equal(lesson.verification, 'needs_review');
    assert.equal(conversations.find(({ id }) => id === lesson.conversationId)?.lessonId, lesson.id);
    assert.equal(readingPassages.filter(({ lessonId }) => lessonId === lesson.id).length, 2);
    assert.equal(lesson.vocabulary.length, 8);
    assert.ok(lesson.vocabulary.every((phrase) => georgian.test(phrase.georgian) && phrase.english.trim()), lesson.id);
    assert.ok(lesson.dialogue.length >= 3, lesson.id);
    assert.ok(lesson.grammar.examples.length >= 2, lesson.id);
    assert.ok(lesson.speaking.checklist.length >= 2, lesson.id);
    assert.equal(lesson.practice.length, 3);
    assert.equal(lesson.assessment.length, 2);
    assert.deepEqual(lesson.reviewTargets, [...entityIds(lesson.vocabulary), lesson.grammar.id]);
    const exercises = [...lesson.grammar.practice, ...lesson.practice, lesson.production, ...lesson.assessment];
    exercises.forEach(validateExercise);
    reviewTargetIds.push(...lesson.reviewTargets, ...entityIds(exercises));
  }
  assert.equal(new Set(reviewTargetIds).size, reviewTargetIds.length);
});

test('twenty passages each have three valid comprehension checks and glossary support', () => {
  assert.equal(readingPassages.length, 20);
  assert.equal(new Set(entityIds(readingPassages)).size, readingPassages.length);
  const questions = readingPassages.flatMap((passage) => {
    assert.equal(passage.verification, 'needs_review');
    assert.ok(georgian.test(passage.georgian) && passage.english.trim(), passage.id);
    assert.ok(passage.glosses.length >= 3, passage.id);
    assert.ok(passage.questions.length >= 3, passage.id);
    return passage.questions;
  });
  assert.equal(new Set(entityIds(questions)).size, questions.length);
  questions.forEach(validateExercise);
});

test('both roles of every scenario can reach a successful ending from each branch', () => {
  assert.equal(conversations.length, 10);
  assert.equal(new Set(entityIds(conversations)).size, conversations.length);
  for (const scenario of conversations) {
    assert.equal(scenario.verification, 'needs_review');
    const [first, second] = scenario.paths;
    assert.deepEqual(scenario.roles, [first.role, second.role]);
    assert.equal(first.partner, second.role);
    assert.equal(second.partner, first.role);
    for (const path of scenario.paths) {
      const byId = new Map(path.nodes.map((node) => [node.id, node]));
      const visited = new Set<string>();
      const queue = [path.startId];
      const successful = new Set<string>();
      assert.equal(byId.size, path.nodes.length);
      assert.ok(new Set(byId.get(path.startId)?.responses.map(({ nextId }) => nextId)).size >= 2);
      while (queue.length) {
        const id = queue.shift()!;
        if (visited.has(id)) continue;
        visited.add(id);
        const node = byId.get(id);
        assert.ok(node, `${scenario.id} ${id} is missing`);
        assert.ok(georgian.test(node.georgian) && node.english.trim());
        assert.ok(node.responses.length);
        for (const response of node.responses) {
          assert.ok(georgian.test(response.georgian) && response.english.trim() && response.feedback.trim());
          if (response.nextId !== null) queue.push(response.nextId);
          else if (response.achieved) successful.add(id);
        }
      }
      assert.equal(visited.size, byId.size, `${scenario.id} ${path.role} has unreachable turns`);
      let changed = true;
      while (changed) {
        changed = false;
        for (const node of path.nodes) {
          if (!successful.has(node.id) && node.responses.some(({ nextId }) => nextId && successful.has(nextId))) {
            successful.add(node.id);
            changed = true;
          }
        }
      }
      assert.equal(successful.size, byId.size, `${scenario.id} ${path.role} has a turn without a path to success`);
    }
  }
});
