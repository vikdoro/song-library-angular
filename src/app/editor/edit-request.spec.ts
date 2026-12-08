// Milestone 2, feature 14 "Create and delete songs": opens a new song straight in the editor.
// Spec: docs/milestones/02-editor/14-create-and-delete-songs.md
import { TestBed } from '@angular/core/testing';
import { EditRequest } from './edit-request';

describe('EditRequest', () => {
  let request: EditRequest;

  beforeEach(() => {
    request = TestBed.inject(EditRequest);
  });

  it('is one instance for the whole app', () => {
    expect(TestBed.inject(EditRequest)).toBe(request);
  });

  it('has nothing requested at first', () => {
    expect(request.take('canon')).toBe(false);
  });

  it('gives a requested key once', () => {
    request.request('canon');
    expect(request.take('canon')).toBe(true);
    expect(request.take('canon')).toBe(false);
  });

  it('drops the request when another key is taken', () => {
    request.request('canon');
    expect(request.take('ode-to-joy')).toBe(false);
    expect(request.take('canon')).toBe(false);
  });

  it('keeps only the latest request', () => {
    request.request('canon');
    request.request('amazing grace');
    expect(request.take('canon')).toBe(false);
    request.request('amazing grace');
    expect(request.take('amazing grace')).toBe(true);
  });
});
